extends SceneTree
## Checks walking, running, looking and walls. Exits with code 1 on failure.
## godot --headless --path game --script res://tests/test_base.gd

var _failed := false


func _initialize() -> void:
	_run()


func _run() -> void:
	var main: Node = load("res://main/main.tscn").instantiate()
	main.start_location = load("res://locations/test_room/test_room.tscn")
	root.add_child(main)
	await _ticks(30)
	var player: CharacterBody3D = main.get_node("Player")
	var spawn := player.global_position
	_check(player.is_on_floor(), "player stands on the floor")

	Input.action_press("move_forward")
	await _ticks(30)
	_check(player.global_position.distance_to(spawn) < 0.01, "player stays still before the game is clicked")

	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	click.pressed = true
	root.push_input(click)
	await _ticks(30)
	_check(player.global_position.z < spawn.z - 0.5, "W walks forward")
	_check(is_equal_approx(_speed(player), player.walk_speed), "walking speed is reached")

	Input.action_press("run")
	await _ticks(20)
	_check(is_equal_approx(_speed(player), player.run_speed), "Shift runs")

	await _ticks(240)
	_check(absf(player.global_position.z + 3.7) < 0.05, "the wall stops the player")
	Input.action_release("run")

	var look := InputEventMouseMotion.new()
	look.screen_relative = Vector2(90.0 / player.mouse_sensitivity, 0.0)
	root.push_input(look)
	await _ticks(60)
	_check(player.global_position.x > 1.0, "turning right makes W walk right")

	look = InputEventMouseMotion.new()
	look.screen_relative = Vector2(0.0, -9999.0)
	root.push_input(look)
	await _ticks(1)
	_check(is_equal_approx(player.head.rotation_degrees.x, player.max_pitch), "looking up stops at the limit")

	Input.action_release("move_forward")
	await _ticks(30)
	_check(_speed(player) < 0.01, "player stops")

	var escape := InputEventAction.new()
	escape.action = "ui_cancel"
	escape.pressed = true
	root.push_input(escape)
	await _ticks(1)
	_check(not player.controls_enabled, "Esc pauses")

	print("FAILED" if _failed else "All checks passed")
	quit(1 if _failed else 0)


func _speed(player: CharacterBody3D) -> float:
	return Vector2(player.velocity.x, player.velocity.z).length()


func _ticks(count: int) -> void:
	for i in count:
		await physics_frame


func _check(ok: bool, what: String) -> void:
	print("ok    " if ok else "FAIL  ", what)
	_failed = _failed or not ok
