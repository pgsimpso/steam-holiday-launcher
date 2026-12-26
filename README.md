# Steamed Cocoa (Steam Holiday Launcher)

**A holiday parody, not affiliated with Steam or Valve. Nothing here touches a real Steam account.** The notice shown on every page is `parodyRibbon` in `src/data/siteConfig.ts`.

A pure-static **Steam Desktop Client** web replica built as a Christmas gift launcher for custom-coded web games—featuring an extra-festive **Steam Winter Sale** storefront, per-game **Store Pages**, an authentic **Steam Library** with simulated installation and local playtime tracking, and a **repeatable, zero-AI-art onboarding & trailer pipeline**.

## Quick Start

```bash
npm install
npm run dev
```

Personalize the recipient's display name via URL query string:
```text
http://localhost:5173/?for=Alex
```

## Editing Global Branding & Holiday Greeting

Customize the studio name, Winter Sale banner headline, bundle copy, and personal holiday note in:
- `src/data/siteConfig.ts`

### Link preview (Discord)

The preview text and URLs are the `og:` and `twitter:` tags in `index.html`. If you change the greeting, the games, or the address the site is hosted at, update those tags. Regenerate the preview image (`public/share-card.jpg`) with:

```bash
npm run compose-share-image
```

## Adding or Swapping a Game (Repeatable Workflow)

Games are **100% data-driven**—any `src/data/games/<slug>.json` is automatically discovered and added to the Winter Sale, Holiday Bundle, Store, and Library.

You can either invoke the workspace skill `.agents/skills/add-steam-game/SKILL.md` in Antigravity (just point Antigravity at your game's source code directory and hosted URL!), or run each stage directly:

```bash
# 1. Capture live 16:9 screenshots + raw gameplay video from the hosted/local URL
node scripts/capture-game.mjs --slug my-game --url "https://..." --scenario staging/my-game/scenario.json

# 2. Programmatically render all 7 official Steamworks image formats (no text-to-image AI art)
node scripts/compose-assets.mjs --design staging/my-game/design.json

# 3. Delegate 20–40s indie trailer storyboard & production to Claude Code or Codex CLI
node scripts/produce-trailer.mjs --slug my-game --source "C:\path\to\game" --url "https://..." --agent claude
# Or with Codex CLI / custom model:
node scripts/produce-trailer.mjs --slug my-game --source "C:\path\to\game" --url "https://..." --agent codex --model gpt-6.3-astra

# 4. Validate all Steam asset dimensions, MP4 codecs, and manifest fields
node scripts/validate-game.mjs --all

# 5. Build static site (deployable to Vercel, Netlify, Cloudflare Pages, or GitHub Pages)
npm run build
```

## Removing the Sample Game

Once you've onboarded your real games, remove the built-in `Frostbite Dash` sample by deleting:
- `src/data/games/frostbite-dash.json`
- `public/games/frostbite-dash/`
- `public/demo-games/frostbite-dash/`
- `staging/frostbite-dash/`
