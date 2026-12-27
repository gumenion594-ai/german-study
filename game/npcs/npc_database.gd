class_name NpcDatabase
extends RefCounted
## Everyone who lives in the city, and what they say.
##
##     var db := NpcDatabase.shared()
##     db.characters["sabine_becker"].role.de     # "Verkäuferin in der Bäckerei"
##     db.dialogue("sabine_becker").talks[0]      # one small conversation
##
## Who they are comes from data/characters.json, their lines from
## dialogue/<id>.json. The README in this folder explains both.

const CHARACTERS_PATH := "res://npcs/data/characters.json"
const DIALOGUE_PATH := "res://npcs/dialogue/%s.json"

static var _shared: NpcDatabase

## Character id -> entry in the file, in file order.
var characters: Dictionary[String, Dictionary]

var _dialogues: Dictionary[String, Dictionary]


## The one copy the whole game uses.
static func shared() -> NpcDatabase:
	if _shared == null:
		_shared = NpcDatabase.new()
	return _shared


func _init() -> void:
	for character: Dictionary in _read(CHARACTERS_PATH).characters:
		characters[character.id] = character


## A character's lines. Read from disk the first time they are needed.
func dialogue(id: String) -> Dictionary:
	if not _dialogues.has(id):
		_dialogues[id] = _read(DIALOGUE_PATH % id)
	return _dialogues[id]


static func _read(path: String) -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string(path))
