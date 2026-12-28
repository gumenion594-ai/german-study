class_name NpcCrowd
extends Node3D
## Puts everyone in the city and sends them around. They all stay on the market
## square until places are finished. Add a finished place to data/open_places.json
## and its people go there: mostly to work, sometimes to a place they like,
## sometimes home, sometimes back to the square. Routes come from CityMap.

const OPEN_PLACES_PATH := "res://npcs/data/open_places.json"
const SQUARE := "market_square"
const NPC_SCENE := preload("res://npcs/npc.tscn")
## How long people stay somewhere before they walk on, in seconds.
const STAY_MIN := 25.0
const STAY_MAX := 90.0
## How likely each kind of place is as the next stop.
const WORK_WEIGHT := 4.0
const FAVOURITE_WEIGHT := 1.5
const HOME_WEIGHT := 1.0
const SQUARE_WEIGHT := 1.5
## Everybody keeps right by their own amount, so people coming towards each
## other pass side by side.
const KEEP_RIGHT_MIN := 0.25
const KEEP_RIGHT_MAX := 0.5
## Standing spots in front of a building: distance between them, how far the
## first is from the door, and how far back from the pavement towards the wall.
const SPOT_SPACING := 1.2
const SPOT_FROM_DOOR := 1.4
const SPOT_BACK := 0.35
## In open places, such as the park, people stand this far inside instead.
## The market square has its own spots, below.
const SPOT_INSIDE := 4.0
const SPOTS_PER_PLACE := 6
## People cross the square along these lanes, which miss the fountain and the
## trees. Two people can stand beside each crossing of two lanes.
const SQUARE_LANES_X: Array[float] = [-18.5, -12.0, -4.5, 4.5, 12.0, 18.5]
const SQUARE_LANES_Z: Array[float] = [-14.0, -8.0, -4.5, 4.5, 8.0, 14.0]
const SQUARE_SPOT_OFFSET := 1.1
## The lane that leads off the square, and how far from the middle it meets the
## city's walking routes.
const SQUARE_EXIT_X := -12.0
const SQUARE_EXIT_Z := 16.0

var people: Dictionary[String, Npc]
## Finished places, from data/open_places.json.
var open_places: Array[String]

## Where each person is, or is walking to, and which spot they have there.
var _place_of: Dictionary[Npc, String]
var _spot_of: Dictionary[Npc, int]
var _wait_left: Dictionary[Npc, float]
var _keep_right: Dictionary[Npc, float]

@onready var _map := CityMap.shared()


func _ready() -> void:
	open_places.assign(JSON.parse_string(FileAccess.get_file_as_string(OPEN_PLACES_PATH)).places)
	for character: Dictionary in NpcDatabase.shared().characters.values():
		var npc: Npc = NPC_SCENE.instantiate()
		npc.setup(character)
		people[character.id] = npc
		add_child(npc)
		_keep_right[npc] = randf_range(KEEP_RIGHT_MIN, KEEP_RIGHT_MAX)
		_take_spot(npc, _choose_place(npc))
		npc.stand_at(spot_position(_place_of[npc], _spot_of[npc]), _view_from(npc))
		_wait_left[npc] = randf_range(0.0, STAY_MAX)
		npc.arrived.connect(_on_arrived.bind(npc))


func _physics_process(delta: float) -> void:
	for npc in _wait_left:
		if npc.is_walking():
			_let_others_through(npc)
		elif not npc.talking:
			_wait_left[npc] -= delta
			if _wait_left[npc] <= 0.0:
				send(npc, _choose_place(npc))


## Makes someone walk to a place, or to another spot on the square. Does
## nothing while they are walking already.
func send(npc: Npc, place: String) -> void:
	if npc.is_walking():
		return
	if not _map.places.has(place) or _free_spot(place) < 0:
		_wait_left[npc] = STAY_MIN
		return
	var from := _place_of[npc]
	var from_spot := _spot_of[npc]
	_take_spot(npc, place)
	var route: PackedVector3Array
	if from == SQUARE and place == SQUARE:
		route = _cross_square(from_spot, _spot_of[npc])
	elif from == SQUARE:
		route = _leave_square(from_spot, place)
	elif place == SQUARE:
		route = _leave_square(_spot_of[npc], from)
		route.reverse()
	else:
		route = _map.route(from, place)
	route = _shift_right(route, _keep_right[npc])
	route.append(spot_position(place, _spot_of[npc]))
	npc.walk(route)


func spot_count(place: String) -> int:
	return SQUARE_LANES_X.size() * SQUARE_LANES_Z.size() * 2 if place == SQUARE else SPOTS_PER_PLACE


## Where someone stands at a place. Spots go outwards from the door on both sides.
func spot_position(place: String, spot: int) -> Vector3:
	if place == SQUARE:
		var crossing := _square_crossing(spot)
		var side_x := SQUARE_SPOT_OFFSET if spot % 2 == 0 else -SQUARE_SPOT_OFFSET
		return crossing + Vector3(side_x, 0.0, -signf(crossing.z) * SQUARE_SPOT_OFFSET)
	var outwards := _outwards(place)
	var side := SPOT_FROM_DOOR + SPOT_SPACING * floorf(spot / 2.0)
	if spot % 2 == 1:
		side = -side
	var is_open: bool = is_zero_approx(_map.places[place].size[2])
	var back := SPOT_INSIDE if is_open else SPOT_BACK
	return _map.entrance(place) + outwards.cross(Vector3.UP) * side - outwards * back


func _on_arrived(npc: Npc) -> void:
	npc.turn_to(_view_from(npc))
	_wait_left[npc] = randf_range(STAY_MIN, STAY_MAX)


## Picks where to go next: the square or a finished place. On the square they
## may also stay and stroll to another spot.
func _choose_place(npc: Npc) -> String:
	var weights: Dictionary[String, float] = {}
	weights[npc.character.home] = HOME_WEIGHT
	for place: String in npc.character.favourite_places:
		weights[place] = FAVOURITE_WEIGHT
	weights[npc.character.work] = WORK_WEIGHT
	for place: String in weights.keys():
		if place not in open_places or place == _place_of.get(npc, ""):
			weights.erase(place)
	weights[SQUARE] = SQUARE_WEIGHT
	var places := weights.keys()
	return places[RandomNumberGenerator.new().rand_weighted(PackedFloat32Array(weights.values()))]


func _take_spot(npc: Npc, place: String) -> void:
	var spot := _free_spot(place)
	_place_of[npc] = place
	_spot_of[npc] = maxi(spot, 0)


## A spot nobody has, or -1 when the place is full. Buildings fill up from the
## door outwards, the square anywhere.
func _free_spot(place: String) -> int:
	var free := range(spot_count(place))
	for npc in _place_of:
		if _place_of[npc] == place:
			free.erase(_spot_of[npc])
	if free.is_empty():
		return -1
	return free.pick_random() if place == SQUARE else free[0]


## The crossing of two lanes that a spot on the square belongs to.
func _square_crossing(spot: int) -> Vector3:
	var index := floori(spot / 2.0)
	var columns := SQUARE_LANES_X.size()
	return Vector3(SQUARE_LANES_X[index % columns], 0.0, SQUARE_LANES_Z[floori(index / float(columns))])


func _cross_square(from_spot: int, to_spot: int) -> PackedVector3Array:
	var from := _square_crossing(from_spot)
	var to := _square_crossing(to_spot)
	return _without_repeats([from, Vector3(to.x, 0.0, from.z), to])


## From a spot on the square to a door elsewhere in the city.
func _leave_square(spot: int, place: String) -> PackedVector3Array:
	var from := _square_crossing(spot)
	var exit := Vector3(SQUARE_EXIT_X, 0.0, signf(from.z) * SQUARE_EXIT_Z)
	var points: PackedVector3Array = [from, Vector3(SQUARE_EXIT_X, 0.0, from.z), exit]
	points.append_array(_map.route_from(exit, place))
	return _without_repeats(points)


func _without_repeats(points: PackedVector3Array) -> PackedVector3Array:
	var kept := PackedVector3Array()
	for point in points:
		if kept.is_empty() or not kept[-1].is_equal_approx(point):
			kept.append(point)
	return kept


## Where someone looks while they stand: the fountain, or away from the building.
func _view_from(npc: Npc) -> Vector3:
	if _place_of[npc] == SQUARE:
		return -spot_position(SQUARE, _spot_of[npc])
	return _outwards(_place_of[npc])


## Which way the front of a place looks, along the ground.
func _outwards(place: String) -> Vector3:
	return CityMap.to_ground(CityMap.FACING[_map.places[place].facing])


## Moves a route a little to the walker's right, corners included.
func _shift_right(route: PackedVector3Array, amount: float) -> PackedVector3Array:
	var shifted := PackedVector3Array()
	for i in route.size():
		var before := route[i - 1].direction_to(route[i]) if i > 0 else Vector3.ZERO
		var after := route[i].direction_to(route[i + 1]) if i < route.size() - 1 else Vector3.ZERO
		var right_before := before.cross(Vector3.UP)
		var right_after := after.cross(Vector3.UP)
		var shift := right_before + right_after
		if absf(right_before.dot(right_after)) > 0.5:
			shift = right_after
		shifted.append(route[i] + shift * amount)
	return shifted


## Slows someone down behind a slower person walking the same way.
func _let_others_through(npc: Npc) -> void:
	npc.slowed_to = INF
	var ahead := -npc.global_basis.z
	for other in _wait_left:
		if other == npc or not other.is_walking():
			continue
		var offset := other.global_position - npc.global_position
		if offset.length_squared() < 1.0 and offset.dot(ahead) > 0.2 and ahead.dot(-other.global_basis.z) > 0.5:
			npc.slowed_to = minf(npc.slowed_to, 0.0 if other.talking else other.walk_speed)
