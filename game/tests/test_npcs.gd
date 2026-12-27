extends SceneTree
## Checks everyone's data and scripts, sends people around, and talks to one.
## Exits with code 1 on failure.
## godot --headless --path game --script res://tests/test_npcs.gd

const LEVELS: Array[String] = ["A1", "A2", "B1", "B2", "C1", "C2"]
const OPPOSITE := {
	"husband": ["wife", "husband"], "wife": ["husband", "wife"],
	"father": ["son", "daughter"], "mother": ["son", "daughter"],
	"son": ["father", "mother"], "daughter": ["father", "mother"],
	"brother": ["brother", "sister"], "sister": ["brother", "sister"],
	"twin brother": ["twin brother", "twin sister"], "twin sister": ["twin brother", "twin sister"],
	"grandfather": ["grandson", "granddaughter"], "grandmother": ["grandson", "granddaughter"],
	"grandson": ["grandfather", "grandmother"], "granddaughter": ["grandfather", "grandmother"],
	"father-in-law": ["son-in-law", "daughter-in-law"], "mother-in-law": ["son-in-law", "daughter-in-law"],
	"son-in-law": ["father-in-law", "mother-in-law"], "daughter-in-law": ["father-in-law", "mother-in-law"],
}

var _failed := false


func _initialize() -> void:
	_run()


func _run() -> void:
	var db := NpcDatabase.shared()
	_check_characters(db)
	_check_dialogues(db)

	var main: Node = load("res://main/main.tscn").instantiate()
	root.add_child(main)
	await _ticks(10)
	var crowd: NpcCrowd = main.get_node("Location/City/NPCs/Crowd")
	var player: Player = main.get_node("Player")
	_check(crowd.people.size() == db.characters.size(), "everyone is in the city")
	_check_in_center(crowd)
	_check_spots(crowd)
	await _check_walking(crowd)
	await _check_talking(crowd, player)

	print("FAILED" if _failed else "All checks passed")
	quit(1 if _failed else 0)


func _check_characters(db: NpcDatabase) -> void:
	var map := CityMap.shared()
	var problems: Array[String] = []
	for id in db.characters:
		var who := db.characters[id]
		var places: Array = [who.home, who.work] + who.favourite_places
		for place: String in places:
			if not map.places.has(place):
				problems.append("%s: no place %s" % [id, place])
		if map.places[who.home].kind != "home" or who.home == "player_house":
			problems.append("%s: cannot live in %s" % [id, who.home])
		if who.german_level not in LEVELS or who.address not in ["du", "Sie"] or who.personality.is_empty():
			problems.append("%s: level, address or personality" % id)
		for relative: Dictionary in who.family:
			var back := (db.characters[relative.id].family as Array).filter(
					func(r: Dictionary) -> bool: return r.id == id)
			if back.size() != 1 or back[0].relation not in OPPOSITE[relative.relation]:
				problems.append("%s: family tie to %s" % [id, relative.id])
		for friend: String in who.friends:
			if id not in db.characters[friend].friends:
				problems.append("%s: friend %s" % [id, friend])
	_check(problems.is_empty(), "homes, jobs, families and friends fit together", problems)


func _check_dialogues(db: NpcDatabase) -> void:
	var problems: Array[String] = []
	var seen: Dictionary[String, String] = {}
	for id in db.characters:
		var script := db.dialogue(id)
		var lines: Array = [script.first_meeting] + script.greetings + script.goodbyes
		for talk: Dictionary in script.talks:
			lines.append(talk.line)
			for reply: Dictionary in talk.replies:
				lines.append(reply.say)
				lines.append(reply.answer)
			if talk.replies.size() != 2:
				problems.append("%s: %s needs two replies" % [id, talk.topic])
			if seen.has(talk.line.de):
				problems.append("%s says the same as %s" % [id, seen[talk.line.de]])
			seen[talk.line.de] = id
		for line: Dictionary in lines:
			if str(line.de).is_empty() or str(line.en).is_empty():
				problems.append("%s: empty line" % id)
	_check(problems.is_empty(), "every script is complete and nobody shares lines", problems)


func _check_in_center(crowd: NpcCrowd) -> void:
	var square := CityMap.shared().footprint(NpcCrowd.SQUARE)
	var elsewhere: Array[String] = []
	var spots: Dictionary[Vector3, bool] = {}
	for npc: Npc in crowd.people.values():
		spots[npc.global_position] = true
		var at_open_place := crowd.open_places.any(func(place: String) -> bool:
			return npc.global_position.distance_to(CityMap.shared().entrance(place)) < 10.0)
		if not square.has_point(Vector2(npc.global_position.x, npc.global_position.z)) and not at_open_place:
			elsewhere.append(npc.name)
	_check(elsewhere.is_empty(), "everyone is on the market square or at a finished place", elsewhere)
	_check(spots.size() == crowd.people.size(), "nobody shares a spot")


func _check_spots(crowd: NpcCrowd) -> void:
	var used: Dictionary[String, bool] = {NpcCrowd.SQUARE: true}
	for npc: Npc in crowd.people.values():
		for place: String in [npc.character.home, npc.character.work] + npc.character.favourite_places:
			used[place] = true
	var blocked: Array[String] = []
	for place in used:
		for spot in crowd.spot_count(place):
			if _hits_wall(crowd, crowd.spot_position(place, spot)):
				blocked.append("%s %d" % [place, spot])
	_check(blocked.is_empty(), "every standing spot is free", blocked)


## Three trips at three times the speed to save time: across the square, to work
## as if every place were finished, and back.
func _check_walking(crowd: NpcCrowd) -> void:
	crowd.set_physics_process(false)
	for npc: Npc in crowd.people.values():
		npc.walk_speed *= 3.0
	var in_walls: Dictionary[String, bool] = {}
	for trip: String in ["across the square", "to work", "back to the square"]:
		var start: Dictionary[Npc, Vector3] = {}
		for npc: Npc in crowd.people.values():
			start[npc] = npc.global_position
			crowd.send(npc, npc.character.work if trip == "to work" else NpcCrowd.SQUARE)
		for i in 700:
			await _ticks(10)
			var walking := false
			for npc: Npc in crowd.people.values():
				walking = walking or npc.is_walking()
				if _hits_wall(crowd, npc.global_position):
					in_walls["%s %s at %s" % [npc.name, trip, npc.global_position]] = true
			if not walking:
				break
		var late := crowd.people.values().filter(func(npc: Npc) -> bool:
			return npc.is_walking() or npc.global_position.distance_to(start[npc]) < 0.5)
		_check(late.is_empty(), "everyone gets %s" % trip, late.map(func(npc: Npc) -> String: return npc.name))
	_check(in_walls.is_empty(), "nobody walks through walls", in_walls.keys())
	crowd.set_physics_process(true)


func _check_talking(crowd: NpcCrowd, player: Player) -> void:
	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	click.pressed = true
	root.push_input(click)
	var npc := crowd.people["sabine_becker"]
	npc.stand_at(crowd.spot_position("bakery", 5), Vector3.RIGHT)
	player.place_at(Transform3D(Basis(Vector3.UP, PI / 2.0), npc.global_position + Vector3(1.8, 0, 0)))
	await _ticks(3)
	var talk: Conversation = crowd.get_node("Conversation")
	_check(talk.find_target() == npc, "looking at someone nearby selects them")

	_press(KEY_E)
	_check(talk.is_open() and not player.controls_enabled, "E starts a conversation and holds the player")
	var script := NpcDatabase.shared().dialogue("sabine_becker")
	_check(_said(talk) == script.first_meeting.de, "the first meeting starts with an introduction")
	root.push_input(click)
	_check(not player.controls_enabled, "clicking beside the panel does not end it")

	var topics: Dictionary[String, bool] = {}
	_press(KEY_1)
	for i in script.talks.size():
		topics[_said(talk)] = true
		_press(KEY_2)
		_press(KEY_1)
	_check(topics.size() == script.talks.size(), "no topic repeats before all have come up")
	_press(KEY_T)
	_check(talk.get_node("%English").visible, "T shows the English")
	_press(KEY_ESCAPE)
	_check(not talk.is_open() and player.controls_enabled, "Esc ends the conversation, not the game")

	await _ticks(3)
	_press(KEY_E)
	var greetings := (script.greetings as Array).map(func(line: Dictionary) -> String: return line.de)
	_check(_said(talk) in greetings, "the second meeting starts with a greeting")
	_press(KEY_ESCAPE)


func _said(talk: Conversation) -> String:
	return talk.get_node("%German").text


func _press(key: Key) -> void:
	var event := InputEventKey.new()
	event.physical_keycode = key
	event.keycode = key
	event.pressed = true
	root.push_input(event)


func _hits_wall(crowd: NpcCrowd, spot: Vector3) -> bool:
	var body := CapsuleShape3D.new()
	body.radius = 0.25
	body.height = 1.6
	var query := PhysicsShapeQueryParameters3D.new()
	query.shape = body
	query.transform.origin = spot + Vector3.UP * 0.95
	for hit in crowd.get_world_3d().direct_space_state.intersect_shape(query):
		if hit.collider is Block:
			return true
	return false


func _ticks(count: int) -> void:
	for i in count:
		await physics_frame


func _check(ok: bool, what: String, details: Array = []) -> void:
	print("ok    " if ok else "FAIL  ", what)
	for detail in details:
		print("        ", detail)
	_failed = _failed or not ok
