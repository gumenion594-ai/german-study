class_name Player
extends CharacterBody3D
## First-person player: WASD or arrows to walk, Shift to run, mouse to look.
## The numbers below can be tuned in the Inspector on player.tscn.

@export_group("Movement")
## Metres per second.
@export var walk_speed := 3.0
@export var run_speed := 5.5
## How quickly the player reaches full speed and stops again, in m/s².
@export var acceleration := 25.0

@export_group("Looking")
## Degrees turned per pixel of mouse movement.
@export var mouse_sensitivity := 0.12
## How far up and down the player can look, in degrees.
@export var max_pitch := 85.0

## Turn this off to hold the player still, for example during a conversation.
var controls_enabled := true

## Only the head turns, never the body, so looking around is not delayed by
## physics interpolation. Head has interpolation switched off for that reason.
@onready var head: Node3D = $Head


func place_at(spawn: Transform3D) -> void:
	global_position = spawn.origin
	head.rotation = Vector3(0.0, spawn.basis.get_euler().y, 0.0)
	velocity = Vector3.ZERO
	reset_physics_interpolation()


func _unhandled_input(event: InputEvent) -> void:
	if controls_enabled and event is InputEventMouseMotion:
		var turn: Vector2 = event.screen_relative * deg_to_rad(mouse_sensitivity)
		var limit := deg_to_rad(max_pitch)
		head.rotation.y = wrapf(head.rotation.y - turn.x, -PI, PI)
		head.rotation.x = clampf(head.rotation.x - turn.y, -limit, limit)


func _physics_process(delta: float) -> void:
	var input := Vector2.ZERO
	if controls_enabled:
		input = Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var speed := run_speed if Input.is_action_pressed("run") else walk_speed
	var wanted := Vector3(input.x, 0.0, input.y).rotated(Vector3.UP, head.rotation.y) * speed

	var flat := Vector3(velocity.x, 0.0, velocity.z).move_toward(wanted, acceleration * delta)
	velocity.x = flat.x
	velocity.z = flat.z
	if not is_on_floor():
		velocity += get_gravity() * delta
	move_and_slide()
