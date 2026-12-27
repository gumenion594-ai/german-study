# German Study game plan

Copy of the [shared planning doc](https://claude.ai/artifact/NBDQyTPqPHpqiQY5VFyWeg), taken on 27 December 2026. Edit the shared doc, then update this copy.

## The idea

A 3D game, installed on a device rather than played in a browser, where you learn German by walking around, talking to people and using things. Each location has its own purpose.

Decided so far:

- 3D, and not in a browser
- You move around freely
- You interact with people and objects to learn the language
- Different locations serve different purposes

Everything below is a suggestion to change, cut or approve. A small 2D browser prototype, Omas Geburtstag, is in the `german-study` repo. Its dialogue, 33 words and question types can be reused in the 3D game.

## Decisions to make

Device, engine and art style come first, because every project depends on them.

| Decision | Options | Suggestion | Your answer |
| --- | --- | --- | --- |
| Device | Windows, Mac, phone, console | One computer platform first |  |
| Engine | Godot, Unity, Unreal | Godot: free, light, and its files are plain text, so several Claude tasks can work on it |  |
| Art style | Low-poly, realistic, cartoon | Low-poly: fastest to make and runs on weak computers |  |
| Camera | Third person, first person | Third person |  |
| Who it is for | Just you, friends, public release |  |  |
| German level | A1 to B2 | Start at A1, one level at a time |  |
| Talking | Choose a reply, type it, say it aloud | Choose first, add typing, then speech |  |
| Characters | Written dialogue, AI conversation | Written first, since AI needs internet and costs money per use |  |
| Structure | One story, free roaming, daily life | Free roaming with small quests in each place |  |

## Locations

Each place teaches one kind of German and has one main activity. These are starting ideas; add, rename or delete rows.

| Location | Purpose | German it teaches | What you do there |
| --- | --- | --- | --- |
| Your flat | Home base and review | Furniture, daily routine | Label objects, practise old words |
| Bakery or café | Ordering | Food, polite requests, prices | Order, pay, later work behind the counter |
| Supermarket | Vocabulary | Groceries, amounts, der/die/das | Find everything on a shopping list |
| Train station | Listening | Times, numbers, directions | Catch the right train from an announcement |
| School | Grammar | Cases, verbs, word order | Short lessons and tests |
| Park | Small talk | Hobbies, weather, *du* | Make friends |
| Doctor | Describing problems | Body, symptoms, *Sie* | Explain what is wrong |
| Office | Formal German | Appointments, forms | Register your address |

## How learning works

You learn a word by meeting it in the world, then using it to get something done.

- **Objects:** look at a thing to see and hear its German name, with its article
- **People:** they speak German; you answer, and a wrong answer gets a short explanation
- **Quests:** a goal you can reach only by using the German of that place
- **Review:** old words come back after a few days, in new conversations
- **Progress:** new places, or harder conversations in the same place, open as you improve

## Projects to run in parallel

Build the foundation first; after that, the other projects can run at the same time without getting in each other’s way.

| Project | What it delivers | Can start |
| --- | --- | --- |
| Foundation | A character who walks around one test room, talks to one person and uses one object | After device, engine and art style are chosen |
| German content | Words, dialogue and quests for each location | Once level and locations are agreed |
| Locations | One 3D place per task | After the foundation |
| Characters | Models, animations, voices | After the foundation |
| Learning system | Wordbook, review, progress, saving | After the foundation |
| Menus and sound | Start screen, settings, music, effects | After the foundation |

The first milestone is one finished location, playable from start to end. It shows whether the game is fun before the other places are built.

## Idea inbox

New ideas go here, in any order and as rough as you like. They move into the sections above once they are clear.

- Add your first idea here
