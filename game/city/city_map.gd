class_name CityMap
extends RefCounted
## The city plan: every place and home, the streets, and the routes people walk.
## Everything comes from city_map.json. Change the plan there, never here.
##
##     var map := CityMap.shared()
##     map.places["bakery"].name                  # "Bäckerei"
##     map.entrance("bakery")                     # Vector3 in front of the door
##     map.route("house_03", "bakery")            # points to walk, door to door
##     map.route_from(global_position, "park")    # the same, from anywhere

const DATA_PATH := "res://city/city_map.json"
## Pavement walkers keep this far from the middle of the street.
const PAVEMENT_OFFSET := 4.0
## Direction a front faces, in map coordinates (x east, y south).
const FACING := {
	"north": Vector2.UP,
	"south": Vector2.DOWN,
	"east": Vector2.RIGHT,
	"west": Vector2.LEFT,
}

static var _shared: CityMap

## The whole file.
var data: Dictionary
## Place id -> its entry in the file, homes included, in file order.
var places: Dictionary[String, Dictionary]

## Walking network: pavements, crossings, paths and the step up to each door.
var _walk := AStar3D.new()
var _point_ids: Dictionary[Vector2i, int]
var _entrance_ids: Dictionary[String, int]


## The one copy the whole game uses.
static func shared() -> CityMap:
	if _shared == null:
		_shared = CityMap.new()
	return _shared


## Map coordinates [x, z] from the file as a point on the plan.
static func to_plan(pair: Array) -> Vector2:
	return Vector2(pair[0], pair[1])


## A point on the plan as a point on the ground.
static func to_ground(point: Vector2) -> Vector3:
	return Vector3(point.x, 0.0, point.y)


func _init() -> void:
	data = JSON.parse_string(FileAccess.get_file_as_string(DATA_PATH))
	for place: Dictionary in data.places:
		places[place.id] = place
	_build_walk()


## Ids of all homes, or of everything that is not a home.
func ids(homes: bool) -> Array[String]:
	var found: Array[String] = []
	for id in places:
		if (places[id].kind == "home") == homes:
			found.append(id)
	return found


## Where to stand in front of a place's door.
func entrance(id: String) -> Vector3:
	return to_ground(to_plan(places[id].entrance))


## Where a place's scene goes: middle of its ground area, front turned to its street.
func place_transform(id: String) -> Transform3D:
	var front: Vector2 = FACING[places[id].facing]
	var turn := atan2(front.x, front.y)
	return Transform3D(Basis(Vector3.UP, turn), to_ground(to_plan(places[id].position)))


## The ground area of a place on the plan.
func footprint(id: String) -> Rect2:
	var size := Vector2(places[id].size[0], places[id].size[1])
	if places[id].facing in ["east", "west"]:
		size = Vector2(size.y, size.x)
	return Rect2(to_plan(places[id].position) - size / 2.0, size)


## Points to walk from one door to another.
func route(from_id: String, to_id: String) -> PackedVector3Array:
	return _walk.get_point_path(_entrance_ids[from_id], _entrance_ids[to_id])


## Points to walk to a door from any position. Starts at the nearest walking
## point, so call it from somewhere on a street, not from behind a building.
func route_from(position: Vector3, to_id: String) -> PackedVector3Array:
	return _walk.get_point_path(_walk.get_closest_point(position), _entrance_ids[to_id])


## A random spot on the walking network, for strolling around.
func random_walk_point() -> Vector3:
	return _walk.get_point_position(_walk.get_point_ids()[randi() % _walk.get_point_count()])


## Every link of the walking network as a pair of points.
func walk_links() -> Array[PackedVector3Array]:
	var links: Array[PackedVector3Array] = []
	for id in _walk.get_point_ids():
		for other in _walk.get_point_connections(id):
			if id < other:
				links.append(PackedVector3Array([_walk.get_point_position(id), _walk.get_point_position(other)]))
	return links


func _build_walk() -> void:
	var lines: Array[PackedVector2Array] = []
	for street: Dictionary in data.streets:
		var from := to_plan(street.from)
		var to := to_plan(street.to)
		# Running on past the ends joins the pavements at corners and crossings.
		var ahead := (to - from).normalized() * PAVEMENT_OFFSET
		for side in [ahead.orthogonal(), -ahead.orthogonal()]:
			lines.append(PackedVector2Array([from + side - ahead, to + side + ahead]))
	for square: Dictionary in data.squares:
		var area := Rect2(square.rect[0], square.rect[1], square.rect[2] - square.rect[0], square.rect[3] - square.rect[1])
		area = area.grow(-PAVEMENT_OFFSET)
		var corners := [area.position, Vector2(area.end.x, area.position.y), area.end, Vector2(area.position.x, area.end.y)]
		for i in 4:
			lines.append(PackedVector2Array([corners[i], corners[(i + 1) % 4]]))
	for path: Dictionary in data.paths:
		lines.append(PackedVector2Array([to_plan(path.from), to_plan(path.to)]))

	# Points where a line must be split: its ends, its crossings, and the doors on it.
	var stops: Array[PackedVector2Array] = []
	for line in lines:
		stops.append(line.duplicate())
	for i in lines.size():
		for j in i:
			var crossing: Variant = _crossing(lines[i], lines[j])
			if crossing != null:
				stops[i].append(crossing)
				stops[j].append(crossing)
	for id in places:
		var door := to_plan(places[id].entrance)
		var best := 0
		var best_point := Vector2.INF
		for i in lines.size():
			var point := Geometry2D.get_closest_point_to_segment(door, lines[i][0], lines[i][1])
			if door.distance_to(point) < door.distance_to(best_point):
				best = i
				best_point = point
		stops[best].append(best_point)
		_entrance_ids[id] = _point(door)
		_link(door, best_point)

	for i in lines.size():
		var start := lines[i][0]
		var on_line := Array(stops[i])
		on_line.sort_custom(func(a: Vector2, b: Vector2) -> bool:
			return start.distance_squared_to(a) < start.distance_squared_to(b))
		for k in range(1, on_line.size()):
			_link(on_line[k - 1], on_line[k])


## Where two lines meet, or null. All lines run straight east-west or north-south.
func _crossing(a: PackedVector2Array, b: PackedVector2Array) -> Variant:
	if is_equal_approx(a[0].x, a[1].x) == is_equal_approx(b[0].x, b[1].x):
		return null
	return Geometry2D.segment_intersects_segment(a[0], a[1], b[0], b[1])


func _link(a: Vector2, b: Vector2) -> void:
	var from := _point(a)
	var to := _point(b)
	if from != to:
		_walk.connect_points(from, to)


func _point(at: Vector2) -> int:
	var key := Vector2i((at * 100.0).round())
	if not _point_ids.has(key):
		_point_ids[key] = _point_ids.size()
		_walk.add_point(_point_ids[key], to_ground(at))
	return _point_ids[key]
