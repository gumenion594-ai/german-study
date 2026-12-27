extends Node3D
## The game's root scene. Puts the player into a location and switches between
## playing (mouse steers the view) and paused (mouse is free).

@export var start_location: PackedScene

@onready var _location_slot: Node3D = $Location
@onready var _player: Player = $Player
@onready var _start_hint: Control = $UI/StartHint


func _ready() -> void:
	_set_playing(false)
	load_location(start_location)


## Replaces the current location. A location is any scene with a Marker3D named
## "Spawn" under its root: the player starts there, facing the marker's -Z.
func load_location(scene: PackedScene) -> void:
	for old in _location_slot.get_children():
		_location_slot.remove_child(old)
		old.queue_free()
	var location := scene.instantiate()
	_location_slot.add_child(location)
	_player.place_at(location.get_node("Spawn").global_transform)


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel"):
		_set_playing(false)
	elif event is InputEventMouseButton and event.pressed and not _player.controls_enabled:
		_set_playing(true)


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		_set_playing(false)


func _set_playing(playing: bool) -> void:
	_player.controls_enabled = playing
	_start_hint.visible = not playing
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if playing else Input.MOUSE_MODE_VISIBLE
