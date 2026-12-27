# The people

36 people, each with their own data, script and colours.

| File | Holds |
| --- | --- |
| `data/characters.json` | Who everyone is. This comes first; scripts follow from it |
| `data/open_places.json` | Which places are finished, so people go there |
| `dialogue/<id>.json` | What one person says |
| `npc_database.gd` | Reads both: `NpcDatabase.shared()` |
| `npc.tscn`, `npc.gd` | The body, walking, and picking the next topic |
| `npc_crowd.gd` | Puts everyone in the city and decides where they go |
| `conversation.tscn`, `conversation.gd` | The name prompt and the conversation panel |

## Sending people to a finished place

For now everyone is on the market square. When a location is finished, add its id to `places` in `data/open_places.json`, for example `"places": ["bakery", "house_01"]`. The people who work there, like going there or live there then walk there by themselves, and visit the square in between. Nothing else needs to change: jobs and homes are already in `characters.json`.

They stand in front of the building, beside the door. To place someone by hand, for example behind a counter, use `stand_at()` on their `Npc`.

## Changing someone

In `characters.json`, `home`, `work` and `favourite_places` are place ids from `city/city_map.json`. `address` is how the person speaks to the player, "du" or "Sie", and the player's replies use the same. `family` and `friends` must be entered for both people. `speech_style` is a note for whoever writes the lines.

A script has one `first_meeting`, some `greetings`, some `goodbyes` and any number of `talks`. A talk is one `line` and two `replies`; each reply has what the player can `say` and the `answer`. Every text has `de` and `en`. Talks come up in random order, and none repeats until all have been used. The game never states the player's gender, so keep it out of the lines.

To add a person, add an entry to `characters.json` and a script with the same id. Then run `tests/test_npcs.gd`.

## Levels

| Level | Style |
| --- | --- |
| A1 | Short main clauses in the present tense |
| A2 | Everyday sentences, simple past events, "weil" and "wenn" |
| B1 | Longer sentences, opinions, idioms |
| B2 | Precise vocabulary, subjunctive, irony |
| C1 | Complex sentences and wordplay |
| C2 | Literary German (librarian) and official German (citizens' office) |

## Who is who

| Name | Age | Job | Level | Personality | Family |
| --- | --- | --- | --- | --- | --- |
| Thomas Becker | 52 | baker | B1 | grumpy, hard-working, secretly kind | wife Sabine Becker, daughter Lena Becker |
| Sabine Becker | 49 | bakery saleswoman | A2 | joyful, curious, talkative | husband Thomas Becker, daughter Lena Becker |
| Lena Becker | 17 | pupil | B1 | sarcastic, creative, impatient | father Thomas Becker, mother Sabine Becker |
| Mehmet Yılmaz | 45 | döner shop owner | A2 | humorous, generous, proud | wife Dr. Elif Yılmaz, son Emir Yılmaz |
| Dr. Elif Yılmaz | 43 | doctor | B2 | calm, precise, caring | husband Mehmet Yılmaz, son Emir Yılmaz |
| Emir Yılmaz | 9 | schoolboy | A1 | energetic, curious, impatient | father Mehmet Yılmaz, mother Dr. Elif Yılmaz |
| Hildegard Vogel | 78 | pensioner and choir singer | B1 | warm, nostalgic, a little forgetful | husband Karl Vogel, son Markus Vogel, daughter-in-law Claudia Vogel |
| Karl Vogel | 81 | pensioner, former train driver | B1 | grumpy, punctual, stubborn | wife Hildegard Vogel, son Markus Vogel, daughter-in-law Claudia Vogel |
| Dr. Friedrich von Arnsberg | 63 | librarian | C2 | pedantic, learned, lonely | - |
| Markus Vogel | 47 | bank manager | C1 | ambitious, stressed, polite | mother Hildegard Vogel, father Karl Vogel, wife Claudia Vogel |
| Claudia Vogel | 44 | German teacher | A2 | patient, optimistic, encouraging | husband Markus Vogel, mother-in-law Hildegard Vogel, father-in-law Karl Vogel |
| Jonas Krüger | 28 | supermarket cashier | B1 | depressed, gentle, honest | sister Mia Krüger |
| Mia Krüger | 24 | student, library assistant | B1 | optimistic, chatty, disorganised | brother Jonas Krüger |
| Johannes Lindner | 58 | pastor | C1 | thoughtful, serene, witty | - |
| Ingrid Sommer | 66 | choir conductor | B2 | strict, passionate, impatient | husband Peter Sommer |
| Peter Sommer | 64 | gardener | A1 | cheerful, calm, quiet | wife Ingrid Sommer |
| Daria Kowalska | 34 | railway employee | B1 | confident, humorous, quick-tempered | husband Paweł Kowalski |
| Paweł Kowalski | 36 | arena caretaker | A2 | relaxed, lazy, good-natured | wife Daria Kowalska |
| Nina Hoffmann | 31 | football coach | A2 | energetic, competitive, direct | twin brother Tim Hoffmann |
| Tim Hoffmann | 31 | programmer | B2 | shy, clever, awkward | twin sister Nina Hoffmann |
| Renate Schulz | 59 | civil servant at the citizens' office | C2 | strict, orderly, dry | husband Dieter Schulz |
| Dieter Schulz | 61 | bank security guard | B2 | suspicious, gossipy, loyal | wife Renate Schulz |
| Amina Diallo | 26 | nurse | A2 | kind, optimistic, tired | brother Ibrahim Diallo |
| Ibrahim Diallo | 22 | street musician | B1 | carefree, dreamy, charming | sister Amina Diallo |
| Walter Brandt | 70 | keeper of the maze | C1 | mysterious, playful, patient | granddaughter Greta Brandt |
| Greta Brandt | 8 | schoolgirl | A1 | fearless, cheeky, joyful | grandfather Walter Brandt |
| Sophie Wagner | 39 | journalist | C1 | curious, sceptical, witty | son Leon Wagner, father Viktor Albrecht |
| Leon Wagner | 13 | pupil | A2 | bored, moody, funny | mother Sophie Wagner, grandfather Viktor Albrecht |
| Oleksandr Bondar | 41 | supermarket stock worker | A1 | optimistic, diligent, brave | wife Olena Bondar |
| Olena Bondar | 38 | pastry chef | A2 | perfectionist, proud, funny | husband Oleksandr Bondar |
| Frank Neumann | 55 | police officer | B2 | dutiful, pompous, kind | wife Rosa Neumann |
| Rosa Neumann | 53 | postwoman | A2 | cheerful, fast, impatient | husband Frank Neumann |
| Mei Chen | 36 | pharmacist | B2 | meticulous, ironic, discreet | - |
| Luca Romano | 29 | barista | B1 | romantic, dramatic, charming | - |
| Viktor Albrecht | 67 | cinema projectionist | C1 | melancholic, nostalgic, sharp-witted | daughter Sophie Wagner, grandson Leon Wagner |
| Fatima Haddad | 50 | market seller | A1 | joyful, loud, generous | - |
