# 🗼 Lentera Terakhir — The Lighthouse Keeper's Room

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ALENSALIM/lentera-terakhir-lighthouse-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ALENSALIM/lentera-terakhir-lighthouse-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A complete original escape-room game for the [make.fun best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).

Midnight. The keeper has vanished, the great lamp is dark, and the riveted iron
door has clicked shut behind you — three locks deep: a brass padlock, a 4-digit
keypad, and a rotating dial. A ship is out in the storm, feeling for the reef.
Search the round stone lamp-room (the whole room in one frame), read the clues
hidden in plain sight — a raincoat pocket, a logbook, a tide chart, a painting,
numbered book spines — fill your inventory, and relight the lamp before dawn.

## Play

Open `game/index.html` in a desktop browser (static files, no network, no build
step), or serve it:

```sh
node serve.ts   # http://localhost:8080
```

- **Mouse:** click anything that glows on hover; select an inventory item, then
  click where to use it. Zoom panels for the keypad, dial safe, logbook, photo,
  tide chart and painting.
- **Keyboard:** `Esc` close panel · `H` hint · `M` mute · `R` restart · digits on the keypad.
- Gentle escalating hints, timer, moves counter, star rating — no fail state, only dawn.
- WebAudio synth only: rain, thunder, key jingle, lock clunks, keypad beeps, dial
  clicks, stove crackle, a purring cat, ship's horn and gulls at dawn.

## Layout

- `game/index.html` + `game/src/` — the game (`main.js` state & puzzles,
  `art.js` the one-frame room, `panels.js` zoom panels, `puzzles.js` clue chain,
  `audio.js` synth sound). No libraries.
- `main.ts` — Node 22 entry: copies `game/` + `screenshots/` to `/output` and
  writes `dossier.json` via `vendor/makefun-game.ts` (kit copy, unchanged).
- `screenshots/` — real 1280×720 renders (`?shot=room|keypad|title|win&seed=1`).

MIT licensed. An original work: its own room, keeper, cat and storm.
