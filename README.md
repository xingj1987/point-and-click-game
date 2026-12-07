# The Paper Lighthouse — a point and click adventure

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/xingj1987/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/xingj1987/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

One dusk, one dark lamp, one ferry coming home. You are Juno,
keeper-in-training in a yellow raincoat. The harbor lamp has been dark
since Tuesday, the last ferry crosses at midnight, and Old Bram — the
keeper who remembers everything — is waiting on the harbor steps with
his lantern.

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and
visit http://localhost:8080). The game is static files only: canvas
painting, synthesized WebAudio sound, zero network requests, zero image
assets. A full playthrough takes about 5–10 minutes.

## How to play

- **Point and click**: brass glints mark what answers back. The cursor
  label says what will happen — *Talk to Old Bram*, *Read Notice Board*,
  *Use Driftwood on Gull Nest*. Click, and Juno walks there and acts.
- **Inventory**: click an item to select it, then click a hotspot to use
  it there. Click the item again to examine it. Items are earned from
  the story, never combined at random: the logbook gives the lamp's
  order, Bram remembers a cup of tea, and gulls hoard shiny things.
- **Dialogue**: click to continue; numbered choices (or keys 1–4) steer
  conversations. Bram's answers change with what you have done — try
  the lighthouse door before you meet him, or ask about the photograph.
- **Keyboard**: Tab cycles hotspots, Enter uses one, H asks Juno for a
  hint, M mutes, Esc opens the menu.
- **Save / load**: the game autosaves after every action (Continue on
  the title screen). The menu holds Save Game, Load Game, Restart
  Evening, How to Play and Exit to Title. The Journal keeps every clue
  you have earned, including what Bram remembers.

## The puzzle chain

The lamp needs four things, in the keeper's order: **oil, polish,
wind, light**. Fill the oil can at the cottage barrel, earn Bram's lens
cloth with a cup of tea (matches, stove, kettle — two sugars), fetch
the crank from the chart drawer, and take the brass key back from the
gull nest with a length of driftwood. In the lamp room, the order
matters: light a dry wick or a fogged lens and Juno will tell you why
the logbook forbids it. An optional paper boat in the tide pool carries
the story's quiet twist to the ending.

## Design notes

Three painted scenes (Harbor Steps, Keeper's Cottage, the Lamp Room),
each with one clear focal point: the striped tower, the round dusk
window, the great lens. Juno's yellow raincoat and Bram's lantern read
by silhouette at any size. Every hotspot answers at once — a cursor
label, a walk, a sound, a line of dialogue — and the scenes reward
re-reading: the notice board, the photograph and the logbook all change
what they say as the evening deepens. Sound is synthesized live: waves,
gulls, pouring oil, the crank's ratchet, and the lamp's first chord.

## Entry layout

- `game/index.html` + `game/src/*.js` — the game, split by job:
  `story.js` (scenes, hotspots, lines), `state.js` (flags, Bram's
  memory, saves), `actions.js` (the puzzle chain), `render.js` (scene
  painting), `characters.js` (Juno, Bram, the gull), `audio.js`
  (WebAudio synth), `ui.js` (dialogue, inventory, journal), `input.js`
  (cursor labels, keyboard), `shots.js` (screenshot staging),
  `main.js` (boot and loop).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` via `buildDossier` from
  `vendor/makefun-game.ts` (kit library, copied unchanged).
- `screenshots/` — four real renders of the running game in headless
  Chrome (deterministic `?shot=` staging), first by name is the cover:
  the harbor at dusk with Juno, Bram, the gull-nest puzzle, a dialogue
  line, and two inventory objects on show.
