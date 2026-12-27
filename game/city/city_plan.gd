@tool
extends Control
## The city as a flat map, drawn from the same city_map.json as the 3D city.

const GRASS := Color("dfe9d2")
const PAVEMENT := Color("cfcac0")
const ROAD := Color("ffffff")
const PATH := Color("f3e6c4")
const SQUARE := Color("eadfc4")
const HOME := Color("cdb9a0")
const INK := Color("2b2b2b")
const STREET_INK := Color("6a6a6a")
const START := Color("d62828")

const PLACE_FONT := 17
const HOME_FONT := 13
const STREET_FONT := 14

var _scale: float
var _offset: Vector2


func _draw() -> void:
	var map := CityMap.shared()
	var bounds: Array = map.data.bounds
	var area := Rect2(bounds[0], bounds[1], bounds[2] - bounds[0], bounds[3] - bounds[1])
	_scale = minf(size.x / area.size.x, size.y / area.size.y)
	_offset = (size - area.size * _scale) / 2.0 - area.position * _scale

	_rect(area, GRASS)
	for street: Dictionary in map.data.streets:
		_strip(street, map.data.street_width, map.data.street_width / 2.0, PAVEMENT)
	for street: Dictionary in map.data.streets:
		_strip(street, map.data.road_width, map.data.road_width / 2.0, ROAD)
	for square: Dictionary in map.data.squares:
		_rect(Rect2(square.rect[0], square.rect[1], square.rect[2] - square.rect[0], square.rect[3] - square.rect[1]), SQUARE)

	for id in map.places:
		if id != "market_square":
			_rect(map.footprint(id), HOME if map.places[id].kind == "home" else Color(map.places[id].color))
	for path: Dictionary in map.data.paths:
		if not path.id.begins_with("square"):
			_strip(path, map.data.path_width, map.data.path_width / 2.0, PATH)

	for street: Dictionary in map.data.streets:
		var from := CityMap.to_plan(street.from)
		var to := CityMap.to_plan(street.to)
		_text(street.name, (from + to) / 2.0, STREET_FONT, STREET_INK, 999.0, is_equal_approx(from.x, to.x))
	for id in map.places:
		var place := map.places[id]
		var door := to_view(CityMap.to_plan(place.entrance))
		if place.kind == "home":
			_text(id.trim_prefix("house_").trim_prefix("0"), map.footprint(id).get_center(), HOME_FONT, INK)
		else:
			var label: String = place.name if place.name == place.name_en else place.name + "\n" + place.name_en
			_text(label, map.footprint(id).get_center(), PLACE_FONT, INK, map.footprint(id).size.x * _scale)
		if id != "market_square":
			draw_circle(door, 3.5, INK, true, -1.0, true)
	var start := to_view(CityMap.to_plan(map.data.start.position))
	draw_circle(start, 8.0, START, true, -1.0, true)


## A point of the plan, in metres, as a position on this map.
func to_view(point: Vector2) -> Vector2:
	return point * _scale + _offset


func _rect(area: Rect2, color: Color) -> void:
	draw_rect(Rect2(to_view(area.position), area.size * _scale), color)


func _strip(line: Dictionary, width: float, extra: float, color: Color) -> void:
	var from := CityMap.to_plan(line.from)
	var to := CityMap.to_plan(line.to)
	var ahead := (to - from).normalized() * extra
	draw_line(to_view(from - ahead), to_view(to + ahead), color, width * _scale)


## Text centred on a point, one line per "\n", shrunk to fit the given width.
func _text(text: String, at: Vector2, font_size: int, color: Color, fit := 999.0, upright := false) -> void:
	var font := get_theme_default_font()
	var lines := text.split("\n")
	draw_set_transform(to_view(at), -PI / 2.0 if upright else 0.0)
	var line_size := font_size
	for i in lines.size():
		if i > 0:
			line_size = mini(line_size, font_size - 3)
		var width := font.get_string_size(lines[i], HORIZONTAL_ALIGNMENT_LEFT, -1, line_size).x
		while width > fit - 6.0 and line_size > 5:
			line_size -= 1
			width = font.get_string_size(lines[i], HORIZONTAL_ALIGNMENT_LEFT, -1, line_size).x
		var y := (i - (lines.size() - 1) / 2.0) * font_size * 1.1 + line_size * 0.35
		draw_string(font, Vector2(-width / 2.0, y), lines[i], HORIZONTAL_ALIGNMENT_LEFT, -1, line_size, color)
	draw_set_transform(Vector2.ZERO)
