# German game (3D)

The installed 3D game, made with **Godot 4.8** and GDScript. This is the base: a first-person player in one empty test room.

## Play

Open this folder's `project.godot` in Godot and press **F5**. Click the window to start.

| Control | Does |
| --- | --- |
| W A S D or arrow keys | Walk |
| Shift | Run |
| Mouse | Look around |
| Esc | Free the mouse |

On Windows the game uses Vulkan. With Direct3D 12, a laptop with an older Intel Iris Xe driver (30.0.101.1692) showed only a black window. When testing graphics changes, look at the real window: screenshots taken inside the game looked fine while the window was black.

The game uses the Mobile renderer, which on a laptop with Intel Iris Xe graphics ran this room at about twice the frame rate of Forward+. Leave SSAO off: in Forward+ it cut 86 fps to 20.

Speed, acceleration, mouse sensitivity and look limits are in the Inspector on `player/player.tscn`.

## Where things go

Each feature gets its own folder, with its scenes, scripts and assets together, so that several people or agents can work at once.

| Folder | Holds |
| --- | --- |
| `main/` | The root scene. It puts the player in a location and handles pausing |
| `player/` | The first-person player and camera |
| `locations/<name>/` | One folder per place |
| `ui/` | Screens and on-screen text, one scene each |
| `tests/` | Checks that run without a window |

- **A new location** is a scene whose root has a `Marker3D` named `Spawn`; the player starts there, looking away from the marker's blue arrow. It brings its own lights and `WorldEnvironment`. `main.gd` switches places with `load_location(scene)`.
- **To hold the player still**, for example in a conversation, set `controls_enabled = false` on the player.
- **Shared files:** `project.godot`, `main/` and `player/` are used by everything. Keep changes to them small and in their own pull request where possible.
- Commit the `.uid` and `.import` files; `.godot/` is ignored.

## Check

```
godot --headless --path game --import
godot --headless --path game --script res://tests/test_base.gd
```
