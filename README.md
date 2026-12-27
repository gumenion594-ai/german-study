# German Study

The goal is an installable 3D game where you walk around, talk to people and use things to learn German. The plan is in [docs/game-plan.md](docs/game-plan.md).

The 3D game is in [game/](game/README.md): so far, a first-person player in one empty test room. The 2D browser prototype it grew out of is described below.

## Prototype: Omas Geburtstag

A browser game that teaches beginner German (A1). You arrive in the small town of Kleinbach on the day Grandma Hilde turns eighty. To get her party ready you talk to people, order at the bakery, buy apples, ask about trains and invite guests, all in German.

## Play

```bash
npm start
```

Then open http://localhost:8000. There is nothing to install or build (`npm start` uses Python 3 as a small web server).

- Move with the arrow keys or WASD, or tap where you want to go
- Talk or look with Space, E or the button at the bottom
- Tap the yellow goal sign to walk to your next goal
- Things with a sparkle teach you a new word

Progress is saved in your browser.

## What it teaches

- 8 chapters: greetings, *Sie* and *du*, ordering, prices, times, directions
- der, die and das, *ein/einen*, word order and split verbs, each explained when it comes up
- 33 nouns in a wordbook, with practice that brings words back after 1, 3, 7 and 21 days
- German speech, if your device has a German voice

## Change or add lessons

All German text is in `js/data.js`, with the format explained in the comments. Run `npm test` after editing to check that every question can be answered.

| File | What it does |
| --- | --- |
| `js/data.js` | Words, story and questions |
| `js/world.js` | Town map and pixel art |
| `js/game.js` | Movement, conversations, wordbook, saving |
| `js/sound.js` | Speech and sound effects |

Fonts: Pixelify Sans and Atkinson Hyperlegible, both under the SIL Open Font License (see `fonts/`).
