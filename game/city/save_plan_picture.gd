extends SceneTree
## Saves the flat city map as docs/city-map.png.
## godot --path game --script res://city/save_plan_picture.gd

const SIZE := Vector2i(1890, 1530)


func _initialize() -> void:
	var view := SubViewport.new()
	view.size = SIZE
	view.size_2d_override = SIZE * 2 / 3
	view.size_2d_override_stretch = true
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(view)
	view.add_child(load("res://city/city_plan.tscn").instantiate())
	for i in 3:
		await process_frame
	var path := ProjectSettings.globalize_path("res://").path_join("../docs/city-map.png").simplify_path()
	view.get_texture().get_image().save_png(path)
	print("Saved ", path)
	quit()
