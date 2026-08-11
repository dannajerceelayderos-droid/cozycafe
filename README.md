# ☕ Cozy Café

A warm, hand-painted little café you tend one cup at a time — a polished, cozy
browser game built with React + TypeScript + Vite. No image assets: the entire
illustrated look (soft gouache texture, muted pastels, warm sunlight, organic
shapes, gentle animation) is rendered with CSS and inline SVG, so the game is
fully self-contained.

![style: hand-painted illustrated indie game](https://img.shields.io/badge/style-cozy%20illustrated-e7b4ad)

## Play

```bash
npm install
npm run dev      # http://localhost:5173
```

Build a static bundle with `npm run build` (output in `dist/`), preview with
`npm run preview`. Your progress saves automatically to the browser.

## The loop

**A guest wanders in → sits down → orders → you make the drink → serve → earn
coins & tips → they leave happy.** Tap a seated guest to open the little
drink-making minigame; how well you time each step (brewing, steaming milk,
whisking matcha, plating) sets the ★ quality, which drives your payment, tip,
and café rating.

## What's in it

- **Illustrated café scene** — sunlit window, drifting dust motes, espresso
  machine, pastry case, hanging lamps, a wandering café cat, and guests with
  speech bubbles & patience.
- **Drink-making minigame** — timing, hold-to-steam, and whisk mechanics; a cup
  that fills as you go; equipment upgrades widen the "perfect" window.
- **Recipes** — a cozy recipe notebook that unlocks drinks & bakes as you grow.
- **Shop** — equipment upgrades, pantry restock, adopt the café cat.
- **Pantry** — ingredient stock with low-supply warnings.
- **Decorate** — wall/floor themes and placeable decorations that appear in the
  scene.
- **Progress** — star rating, a five-stage café journey, and achievements.
- **Day system** — a full day cycle with weather/events (sunny, rainy, cozy
  evening, flower festival) and an end-of-day summary.
- **Polish** — synthesized cozy audio & music (WebAudio, no files), subtle
  animation, reduced-motion & mute settings, autosave, and a responsive layout
  that works from desktop down to mobile.

## Structure

```
src/
├── components/   UI + illustrated scene (CafeScene, PrepGame, Panels, …)
├── data/         recipes, customers, upgrades, decor, achievements
├── state/        gameStore.ts (Zustand + localStorage persistence)
├── game/         domain types
├── hooks/        useGameLoop (requestAnimationFrame day simulation)
├── utils/        audio.ts (synthesized sound/music)
├── index.css     design system (palette, tokens, painterly grain)
└── game.css      game & scene styles
```

Game logic lives in the store and data modules, separate from the presentational
components.

## Design direction

Soft painterly cozy-café illustration — cream, caramel, sage, dusty pink,
warm sunlight — cute but sophisticated, never a dashboard or a pixel-art farm.
The UI is meant to feel like it belongs inside the illustrated world.

## Cloud saves (Convex)

Progress always saves to the browser via localStorage. With Convex configured, the main menu asks
first-time visitors to either sign in (email + password — their café follows them across devices,
newest save wins) or play as a guest (this browser only). The guest choice is remembered per
device, and guests can sign in later from "☁️ Cloud Save" — their local café is adopted by the
account on first sign-in.

### Local development

```bash
npx convex dev        # starts/creates the local backend, writes VITE_CONVEX_URL to .env.local
npm run dev           # in another terminal
```

Convex is required: without `VITE_CONVEX_URL` baked into the build, the game throws a clear error
at startup instead of silently running local-only. (For the single-file build, run `npx convex dev`
first so `.env.local` carries the URL.)

### Deploying

1. Create a Convex account and link the project: `npx convex login && npx convex dev` (choose
   "create a new project"), then `npx @convex-dev/auth` to set the auth keys on the prod deployment.
2. In Vercel, add a `CONVEX_DEPLOY_KEY` environment variable (Convex dashboard → Settings →
   Deploy keys → production).
3. Deploy. `vercel.json` runs `npx convex deploy --cmd 'npm run build'`, which pushes the backend
   and injects the production `VITE_CONVEX_URL` into the frontend build.

Note: until `CONVEX_DEPLOY_KEY` is set, Vercel builds will fail — set it before the next deploy.
