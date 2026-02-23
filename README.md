# Block Breaker

A minimal, playable Block Breaker (Breakout) game built with React + Vite and rendered on an HTML5 Canvas.

## Features

- **60 fps game loop** via `requestAnimationFrame`
- **Accurate AABB → circle collision** detection against blocks and paddle
- **Angle-based paddle physics** — ball reflects at up to ±60° depending on where it hits the paddle
- **Multi-HP blocks** — top rows require multiple hits; damage is shown visually with colour and pips
- **Particle effects** on block destruction
- **Combo multiplier** — consecutive block hits without touching the paddle double your points
- **Progressive speed** — ball accelerates with each block hit up to a configurable maximum
- **3 lives** — lose a life when the ball falls; ball resets to paddle
- **Win / Lose overlay** with score summary
- **HUD** — score, lives, and combo counter

## Controls

| Key | Action |
|-----|--------|
| `←` / `A` | Move paddle left |
| `→` / `D` | Move paddle right |
| `Space` | Launch ball |
| `R` | Restart (after win or loss) |

## Getting Started

```bash
npm install
npm run dev
```

Open <http://localhost:5173> in your browser.

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # serve the production build locally
```

## Project Structure

```
src/
  constants.js    — canvas size, paddle/ball/block dimensions & colours
  gameLogic.js    — pure state functions (init, tick, physics, particles)
  renderer.js     — canvas draw calls (no React render cycle)
  useGameLoop.js  — React hook owning the RAF loop and keyboard input
  App.jsx         — thin shell component; mounts the canvas
  App.css         — game layout & canvas styling
  index.css       — global reset & body background
```

## Customisation

All tunable values live in `src/constants.js`:

- `BLOCK_ROWS` / `BLOCK_COLS` — grid size
- `BALL_SPEED_INITIAL` / `BALL_SPEED_MAX` / `BALL_SPEED_INCREMENT` — speed curve
- `PADDLE_SPEED` — paddle movement speed (px/frame)
- `BLOCK_HP_BY_ROW` — hit points per row (index 0 = top row)
- `COLORS` — full colour palette

## Tech Stack

- [React 19](https://react.dev) — component shell only
- [Vite](https://vite.dev) — dev server & bundler
- HTML5 Canvas API — all rendering (zero game-engine dependencies)
