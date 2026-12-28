class_name Conversation
extends CanvasLayer
## Talking to people: a prompt with the name when you stand in front of someone,
## then their line, your possible replies and their answer.
##
## E starts talking, 1 and 2 (or the mouse) choose, T shows the English, Esc leaves.

## How close you must be, in metres, and how directly you must look, in degrees.
const REACH := 3.0
const VIEW_ANGLE := 25.0
## The view settles this many degrees below the face, which lifts the face
## above the conversation panel.
const LOOK_BELOW_FACE := 17.0

@export var crowd: NpcCrowd

var _npc: Npc
var _player: Player
## Set when the game window loses focus during a conversation. The pause screen
## is up then, and clicking it gives the controls back.
var _is_paused := false
var _shows_english := false
var _line: Dictionary
## The choices on screen: {"line": {"de", "en"}, "action": Callable}.
var _options: Array[Dictionary]

@onready var _prompt: Control = $Prompt
@onready var _prompt_text: Label = %PromptText
@onready var _dialog: Control = $Dialog
@onready var _name: Label = %Name
@onready var _about: Label = %About
@onready var _german: Label = %German
@onready var _english: Label = %English
@onready var _option_list: VBoxContainer = %Options


func _ready() -> void:
	_prompt.hide()
	_dialog.hide()


func _physics_process(_delta: float) -> void:
	if _npc:
		_npc.look_at_point(_player.global_position)
		return
	var target := find_target()
	_prompt.visible = target != null
	if target:
		_prompt_text.text = "E   %s" % target.character.name


## Handled before the rest of the game, so that a click or Esc during a
## conversation does not also pause or unpause.
func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	var handled := true
	if _npc == null:
		var target := find_target() if event.physical_keycode == KEY_E else null
		handled = target != null
		if target:
			start(target)
	else:
		match event.physical_keycode:
			KEY_ESCAPE:
				stop()
			KEY_T:
				_shows_english = not _shows_english
				_refresh()
			KEY_1, KEY_KP_1:
				choose(0)
			KEY_2, KEY_KP_2:
				choose(1)
			KEY_E, KEY_ENTER, KEY_SPACE:
				if _options.size() == 1:
					choose(0)
	if handled:
		get_viewport().set_input_as_handled()


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and _npc:
		_is_paused = true


func is_open() -> bool:
	return _npc != null


## The person the player is standing in front of and looking at, or null.
func find_target() -> Npc:
	var camera := get_viewport().get_camera_3d()
	var player := _find_player(camera)
	if player == null or not player.controls_enabled:
		return null
	var best: Npc = null
	var best_angle := deg_to_rad(VIEW_ANGLE)
	for npc: Npc in crowd.people.values():
		var offset := npc.global_position - player.global_position
		if offset.length() > REACH:
			continue
		# Compared on the ground, so that small children count when you look over them.
		var view := -camera.global_basis.z
		var angle := Vector2(view.x, view.z).angle_to(Vector2(offset.x, offset.z))
		if absf(angle) < best_angle:
			best = npc
			best_angle = absf(angle)
	return best


func start(npc: Npc) -> void:
	_player = _find_player(get_viewport().get_camera_3d())
	_player.controls_enabled = false
	_is_paused = false
	_npc = npc
	_npc.talking = true
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	_turn_view_to(npc)
	_prompt.hide()
	_dialog.show()
	_name.text = npc.character.name
	_about.text = "%s, %d  ·  Deutsch %s" % [npc.character.role.de, npc.character.age, npc.character.german_level]
	_say(npc.opening_line(), [_option("Weiter", "Continue", _talk)])


func stop() -> void:
	if _npc == null:
		return
	_npc.talking = false
	_npc = null
	_dialog.hide()
	if not _is_paused:
		_player.controls_enabled = true
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func choose(index: int) -> void:
	if index < _options.size():
		_options[index].action.call()


func _turn_view_to(npc: Npc) -> void:
	var face: Vector3 = npc.global_position + Vector3.UP * npc.character.height * 0.9
	var offset: Vector3 = face - _player.head.global_position
	var flat_distance := maxf(Vector2(offset.x, offset.z).length(), 0.5)
	var from: Vector3 = _player.head.rotation
	var yaw := from.y + angle_difference(from.y, atan2(-offset.x, -offset.z))
	var pitch := atan2(offset.y, flat_distance) - deg_to_rad(LOOK_BELOW_FACE)
	var tween := create_tween().set_trans(Tween.TRANS_SINE)
	tween.tween_property(_player.head, "rotation", Vector3(pitch, yaw, 0.0), 0.3)


func _talk() -> void:
	var talk := _npc.next_talk()
	var options: Array[Dictionary] = []
	for reply: Dictionary in talk.replies:
		options.append({"line": reply.say, "action": _answer.bind(reply.answer)})
	_say(talk.line, options)


func _answer(line: Dictionary) -> void:
	_say(line, [
		_option("Weiter reden", "Keep talking", _talk),
		_option("Auf Wiedersehen!" if _npc.character.address == "Sie" else "Tschüss!", "Goodbye!", _say_goodbye),
	])


func _say_goodbye() -> void:
	_say(_npc.goodbye_line(), [_option("Weitergehen", "Walk on", stop)])


func _say(line: Dictionary, options: Array[Dictionary]) -> void:
	_line = line
	_options = options
	_refresh()


func _refresh() -> void:
	_german.text = _line.de
	_english.text = _line.en
	_english.visible = _shows_english
	for old in _option_list.get_children():
		_option_list.remove_child(old)
		old.queue_free()
	for i in _options.size():
		var line: Dictionary = _options[i].line
		var button := Button.new()
		button.text = "%d   %s" % [i + 1, line.de]
		if _shows_english:
			button.text += "   (%s)" % line.en
		button.alignment = HORIZONTAL_ALIGNMENT_LEFT
		button.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		button.focus_mode = Control.FOCUS_NONE
		button.pressed.connect(choose.bind(i))
		_option_list.add_child(button)


func _option(de: String, en: String, action: Callable) -> Dictionary:
	return {"line": {"de": de, "en": en}, "action": action}


## The camera sits inside the player, so the player is one of its parents.
func _find_player(camera: Camera3D) -> Player:
	var node: Node = camera
	while node and not node is Player:
		node = node.get_parent()
	return node as Player
