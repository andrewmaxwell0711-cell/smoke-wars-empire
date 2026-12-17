# Assets — Graphics and Animation Requirements

Owner: ChatGPT (creative direction). Claude maintains the **Technical specification** section.

## Creative direction (ChatGPT to refine)
- Original cinematic realism, premium black-and-gold UI, dusk/night city, dramatic rim lighting, warm sodium-lamp ambers against deep blacks.
- Characters: realistic, adult, original (no likeness of real people, no real brands or logos).
- No emoji as graphics. No cannabis, narcotics or weapons imagery. Do not depict minors. Avoid glamorising smoking (Play policy): products may appear in a business context (shelves, crates, signage), not consumption close-ups.

## Technical specification (Claude)

**Drop location:** commit originals (PNG/JPG/PSD) to `assets-src/`, and final files to `app/src/main/assets/img/<key>.webp`. The build (`npm run build`) lists every WebP in a manifest; any key present automatically replaces the built-in vector artwork. No code changes are needed to integrate art.

**Format:** WebP, quality 80–85, sRGB, no alpha unless stated. Keep each file under the size budget below. Total `img/` budget for V4: **6 MB**.

| Key pattern | Count | Size (px) | Aspect | Budget | Notes |
|---|---|---|---|---|---|
| `bg-intro` | 1 | 1920×1080 | 16:9 | 350 KB | Intro/title backdrop; keep the centre 60% calm for the logo |
| `bg-map` | 1 | 2000×1280 | 25:16 | 450 KB | (V4) painted city base map; plots at coordinates in `web/src/art/scenes.js` `MAP_PLOTS` (1000×640 space ×2) |
| `portrait-nicotina`, `portrait-cloud`, `portrait-independent` | 3 | 900×1200 | 3:4 | 180 KB each | Bust, subject centred, lower 25% darkens to black for text |
| `building-<id>` or `building-<id>-l<level>` | up to 120 | 960×720 | 4:3 | 90 KB each | Level-specific art optional: provide at least `-l1`, `-l4`, `-l7`, `-l10`; resolver uses the highest level ≤ current |
| `vehicle-<id>` | 7 | 1040×520 | 2:1 | 80 KB each | Side or 3/4 view on dark showroom floor |
| `event-<art>` | 13 | 1280×720 | 16:9 | 120 KB each | Lower third should be darker (title overlay) |

Property ids: `corner, convenience, bakery, warehouse, distribution, factory, nightclub, complex, hq, estate, hotel, tower`.
Vehicle ids: `oldvan, van, cargovan, lighttruck, heavytruck, semi, fleet`.
Event art keys: `skyline, surge, retail, costs, billboard, tax, inspection, port, festival, pricewar, press, storm`.

**Store listing (V9):** 512×512 PNG icon (32-bit, ≤1 MB), 1024×500 feature graphic, ≥4 phone screenshots (1080×1920 or 1920×1080).

**Animation:** UI animation is code-driven (CSS/SVG/canvas). For character idle loops, prefer layered stills (separate background, character, smoke layers as WebP with alpha) over video so they can be parallaxed cheaply.
