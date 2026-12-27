class_name NpcCrowd
extends Node3D
## Puts everyone in the city and sends them around: mostly to work, sometimes to
## a place they like, sometimes home. Doors and routes come from CityMap.

const NPC_SCENE := preload("res://npcs/npc.tscn")
## How long people stay somewhere before they walk on, in seconds.
const STAY_MIN := 25.0
const STAY_MAX := 90.0
## How likely each kind of place is as the next stop.
const WORK_WEIGHT := 4.0
const FAVOURITE_WEIGHT := 1.5
const HOME_WEIGHT := 1.0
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
const SPOT_INSIDE := 4.0
const SPOTS_PER_PLACE := 6

var people: Dictionary[String, Npc]

## Where each person is, or is walking to, and which spot they have there.
var _place_of: Dictionary[Npc, String]
var _spot_of: Dictionary[Npc, int]
var _wait_left: Dictionary[Npc, float]
var _keep_right: Dictionary[Npc, float]

@onready var _map := CityMap.shared()


func _ready() -> void:
	for character: Dictionary in NpcDatabase.shared().characters.values():
		var npc: Npc = NPC_SCENE.instantiate()
		npc.setup(character)
		people[character.id] = npc
		add_child(npc)
		_keep_right[npc] = randf_range(KEEP_RIGHT_MIN, KEEP_RIGHT_MAX)
		_take_spot(npc, _choose_place(npc))
		npc.stand_at(spot_position(_place_of[npc], _spot_of[npc]), _outwards(_place_of[npc]))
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


## Makes someone walk to a place, wherever they are now.
func send(npc: Npc, place: String) -> void:
	if not _map.places.has(place) or _free_spot(place) < 0:
		_wait_left[npc] = STAY_MIN
		return
	var route: PackedVector3Array
	if npc.is_walking():
		route = _map.route_from(npc.global_position, place)
	else:
		route = _map.route(_place_of[npc], place)
	_take_spot(npc, place)
	route = _shift_right(route, _keep_right[npc])
	route.append(spot_position(place, _spot_of[npc]))
	npc.walk(route)


## Where someone stands at a place. Spots go outwards from the door on both sides.
func spot_position(place: String, spot: int) -> Vector3:
	var outwards := _outwards(place)
	var side := SPOT_FROM_DOOR + SPOT_SPACING * floorf(spot / 2.0)
	if spot % 2 == 1:
		side = -side
	var is_open: bool = is_zero_approx(_map.places[place].size[2])
	var back := SPOT_INSIDE if is_open else SPOT_BACK
	return _map.entrance(place) + outwards.cross(Vector3.UP) * side - outwards * back


func _on_arrived(npc: Npc) -> void:
	npc.turn_to(_outwards(_place_of[npc]))
	_wait_left[npc] = randf_range(STAY_MIN, STAY_MAX)


## Picks where to go next. Never the place they are at.
func _choose_place(npc: Npc) -> String:
	var weights: Dictionary[String, float] = {}
	weights[npc.character.home] = HOME_WEIGHT
	for place: String in npc.character.favourite_places:
		weights[place] = FAVOURITE_WEIGHT
	weights[npc.character.work] = WORK_WEIGHT
	weights.erase(_place_of.get(npc, ""))
	var places := weights.keys()
	return places[RandomNumberGenerator.new().rand_weighted(PackedFloat32Array(weights.values()))]


func _take_spot(npc: Npc, place: String) -> void:
	var spot := _free_spot(place)
	_place_of[npc] = place
	_spot_of[npc] = maxi(spot, 0)


## The first spot nobody has, or -1 when the place is full.
func _free_spot(place: String) -> int:
	var taken: Array[int] = []
	for npc in _place_of:
		if _place_of[npc] == place:
			taken.append(_spot_of[npc])
	for spot in SPOTS_PER_PLACE:
		if spot not in taken:
			return spot
	return -1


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
