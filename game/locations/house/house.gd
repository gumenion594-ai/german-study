@tool
extends Node3D
## One home. All homes share this scene; the plan gives each its size, colour and address.

const ROOF := Color("8a5a48")
const DOOR := Color("5a4334")


func setup(place: Dictionary) -> void:
	var width: float = place.size[0]
	var depth: float = place.size[1]
	var height: float = place.size[2]
	add_child(Block.create(Vector3.ZERO, Vector3(width, height, depth), Color(place.color)))
	add_child(Block.create(Vector3(0, height, 0), Vector3(width + 0.6, 0.5, depth + 0.6), ROOF))
	add_child(Block.create(Vector3(0, 0, depth / 2.0), Vector3(1.2, 2.2, 0.2), DOOR))
	$Address.text = place.name
	$Address.position = Vector3(0, 2.7, depth / 2.0 + 0.05)
