# sparkline

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/agusher21/sparkline/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/agusher21/sparkline/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A neon arena shooter in one canvas: you pilot a spark, hold the mouse to fire, and let enemy fire
graze your hull to charge the surge — then spend it as a shockwave that eats the wave you let get close.

## The rules, learned in ten seconds

- **Move** WASD or arrows. Your ship has weight; it answers in the same frame.
- **Fire** hold the left mouse. Firing builds **heat**; a full gauge vents for a second and you cannot shoot.
- **Graze** enemy shots pass close to the hull: each one charges **surge**. Standing far away is safe and poor.
- **Surge** right mouse, when the meter has 40: a shockwave that damages every enemy inside and
  converts every enemy shot it swallows into points. The closer the wave, the bigger the pay.
- **Score** every kill pays its base × your combo; the combo climbs for kills within 1.6 s, up to ×9.
- **Waves** motes chase, splitters divide when killed, lancers telegraph a straight run, and every
  fifth wave brings a brute that holds the middle and fires a three-way spread.

Three shields, one hit each, and a run ends when they are gone. Every death is something you can
point at: a body, a shot you did not graze, or a vent you fired into.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/game, out/screenshots, out/dossier.json
```

The game is static files in `game/` (`index.html` plus ES modules in `game/src/`), with no library,
no build step, and no network request. Each module has one job:

| file | job |
| --- | --- |
| `game/src/main.js` | boot, the state machine, waves, collisions, scoring |
| `game/src/config.js` | canvas, palette and every tuning number |
| `game/src/arena.js` | the cabinet backdrop: lattice, glow, scanlines |
| `game/src/spark.js` | the ship: movement, heat, vent, surge |
| `game/src/enemies.js` | enemy types and the wave director |
| `game/src/bullets.js` | tracers, enemy shots, collision helpers |
| `game/src/render.js` | drawing the spark, enemies and fire |
| `game/src/hud.js` | score, wave, shields, gauges, banners, game over |
| `game/src/fx.js` | sparks, shards, rings, score popups, screen shake |
| `game/src/input.js` | keyboard and pointer |
| `game/src/audio.js` | oscillator sound effects |
| `game/src/shots.js` | deterministic `?shot=` poses for the screenshots |

Screenshots are real renders of the game's own code, taken in a posed scene that draws one frame:
`game/index.html?shot=cover`, `?shot=threat`, `?shot=surge`, `?shot=over`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=w513bxaz&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
