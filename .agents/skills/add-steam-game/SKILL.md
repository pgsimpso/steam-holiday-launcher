---
name: add-steam-game
description: Repeatable end-to-end workflow to onboard a custom-coded web game into the Steam Holiday Launcher using its real source code, real assets, live Playwright gameplay captures, programmatic Steam templates (zero AI text-to-image art), and CLI-delegated indie trailer production via Claude Code or Codex CLI.
---

# Add or Update a Game in Steam Holiday Launcher

Use this workflow whenever the user gives you a game's **source code path** and/or **hosted web URL** to add, refresh, or replace a title in the Steam Holiday Launcher.

## Hard Rules
- **ZERO text-to-image AI art.** Never call an image-generation model for box art, hero banners, or screenshots. Every visual asset must be built from real live gameplay captures, real assets extracted from the game's source code, and crisp programmatic HTML/CSS/SVG composition.
- **Inspect the actual source code.** Do not rely solely on brief user notes—read the game's code, controls, enemies, mechanics, levels, audio, shaders, fonts, and color palette so the Store copy, tags, controls table, patch notes, and funny friend reviews accurately capture what the game really offers.
- **Keep everything data-driven.** Only write files under `staging/<slug>/`, `public/games/<slug>/`, and `src/data/games/<slug>.json`. Do not hardcode games inside React components (`src/data/gamesLoader.ts` auto-discovers every JSON manifest).

---

## Stage 1: Inspect Source Code & Real Assets
1. Choose a URL-safe kebab-case `slug` (e.g., `orbital-drift`) and a unique numeric `appId` (e.g., `202602`).
2. Read the game's source directory (if provided):
   - Identify exact title, core gameplay loop, win/loss states, scoring, power-ups, secrets, and keyboard/mouse controls.
   - Extract its real color palette (`accent`, `secondary`, `bgDark`) and art style (`arcade` | `retro` | `editorial` | `tactical` | `cozy`).
   - Locate any existing real game icon/favicon/logo/sprite PNG or SVG that can anchor `icon.png` or `logo.png`.
   - Note how to navigate from the game's start screen into active gameplay (selectors, keys, clicks) so Playwright captures genuine action shots rather than just a static menu!

## Stage 2: Live Gameplay Capture (`scripts/capture-game.mjs`)
1. Create a tailored capture scenario at `staging/<slug>/scenario.json` based on what you learned in Stage 1 so Playwright plays the game for ~10–20 seconds and captures 4–6 varied, exciting `1280×720` screenshots (title + active gameplay + peak action/combo) plus `staging/<slug>/raw-gameplay.webm`.
   Example `staging/<slug>/scenario.json`:
   ```json
   {
     "steps": [
       { "action": "wait", "ms": 1000 },
       { "action": "screenshot", "filename": "01.png" },
       { "action": "click", "selector": "button" },
       { "action": "wait", "ms": 800 },
       { "action": "holdKey", "key": "ArrowRight", "ms": 700 },
       { "action": "press", "key": "Space" },
       { "action": "screenshot", "filename": "02.png" },
       { "action": "holdKey", "key": "ArrowLeft", "ms": 900 },
       { "action": "screenshot", "filename": "03.png" },
       { "action": "holdKey", "key": "Space", "ms": 600 },
       { "action": "screenshot", "filename": "04.png" }
     ]
   }
   ```
2. Run live capture:
   ```bash
   node scripts/capture-game.mjs --slug <slug> --url "<hosted-or-local-url>" --scenario staging/<slug>/scenario.json
   ```
3. Inspect the generated screenshots in `public/games/<slug>/screenshots/` with `read_file` to verify they are crisp, unclipped, and show exciting gameplay (not blank loading screens). Re-tune `scenario.json` if needed.

## Stage 3: Compose Official Steam Visual Assets (`scripts/compose-assets.mjs`)
1. Write `staging/<slug>/design.json` picking the strongest gameplay screenshots, palette from the game's real CSS/art, and optional real game sprite/icon:
   ```json
   {
     "slug": "<slug>",
     "title": "Game Title",
     "subtitle": "OPTIONAL SHORT SUBTITLE",
     "accent": "#66c0f4",
     "secondary": "#2a5d9e",
     "bgDark": "#0a1220",
     "theme": "arcade",
     "heroImage": "public/games/<slug>/screenshots/02.png",
     "coverImage": "public/games/<slug>/screenshots/03.png",
     "secondaryImage": "public/games/<slug>/screenshots/04.png",
     "iconImage": ""
   }
   ```
2. Run the programmatic compositor:
   ```bash
   node scripts/compose-assets.mjs --design staging/<slug>/design.json
   ```
3. Visually verify the generated assets (`hero.png`, `logo.png`, `library-capsule.png`, `header.png`, `main-capsule.png`, `small-capsule.png`, `icon.png`) with `read_file`. Remember: `hero.png` must have **zero text** because `logo.png` floats dynamically on top of it in the Steam Library!

## Stage 4: Produce the Store Page Trailer (`scripts/produce-trailer.mjs`)
Delegate trailer storyboarding and video production using the **recommended two-stage Hybrid pipeline** (Codex directs clear, readable pacing & concept -> Claude Code shoots, grades, scores, and renders 1080p 60fps MP4), or invoke either CLI standalone:

```bash
# Recommended Hybrid pipeline: Codex (gpt-6.3-astra) storyboards -> Claude Code (claude-opus-5-6) produces
node scripts/produce-trailer.mjs --slug <slug> --source "<game-source-dir>" --url "<game-url>" --agent hybrid --duration 36

# Or run standalone with Claude Code or Codex CLI:
node scripts/produce-trailer.mjs --slug <slug> --source "<game-source-dir>" --url "<game-url>" --agent claude --model claude-opus-5-6
node scripts/produce-trailer.mjs --slug <slug> --source "<game-source-dir>" --url "<game-url>" --agent codex --model gpt-6.3-astra
```
- Hybrid mode writes `master-storyboard.md` in Stage 1 (Codex) and executes it faithfully in Stage 2 (Claude Code), keeping cuts readable (2.5–4.5s per beat) while preserving Claude's visual/audio polish.
- Pass `--storyboard-only` / `--produce-from-storyboard <path>` if you want to review or tweak Codex's storyboard before Claude renders.
- Note: On Windows inside the Antigravity sandbox, external agent CLIs that need API network access must be run with `BypassSandbox: true`.

## Stage 5: Author the Steam Manifest & Validate
1. Write `src/data/games/<slug>.json` following `GameManifest` in `src/types/steam.ts`:
   - Ground **About This Game**, **Controls**, **Tags**, **What's New Patch Notes**, and **Funny Friend Reviews** in real mechanics/details discovered from the game's source code.
   - Set `originalPrice` to a playful full-price value (e.g. `19.99` or `29.99`) and `discountPercent: 100` so the Winter Sale badge reads `-100% FREE`.
   - Include playful, thematic **System Requirements** (Minimum & Recommended).
   - Set `playUrl` to the real hosted URL (and `embedAllowed: false` only if the host sets `X-Frame-Options: DENY`).
   - Set `needsComputer: true` if the game's input code has no touch movement, so phone visitors see a "Best on a computer" notice. Only claim touch support you found in that code.
2. Validate all assets and build:
   ```bash
   node scripts/validate-game.mjs --slug <slug>
   npm run build
   ```
