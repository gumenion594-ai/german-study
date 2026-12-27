@tool
extends Node3D
## Builds the city from the plan in city_map.json: ground, streets, and one scene
## per place. Also runs in the editor, so city.tscn shows the whole city there.
## To add people, put them under the NPCs node; see CityMap for doors and routes.

const GRASS := Color("9dbb84")
const PAVEMENT := Color("c4c0b8")
const ROAD := Color("6d7076")
const SQUARE := Color("d8c9a8")
const PATH := Color("dccba0")
const HEDGE := Color("4f7f4a")
const STREET_SIGN := Color("2f5597")

const HEDGE_HEIGHT := 3.0


func _ready() -> void:
	var map := CityMap.shared()
	_build_ground(map)
	for id in map.places:
		var place := map.places[id]
		var scene: Node3D = load(place.scene).instantiate()
		scene.name = id
		scene.transform = map.place_transform(id)
		if scene.has_method("setup"):
			scene.setup(place)
		$Places.add_child(scene)

	var start := CityMap.to_ground(CityMap.to_plan(map.data.start.position))
	var look_at_point := CityMap.to_ground(CityMap.to_plan(map.data.start.look_at))
	$Spawn.transform = Transform3D(Basis.looking_at(look_at_point - start), start)


func _build_ground(map: CityMap) -> void:
	var bounds: Array = map.data.bounds
	var area := Rect2(bounds[0], bounds[1], bounds[2] - bounds[0], bounds[3] - bounds[1])
	var middle := CityMap.to_ground(area.get_center())
	_add(Block.create(middle + Vector3.DOWN, Vector3(area.size.x, 1.0, area.size.y), GRASS))
	for side in [-1.0, 1.0]:
		_add(Block.create(middle + Vector3(side * area.size.x / 2.0, 0, 0), Vector3(1, HEDGE_HEIGHT, area.size.y), HEDGE))
		_add(Block.create(middle + Vector3(0, 0, side * area.size.y / 2.0), Vector3(area.size.x, HEDGE_HEIGHT, 1), HEDGE))

	# Thin layers of paint. Later ones lie higher, so roads cut through pavements.
	for street: Dictionary in map.data.streets:
		_strip(street, map.data.street_width, map.data.street_width / 2.0, 0.02, PAVEMENT)
		_strip(street, map.data.road_width, map.data.road_width / 2.0, 0.04, ROAD)
		_street_signs(street, map.data.street_width / 2.0)
	for path: Dictionary in map.data.paths:
		_strip(path, map.data.path_width, map.data.path_width / 2.0, 0.05, PATH)
	for square: Dictionary in map.data.squares:
		var rect: Array = square.rect
		var size := Vector3(rect[2] - rect[0], 0.06, rect[3] - rect[1])
		_add(Block.create(Vector3(rect[0], 0, rect[1]) + Vector3(size.x, 0, size.z) / 2.0, size, SQUARE, false))


## A flat strip along a street or path, running on past both ends to fill corners.
func _strip(line: Dictionary, width: float, extra: float, height: float, color: Color) -> void:
	var from := CityMap.to_plan(line.from)
	var to := CityMap.to_plan(line.to)
	var size := (to - from).abs() + Vector2.ONE * extra * 2.0
	if is_equal_approx(from.x, to.x):
		size.x = width
	else:
		size.y = width
	_add(Block.create(CityMap.to_ground((from + to) / 2.0), Vector3(size.x, height, size.y), color, false))


## A blue name plate on a post near each end of the street.
func _street_signs(street: Dictionary, half_width: float) -> void:
	var from := CityMap.to_plan(street.from)
	var to := CityMap.to_plan(street.to)
	var along := (to - from).normalized()
	for end: Array in [[from, along], [to, -along]]:
		var inward: Vector2 = end[1]
		var at: Vector2 = end[0] + inward * (half_width + 0.5) + inward.orthogonal() * (half_width + 0.5)
		var post := Block.create(CityMap.to_ground(at), Vector3(0.1, 2.9, 0.1), Color.DIM_GRAY)
		var plate := Block.create(Vector3(0, 2.4, 0), Vector3(2.6, 0.5, 0.14), STREET_SIGN, false)
		post.rotation.y = -along.angle()
		post.add_child(plate)
		for side in [0.0, PI]:
			var text := Label3D.new()
			text.text = street.name
			text.font_size = 64
			text.pixel_size = 0.005
			text.outline_size = 0
			text.position = Vector3(0, 0.25, 0.08).rotated(Vector3.UP, side)
			text.rotation.y = side
			text.double_sided = false
			text.visibility_range_end = 45.0
			plate.add_child(text)
		_add(post)


func _add(block: Block) -> void:
	$Ground.add_child(block)
