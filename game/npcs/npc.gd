class_name Npc
extends AnimatableBody3D
## One person: a cylinder body, arms, legs and a round head in their own colours.
## NpcCrowd tells them where to walk; Conversation makes them talk.

signal arrived

## The body in npc.tscn is this tall; everyone is scaled from it.
const MODEL_HEIGHT := 1.75
const TURN_SPEED := 8.0
## Within this distance of the player, a walker stops and waits...
const PLAYER_GAP := 1.0
## ...but only this long, then squeezes past.
const PATIENCE := 4.0
## Limbs of people further away than this are not animated.
const ANIMATION_DISTANCE := 50.0
const STRIDE_ANGLE := 0.55

static var _materials: Dictionary[Color, StandardMaterial3D]

var character: Dictionary
## Metres per second.
var walk_speed := 1.3
## NpcCrowd lowers this to keep someone behind a slower walker.
var slowed_to := INF
var talking := false
## The talks this person has not brought up yet, in the order they will.
var _talks_left: Array[Dictionary]
var _has_met_player := false

var _path: PackedVector3Array
var _next_point := 0
var _facing := 0.0
var _blocked_for := 0.0
var _stride := 0.0
var _swing := 0.0

@onready var _collision: CollisionShape3D = $Collision
@onready var _left_arm: Node3D = $Model/LeftArm
@onready var _right_arm: Node3D = $Model/RightArm
@onready var _left_leg: Node3D = $Model/LeftLeg
@onready var _right_leg: Node3D = $Model/RightLeg


func setup(data: Dictionary) -> void:
	character = data
	name = data.id
	# Older people walk more slowly, children a little faster.
	walk_speed = remap(clampf(data.age, 8.0, 80.0), 8.0, 80.0, 1.6, 0.9)


func _ready() -> void:
	# Scaling a collision shape is not allowed, so only the visible model is scaled.
	var tallness: float = character.height / MODEL_HEIGHT
	$Model.scale = Vector3.ONE * tallness
	_collision.shape = _collision.shape.duplicate()
	_collision.shape.height = character.height
	_collision.position.y = character.height / 2.0

	var skin := _material(Color(character.colors.skin))
	var shirt := _material(Color(character.colors.shirt))
	var trousers := _material(Color(character.colors.trousers))
	$Model/Head.material_override = skin
	$Model/Body.material_override = shirt
	for arm: Node3D in [_left_arm, _right_arm]:
		arm.get_node("Sleeve").material_override = shirt
		arm.get_node("Hand").material_override = skin
	for leg: Node3D in [_left_leg, _right_leg]:
		leg.get_node("Trouser").material_override = trousers


## Stands at a spot at once, turned towards a direction on the ground.
func stand_at(spot: Vector3, direction: Vector3) -> void:
	_path = []
	global_position = spot
	_facing = _angle_to(direction)
	rotation.y = _facing
	reset_physics_interpolation()


## Walks through these points, then turns towards the direction and emits arrived.
func walk(points: PackedVector3Array) -> void:
	_path = points
	_next_point = 0
	_blocked_for = 0.0


func is_walking() -> bool:
	return _next_point < _path.size()


func turn_to(direction: Vector3) -> void:
	_facing = _angle_to(direction)


func look_at_point(point: Vector3) -> void:
	turn_to(point - global_position)


## The first thing they say: an introduction once, a greeting from then on.
func opening_line() -> Dictionary:
	var lines := NpcDatabase.shared().dialogue(character.id)
	if _has_met_player:
		return lines.greetings.pick_random()
	_has_met_player = true
	return lines.first_meeting


## The next thing they want to talk about. Nothing repeats until all have come up.
func next_talk() -> Dictionary:
	if _talks_left.is_empty():
		_talks_left.assign(NpcDatabase.shared().dialogue(character.id).talks)
		_talks_left.shuffle()
	return _talks_left.pop_back()


func goodbye_line() -> Dictionary:
	return NpcDatabase.shared().dialogue(character.id).goodbyes.pick_random()


func _physics_process(delta: float) -> void:
	var moving := is_walking() and not talking and not _is_way_blocked(delta)
	if moving:
		_step(delta)
	rotation.y = lerp_angle(rotation.y, _facing, minf(1.0, TURN_SPEED * delta))
	_animate(delta, moving)


func _step(delta: float) -> void:
	var target := _path[_next_point]
	if not global_position.is_equal_approx(target):
		look_at_point(target)
	global_position = global_position.move_toward(target, minf(walk_speed, slowed_to) * delta)
	if global_position.is_equal_approx(target):
		_next_point += 1
		if not is_walking():
			arrived.emit()


## True while the player stands right in front. Someone who stays there too
## long is walked past, with the bump switched off so nobody gets shoved.
func _is_way_blocked(delta: float) -> bool:
	var camera := get_viewport().get_camera_3d()
	if camera == null:
		return false
	var offset := camera.global_position - global_position
	offset.y = 0.0
	var ahead := _path[_next_point] - global_position
	var in_the_way := offset.length() < PLAYER_GAP and offset.dot(ahead) > 0.0
	if in_the_way:
		_blocked_for += delta
	elif offset.length() > PLAYER_GAP:
		_blocked_for = 0.0
	var squeezing_past := _blocked_for >= PATIENCE
	if _collision.disabled != squeezing_past:
		_collision.disabled = squeezing_past
	return in_the_way and not squeezing_past


func _animate(delta: float, moving: bool) -> void:
	var camera := get_viewport().get_camera_3d()
	if camera and camera.global_position.distance_squared_to(global_position) > ANIMATION_DISTANCE ** 2:
		return
	_stride += delta * (walk_speed * 5.0 if moving else 3.0)
	_swing = move_toward(_swing, STRIDE_ANGLE if moving else 0.0, delta * 3.0)
	var angle := sin(_stride) * _swing
	_left_leg.rotation.x = angle
	_right_leg.rotation.x = -angle
	_left_arm.rotation.x = -angle
	# While talking, one hand moves along with the words.
	_right_arm.rotation.x = 0.7 + sin(_stride) * 0.25 if talking else angle


## People face -Z, like cameras do.
static func _angle_to(direction: Vector3) -> float:
	return atan2(-direction.x, -direction.z)


## People with the same colour share one material, which keeps the crowd cheap to draw.
static func _material(color: Color) -> StandardMaterial3D:
	if not _materials.has(color):
		_materials[color] = StandardMaterial3D.new()
		_materials[color].albedo_color = color
		_materials[color].roughness = 1.0
	return _materials[color]
