[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/nayr66/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/nayr66/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble & Go — The Great Thanksgiving Escape

Entry for make.fun's [turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) bounty ($250 in USDC).

You are the turkey. Dinner is at six, and you are the dinner. Run 2,400 m to freedom — through the farmyard, the barnyard and the kitchen — while the farmer chases you down with a pitchfork and a plan.

## How to play

- **Space / W / ↑ / click** — jump (hold mid-air to flap and glide further)
- **S / ↓** — duck under rolling pins
- **P** — pause · **M** — mute · **Enter / R** — start or restart

Jump fences, hay bales, gravy puddles and carving knives stuck in chopping blocks. Time the oven: pass while its door is shut, never while it glows open. Grab corn for points. You have 3 feathers — every hit and every farmer grab costs one. Clear an obstacle while the farmer is lunging for a "CLOSE ONE!" bonus and a burst of distance. Reach the FREEDOM gate at 2,400 m to escape.

## The three stages

1. **The Farmyard** — fences, hay bales and puddles at dawn.
2. **The Barnyard** — carving knives and rolling pins join in, and everything speeds up.
3. **The Kitchen** — tile walls, hanging pans, hot ovens, and the fastest run of all.

## How it is built

Plain static files, no build step, no libraries, no network requests: `game/index.html` loads ES modules from `game/src/` — `main.js` (loop and rules), `world.js` (stages, obstacles, physics), `art.js` (every sprite drawn in canvas shapes), `hud.js` (HUD and screens), `input.js` (keyboard and mouse) and `audio.js` (synthesized WebAudio sound effects, so there are no audio files). `main.ts` copies `game/` and `screenshots/` to `/output` and writes the dossier with the vendored make.fun library.

Serve it locally with `node serve.ts`, then open http://localhost:8080.

The farmer is always gaining on you and lunges when he gets close, so every obstacle is a choice: jump early and safe, or cut it fine for the close-one bonus while he is at your tail feathers. The HUD warns you as he closes in, and losing all 3 feathers means the oven wins.

Built for [make.fun](https://make.fun/?ref=pce6ysea).
