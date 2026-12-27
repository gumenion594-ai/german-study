extends SceneTree
## Checks the city plan and walks its routes. Exits with code 1 on failure.
## godot --headless --path game --script res://tests/test_city.gd

const HOMES_NEEDED := 15
## A little wider than the player, held just above the ground.
const BODY_RADIUS := 0.4
const BODY_HEIGHT := 1.7

var _failed := false


func _initialize() -> void:
	_run()


func _run() -> void:
	var map := CityMap.shared()
	var main: Node = load("res://main/main.tscn").instantiate()
	root.add_child(main)
	for i in 30:
		await physics_frame
	var city: Node3D = main.get_node("Location/City")
	var player: Player = main.get_node("Player")

	_check(player.is_on_floor(), "the player starts in the city, on the ground")
	_check(map.ids(true).size() >= HOMES_NEEDED, "there are at least %d homes" % HOMES_NEEDED)
	_check(city.get_node("Places").get_child_count() == map.places.size(), "every place is built")
	_check_overlaps(map)

	var unreachable: Array[String] = []
	var far_from_door: Array[String] = []
	for id in map.places:
		if map.route("player_house", id).is_empty():
			unreachable.append(id)
		var door := map.entrance(id)
		if not map.footprint(id).grow(1.5).has_point(Vector2(door.x, door.z)):
			far_from_door.append(id)
	_check(unreachable.is_empty(), "every door can be reached from home", unreachable)
	_check(far_from_door.is_empty(), "every entrance is at its building", far_from_door)

	player.process_mode = Node.PROCESS_MODE_DISABLED
	player.position = Vector3(0, 500, 0)
	await physics_frame
	await physics_frame
	var blocked: Array[String] = []
	for link in map.walk_links():
		if _is_blocked(city, link[0], link[1]):
			blocked.append("%s to %s" % [link[0], link[1]])
	_check(blocked.is_empty(), "nothing stands in the way on any route", blocked)

	print("FAILED" if _failed else "All checks passed")
	quit(1 if _failed else 0)


func _check_overlaps(map: CityMap) -> void:
	var overlaps: Array[String] = []
	var ids := map.places.keys()
	for i in ids.size():
		for j in i:
			if map.footprint(ids[i]).intersects(map.footprint(ids[j])):
				overlaps.append("%s and %s" % [ids[i], ids[j]])
		for street: Dictionary in map.data.streets:
			var from := CityMap.to_plan(street.from)
			var to := CityMap.to_plan(street.to)
			var side: Vector2 = (to - from).normalized().orthogonal().abs() * map.data.street_width / 2.0
			if map.footprint(ids[i]).intersects(Rect2(from - side, to - from + side * 2.0)):
				overlaps.append("%s and %s" % [ids[i], street.name])
	_check(overlaps.is_empty(), "no two places or streets overlap", overlaps)


func _is_blocked(city: Node3D, from: Vector3, to: Vector3) -> bool:
	var body := CapsuleShape3D.new()
	body.radius = BODY_RADIUS
	body.height = BODY_HEIGHT
	var query := PhysicsShapeQueryParameters3D.new()
	query.shape = body
	query.transform.origin = from + Vector3.UP * (BODY_HEIGHT / 2.0 + 0.1)
	query.motion = to - from
	var space := city.get_world_3d().direct_space_state
	return not space.intersect_shape(query, 1).is_empty() or space.cast_motion(query)[0] < 1.0


func _check(ok: bool, what: String, problems: Array[String] = []) -> void:
	print("ok    " if ok else "FAIL  ", what)
	for problem in problems:
		print("        ", problem)
	_failed = _failed or not ok
