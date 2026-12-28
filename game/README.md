# German game (3D)

The installed 3D game, made with **Godot 4.8** and GDScript. You walk in first person through a small city made of plain blocks.

## Play

Open this folder's `project.godot` in Godot and press **F5**. Click the window to start.

| Control | Does |
| --- | --- |
| W A S D or arrow keys | Walk |
| Shift | Run |
| Mouse | Look around |
| E | Talk to the person in front of you |
| 1, 2 | Choose what to say (or click it) |
| T | Show or hide the English in a conversation |
| Esc | Leave a conversation, or free the mouse |

On Windows the game uses Vulkan. With Direct3D 12, a laptop with an older Intel Iris Xe driver (30.0.101.1692) showed only a black window. When testing graphics changes, look at the real window: screenshots taken inside the game looked fine while the window was black.

The game uses the Mobile renderer, which on a laptop with Intel Iris Xe graphics ran this room at about twice the frame rate of Forward+. Leave SSAO off: in Forward+ it cut 86 fps to 20.

Speed, acceleration, mouse sensitivity and look limits are in the Inspector on `player/player.tscn`.

## Where things go

Each feature gets its own folder, with its scenes, scripts and assets together, so that several people or agents can work at once.

| Folder | Holds |
| --- | --- |
| `city/` | The city plan, the streets, and the scene that puts every place where it belongs |
| `main/` | The root scene. It puts the player in a location and handles pausing |
| `npcs/` | The people: who they are, what they say, how they look and walk |
| `player/` | The first-person player and camera |
| `locations/<name>/` | One folder per place |
| `ui/` | Screens and on-screen text, one scene each |
| `tests/` | Checks that run without a window |

- **A new location** is a scene whose root has a `Marker3D` named `Spawn`; the player starts there, looking away from the marker's blue arrow. It brings its own lights and `WorldEnvironment`. `main.gd` switches places with `load_location(scene)`.
- **To hold the player still**, for example in a conversation, set `controls_enabled = false` on the player.
- **Shared files:** `project.godot`, `main/` and `player/` are used by everything. Keep changes to them small and in their own pull request where possible.
- Commit the `.uid` and `.import` files; `.godot/` is ignored.

## The city

![Map of the city](../docs/city-map.png)

`city/city_map.json` is the plan: every place, home and street, in metres. The 3D city, the flat map (`city/city_plan.tscn`) and the routes people walk are all made from it, so change it there and everything follows.

- **To build a place**, work only in its own scene, `locations/<id>/<id>.tscn`. The scene's origin is the middle of its ground area and its front faces +Z (the blue arrow). Stay inside the `size` in the plan (width, depth, height) and keep the door in the middle of the front. `city.gd` puts it in position and turns it.
- **Homes** share `locations/house/house.tscn`. To give one home its own look, point its `scene` in the plan to a new scene.
- **People** go under the `NPCs` node in `city/city.tscn`. `CityMap` gives them doors and routes: `CityMap.shared().route("house_03", "bakery")`.
- **`Block`** is a coloured box you can bump into. Set its size and colour in the Inspector.

After changing the plan, run the check below and save a new picture of the map (this one needs a window):

```
godot --path game --script res://city/save_plan_picture.gd
```

## The people

36 people live in the city. `npcs/README.md` explains how to change them or add more.

## Check

```
godot --headless --path game --import
godot --headless --path game --script res://tests/test_base.gd
godot --headless --path game --script res://tests/test_city.gd
godot --headless --path game --script res://tests/test_npcs.gd
```
