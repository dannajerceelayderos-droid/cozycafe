# 🌿 Cozy Corner

Two little cozy browser games that share one home screen:

- **🐣 My Little Pet** — raise a desktop companion that *lives* in its own cozy
  room. Feed it, play with it, pet it, dress it up, decorate its room, and watch
  it wander, nap, hum, and chase bugs on its own. The room reacts to the real
  time of day and to ambient weather, and your pet keeps a little diary of its
  life.
- **☕ Cozy Café** — the original: a warm hand-painted café you tend one cup at a
  time.

Both are built with React + TypeScript + Vite and use **no image assets** — the
entire illustrated look (soft texture, muted pastels, warm light, gentle
animation, the pets, the room, the weather) is rendered with CSS and inline SVG,
so everything is fully self-contained. A small launcher (`src/Launcher.tsx`) lets
you pick a game; the café is code-split into its own chunk so it (and its Convex
backend requirement) only loads when chosen.

![style: hand-painted illustrated indie game](https://img.shields.io/badge/style-cozy%20illustrated-e7b4ad)

## 🐣 My Little Pet

Pick one of five friends, each with its own look **and** personality:

| Pet | Personality |
| --- | --- |
| 🐱 Cat | **Sleepy** — always looking for a nap |
| 🐹 Hamster | **Chaotic** — "borrows" things and knocks stuff over |
| 🐰 Bunny | **Shy** — hides when you first arrive, warms up with care |
| 🐶 Puppy | **Energetic** — wants to play constantly |
| 🐥 Chick | **Lazy** — does absolutely nothing 90% of the day |

**What it does**

- **Living needs** — happiness, fullness and energy drift over real time (with a
  forgiving offline cap), and recover as you care for your pet.
- **Feed / Play / Pet / Sleep** — a quick tap game earns coins & happiness;
  petting rains little hearts; napping restores energy.
- **Alive when idle** — the pet walks, naps, hums, cleans, chases a bug, and
  looks out the window, weighted by its personality.
- **Real time & weather** — morning/afternoon/evening/night change the light and
  the pet's mood; ambient weather (sun, clouds, rain, storm, snow, starry night)
  shows through the window and changes behaviour — it sits by the window in the
  rain and hides under the bed in a storm.
- **Shop, Dress, Decorate** — buy food, toys, outfits and furniture with coins;
  dress the pet up; repaint the walls/floor and place decorations that appear in
  the room. More items unlock as your pet levels up.
- **Pet Memories** — an auto-written diary ("Peanut knocked something over.
  Nobody saw. 🙈") that fills up as you play.
- **Come back to little moments** — a "You're back!!" greeting after time away,
  and the occasional surprise package.
- Synthesized cozy audio (WebAudio, no files), a reduced-motion setting, and
  autosave to the browser (localStorage). Logic lives in `src/pet/store.ts` and
  is unit-tested (`src/pet/store.test.ts`).

## ☕ Cozy Café

A warm, hand-painted little café you tend one cup at a time.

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
├── Launcher.tsx   home screen that picks a game (café is lazy-loaded)
├── pet/           🐣 My Little Pet — a self-contained game
│   ├── store.ts       Zustand + localStorage: needs, decay, economy, diary
│   ├── data.ts        species/personalities, shop, themes, diary lines
│   ├── audio.ts       synthesized WebAudio blips (no files)
│   ├── PetApp.tsx     HUD, action bar, tick loop, gifts, welcome-back
│   ├── components/     PetSprite, Room, WindowView, Panels, PlayGame, …
│   └── pet.css        cozy design system for the pet game
├── components/   ☕ Café UI + illustrated scene (CafeScene, PrepGame, …)
├── data/         café recipes, customers, upgrades, decor, achievements
├── state/        café gameStore.ts (Zustand + localStorage persistence)
├── game/         café domain types
├── hooks/        useGameLoop (requestAnimationFrame day simulation)
├── utils/        café audio.ts (synthesized sound/music)
├── index.css     café design system (palette, tokens, painterly grain)
└── game.css      café & scene styles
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
