# makefun-point-and-click-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/alprasta/makefun-point-and-click-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/alprasta/makefun-point-and-click-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Clockmaker's Last Key** — a complete point-and-click adventure, painted
entirely in code. Mira, the clockmaker's apprentice, must wake the Great Clock
before midnight: search the workshop, find the winding crank, oil the gears,
and wind the old heart back to life. A painted scene with Mira, three usable
hotspots (the grandfather clock, the workbench drawer, her grandfather's
portrait), dialogue, and an inventory strip with a brass key and an oil can.

## Run it

```sh
node --check main.ts
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome and click around the room.
Click an object in the inventory strip, then click something in the room to
use it. No build step, no network requests, no libraries — just static files
and a canvas.

## How it is made

`main.ts` is plain JavaScript for Node 22 — no dependencies, no network. It
copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with `buildDossier` from the vendored
`vendor/makefun-game.ts`. The game itself is vanilla canvas: every pixel of
the workshop, the clock, Mira and Biscuit the cat is drawn in code, and every
sound is synthesized with WebAudio.
