# Gravity Lab

An interactive 2D physics sandbox in the browser. Spawn circles, rectangles and triangles, grab and throw them, and disturb them with Rain and Shockwaves while you tune gravity, bounciness, air resistance and time on the fly.

It runs entirely in the browser: no backend, no accounts, nothing saved.

## Features

- **Spawn shapes.** Pick a shape Tool, then click or tap anywhere to drop an Object in.
- **Grab and throw.** With the Select Tool, drag any Object and let go to throw it.
- **Rain.** Drop a burst of 20–30 random Objects from the edge opposite gravity.
- **Shockwave.** Click to push nearby Objects outward. Lighter Objects fly further.
- **World Settings.** Gravity (−2 to 2), bounciness, air resistance and time scale (0.1× to 2×) all apply live to every Object.
- **Presets.** Earth, Moon, Space, Reverse Gravity and Slow Motion, one click each.
- **Sandbox Settings.**
  - Shockwave radius.
  - Object cap (20–300). Hitting it flashes the count instead of failing silently.
  - A switch that removes or restores the Platforms.
- **Collision particles.** Hard impacts throw off sparks in the colours of the Objects involved.
- **Works on any screen.**
  - Desktop: a side panel.
  - Tablet: a collapsible icon rail.
  - Phone: a bottom drawer.
- **Accessible.**
  - Keyboard shortcuts for every Tool.
  - Visible focus rings.
  - Screen-reader labels.
  - Respects `prefers-reduced-motion`.

## Controls

| Key | Action |
|---|---|
| `V` | Select Tool (grab and throw) |
| `C` / `B` / `T` | Circle / Rectangle / Triangle Tool |
| `D` | Delete Tool |
| `E` | Shockwave Tool |
| `Space` | Play / Pause |
| `R` | Reset to the Demo Scene and default settings |
| `Esc` | Back to the Select Tool |

Rain and Clear are buttons only. While paused, you can still spawn, delete, Rain and fire Shockwaves. A Shockwave fired while paused takes effect on resume.

## Tech stack

- [React 19](https://react.dev) and TypeScript, built with [Vite](https://vite.dev)
- [matter-js](https://brm.io/matter-js/) for the physics, drawn on a canvas by a custom fixed-step loop
- [Tailwind CSS v4](https://tailwindcss.com) for styling and [Lucide](https://lucide.dev) for icons
- ESLint (flat config) for linting

## Getting started

You need **Node.js 20.19+ or 22.12+**, which Vite 8 requires.

```bash
npm ci          # install exact versions from package-lock.json
npm run dev     # start the dev server at http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check (`tsc -b`) and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

The definition of done for any change is that `npm run lint` and `npm run build` both pass.

## Deploying to Vercel

No configuration is needed. Vercel detects Vite and uses:

- **Build command:** `npm run build`
- **Output directory:** `dist`

There are no environment variables and only one page, so no rewrites are needed either. Push the repo to GitHub, GitLab or Bitbucket and import it on Vercel; the `main` branch deploys to production. To deploy from your machine without a Git host, run `npx vercel`.

## Project structure

```
src/
  main.tsx, App.tsx   entry point; App owns all UI state and the layout shell
  config.ts           every tuning constant, default, range, Preset and colour
  index.css           Tailwind theme tokens, breakpoints and slider styles
  simulation/
    useSimulation.ts  engine hook: lifecycle, fixed-step loop, canvas input, stats
    world.ts          Boundaries, Platforms, Demo Scene, Object factory, Rain grid
    effects.ts        Shockwave impulse and ring, collision-particle pool
    render.ts         draws the grid, Platforms, Objects, rings and particles
  ui/
    Header, Toolbar, ControlPanel, Footer, EmptyState, controls, useShortcuts
```

The physics engine is created once and reused for the app's whole lifetime: Reset rebuilds the scene, never the engine. Each frame runs fixed 1/60 s steps from an elapsed-time accumulator. A base step is split into more substeps at higher time scales, and speeds are clamped. Together these stop fast Objects from tunnelling through walls and Platforms.

## Vocabulary

The code and UI use the shared terms defined in [GLOSSARY.md](GLOSSARY.md): Object, Boundary, Platform, Demo Scene, World Settings, Object Settings, Sandbox Settings, Preset, Tool, Clear, Reset, Rain and Shockwave. Please use them in new code and copy too.

Notes for coding agents working in this repo are in [CLAUDE.md](CLAUDE.md) and [`docs/agents/`](docs/agents/).
