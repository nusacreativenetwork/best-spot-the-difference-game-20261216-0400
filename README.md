[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/nusacreativenetwork/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/nusacreativenetwork/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Twin Observatory — Spot the Difference

Eight hunts along a starlit trail: a hilltop observatory, a glasshouse, a
snowy station, a clockwork workshop, a desert oasis and an autumn orchard —
then the observatory again at dawn and the glasshouse at midnight, with more
and subtler changes. Every scene is painted procedurally on canvas; there are
no image files, no libraries and no network requests, so the game plays fully
offline in a desktop browser.

Your signature tool is a brass **magnifier lens**: toggle it and a 2× zoom
circle follows your pointer over either twin picture, redrawing the panel's
own pixels under glass — found rings, hint pulses and all.

## How to play

- Two near-identical pictures sit side by side: the **Original** and **the
  Twin**. Click a difference in either picture to mark it; gold rings with
  check badges appear on both.
- The big **REMAIN** counter, found dots, timer bar, score and combo are
  always on screen, along with the eight-dot hunt trail.
- A wrong click costs 8 seconds, breaks your combo and leaves a red X.
- Consecutive finds build a combo worth more points; finishing early earns a
  time bonus, and clean hunts earn up to three stars.
- Hints are limited per hunt and pulse a dashed ring on both pictures at
  once, for a points cost.
- Hunts unlock in order; best scores and stars persist in `localStorage`.

### Controls

| Input | Action |
| --- | --- |
| Mouse / touch click | Mark a difference (either picture) |
| `L` | Toggle the magnifier lens |
| `H` | Spend a hint |
| `Tab` + arrow keys + `Enter` | Keyboard crosshair (Tab swaps picture) |
| `P` / `Esc` | Pause |
| `M` | Mute |
| `R` | Restart the hunt |

Sound is synthesized with WebAudio — combo chimes that climb a scale, a
wrong-click thud, countdown ticks and a soft generative music loop. No audio
files.

## Run locally

Serve the `game/` folder with any static file server and open it in a desktop
browser, for example:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

Screenshot staging and a self-test are built in: `?shot=cover`, `?shot=title`
(and one per scene) stage real mid-hunt states, and `?autotest=1` plays a
full hunt through the real marking path and reports JSON in the status line.

## Layout

- `game/index.html` — the page and canvas.
- `game/src/main.js` — engine, HUD, title trail, overlays, input, staging.
- `game/src/levels.js` — the eight hunts and all 72 differences.
- `game/src/scene-*.js` — one procedural painter per scene.
- `game/src/magnifier-lens.js` — the 2× brass lens.
- `game/src/audio-synth.js` — WebAudio chimes, thuds, ticks and music.
- `game/src/draw-helpers.js` — shared canvas painting helpers.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` via `vendor/makefun-game.ts`.
