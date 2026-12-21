# Game content (The Drill Night)

`drill.json` is everything the 3D game says and asks. Edit it and the game changes; no code needed.

- `gates[]`: ten stations in order. Fields: `id`, `order`, `lens`, `title`, `npc`, `role`, `color`, `position` [x, z] in the room (x −11…11, z −7…7), `prop` (press, cadres, ledger, prompt, harness, agents, route, reflex, home, proofs), `chapter` (book chapter id for the debrief link), `quote`, `hint`, `evidence` (the ledger row the gate writes) and `steps[]`.
- Step types: `choice` (add `"multi": true` for select-all), `classify`, `order`, `allocate`, `reaction`. Each has a `prompt` and a `lesson` shown after a correct answer. Wrong options explain themselves with `why`.
- `events[]`: interruptions. `trigger` is `start` or `after:<gate id>`.
