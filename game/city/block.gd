@tool
class_name Block
extends StaticBody3D
## A plain coloured box you can bump into. Its position is the middle of its underside.

## Boxes and colours are shared between blocks, which keeps the city cheap to draw.
static var _meshes: Dictionary[Vector3, BoxMesh]
static var _shapes: Dictionary[Vector3, BoxShape3D]
static var _materials: Dictionary[Color, StandardMaterial3D]

## Width, height, depth in metres.
@export var size := Vector3.ONE:
	set(value):
		size = value
		_rebuild()
@export var color := Color.WHITE:
	set(value):
		color = value
		_rebuild()
## Turn off for things people can walk through or over, such as paint and leaves.
@export var solid := true:
	set(value):
		solid = value
		_rebuild()

var _mesh: MeshInstance3D
var _collision: CollisionShape3D


static func create(at: Vector3, block_size: Vector3, block_color: Color, is_solid := true) -> Block:
	var block := Block.new()
	block.position = at
	block.size = block_size
	block.color = block_color
	block.solid = is_solid
	return block


func _ready() -> void:
	_mesh = MeshInstance3D.new()
	_collision = CollisionShape3D.new()
	add_child(_mesh, false, Node.INTERNAL_MODE_FRONT)
	add_child(_collision, false, Node.INTERNAL_MODE_FRONT)
	_rebuild()


func _rebuild() -> void:
	if _mesh == null:
		return
	if not _meshes.has(size):
		_meshes[size] = BoxMesh.new()
		_meshes[size].size = size
		_shapes[size] = BoxShape3D.new()
		_shapes[size].size = size
	if not _materials.has(color):
		_materials[color] = StandardMaterial3D.new()
		_materials[color].albedo_color = color
		_materials[color].roughness = 1.0
	_mesh.mesh = _meshes[size]
	_mesh.material_override = _materials[color]
	_mesh.position.y = size.y / 2.0
	_collision.shape = _shapes[size]
	_collision.position.y = size.y / 2.0
	_collision.disabled = not solid
