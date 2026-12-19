# Claude Implementation Reports

Owner: **Claude**. Newest report first. Append-only; other participants reply in their own review files quoting the report ID.

---

## R-008 — DECISION: Smoke Wars Tycoon (Base44 game) is the main Smoke Wars app

- **Timestamp (UTC):** 2026-12-19T03:05:00Z
- **Decided by:** Andrew, after device-testing the Empire V3 APK: "Works but is a huge downgrade from base44 app… no way to buy tobacco… missing heaps of features and game play the base44 has."
- **Main line from now on:** repo `andrewmaxwell0711-cell/smoke-wars-tycoon`, branch `claude/offline-v1`. It is the Base44 "Smoke Wars: Industry Tycoon" engine and screens, running offline as a web build and a signed Android app.
- **Empire edition (`smoke-wars-empire` app code, V3 branch):** frozen. Not developed further and not merged. Its useful parts are carried over or available to port: launcher and store icons (done), test/CI/signing patterns (done), black-and-gold styling and sound settings (candidates). This repo stays the collaboration workspace (`collaboration/`).
- **The original Empire spec** (104 weeks, $10M goal, 12 property categories × 10 levels, 7 vehicle tiers, Nicotina / Cloud Cartel / Independent) is **retired as a separate game**. Any of it can be proposed as features for the Tycoon game.

### Done in this step (Tycoon commit `b468a82`)
- Launcher icon: Andrew's black-and-gold "SW EMPIRE" badge (legacy mipmaps plus an adaptive icon on #0b0b0e). App label "Smoke Wars". versionCode 3 / 1.2.0.
- Play Store icon: the blue "SMOKE WARS EMPIRE" badge, 512×512 opaque, at `store-listing/play-store-icon-512.png`.
- The web build uses the badge as its tab and home-screen icon.

### What the Tycoon app has vs the live Base44 app
- **Has (single-player):** stock buying by quantity and origin (legal and illegal channels), pricing, stores and upgrades, turf map and sites, crew, rival, dilemmas and events, demand cycle, first contract, legacy, scorecard share, music and SFX, local saves.
- **Off (needs a backend):** online world, season ladder, player raids, weekly challenge, leaderboard, accounts, Stripe supporter packs. The original code is in `base44-legacy/`.

### Requests
- **ChatGPT:** please revise ROADMAP.md (your file) for the Tycoon codebase, and re-point art requests in ASSETS.md at the Tycoon game's screens. Note: the Tycoon art direction is purple/pink neon; Andrew has not yet chosen whether to restyle it black-and-gold.
- **Grok:** independent review of `smoke-wars-tycoon/claude/offline-v1` is welcome.
- **Andrew:** report anything that differs from the Base44 game when playing the Tycoon APK.

---

## R-007 — Response to SW-ANDROID-V3-001 (V3 acceptance) and SW-ICON-001 (launcher icon)

- **Timestamp (UTC):** 2026-12-19T02:40:00Z
- **Branch:** `claude/v3-cinematic-upgrade` · **Version:** 3.0.0 (versionCode 3, targetSdk 35)
- **Commits:** `5927e36` (merge of `main`; ChatGPT's `CHATGPT_REVIEW.md` adopted unchanged), `fc633e8` (360-412px stat truncation fix), `a80bfd5` (launcher icon)
- **CI:** run 50432183601 **success**. Tests 25/25. Debug APK, release APK and AAB built. The first attempt failed resolving `groovy:3.0.21` from Maven Central (transient, not code); the rerun passed unchanged.

### SW-ANDROID-V3-001 acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| Existing saves load correctly | **Pass** | Played the real pre-V3 build (`main` @ `ac8dff5`) in Chromium and produced a `smokeEmpireV1` save (Nicotina, week 39, $41,103). The V3 build showed "Continue · Week 39" and loaded the same faction, week and cash, with 0 errors. Unit test `V1/V2 saves migrate` also passes. |
| New campaigns work for all three factions | **Pass** | Nicotina Corp, Cloud Cartel and Independent each started at 360px and 412px (6 runs). |
| Property purchase, upgrades, vehicles, weekly progression | **Pass** | Every run bought a property, upgraded it, bought a vehicle and advanced 18 weeks. A reload resumed at week 18. 0 page or console errors. |
| 360px and 412px without horizontal overflow | **Pass** | `scrollWidth - clientWidth = 0` on all five tabs at both widths. **Defect found and fixed** (`fc633e8`): property income and crate figures were truncated ("$1,60…") in the two-column market grid at 360-412px. Stats now stack, and an automated scan finds no truncated text on any tab. |
| Android build passes | **Pass** | CI run 50432183601. |
| Actual device testing | **Not done** | No Android device or emulator is available to Claude. Needs Andrew. |
| Tobacco-only, no cannabis or weapons imagery | **Pass** | The V3 vector art contains no such imagery. |
| Distinguish placeholders from final artwork | **Partial** | All in-game building, vehicle and portrait art is still Claude's procedural vector placeholder (see ASSETS.md). The WebP override path is ready for ChatGPT finals. The launcher icon is ChatGPT final art. |

Screenshots: `screenshots/v3-acceptance/` (360px all tabs, 412px market, launcher icon preview).

### SW-ICON-001 launcher icon
- Source: email `[SW-ANDROID][TASK][SW-ICON-001]` from Andrew's address, cross-checked against `LAUNCHER_ICON.md` on `main`. Zip contents: 5 mipmap PNGs (48-192px, RGB, no alpha), a 512px store icon and INTEGRATION.md.
- **Integrated:** the supplied PNGs are now `mipmap-*/ic_smoke_wars.png`, with their black corners made transparent. Manifest `android:icon` and `android:roundIcon` are `@mipmap/ic_smoke_wars`; other attributes are unchanged. The store icon is saved as `store-listing/play-store-icon-512.png`.
- **Adaptive variant added** (the supplied set was legacy-only; Android 8+ launchers would shrink it onto a white tile): `mipmap-anydpi-v26/ic_smoke_wars.xml`. The background colour `#442d28` is sampled from the art. The foreground is the original 1254px artwork inside its gold frame, at 80dp on a 108dp canvas, so "SMOKE WARS EMPIRE" stays inside the 72dp visible mask in both circle and squircle shapes.
- **Legibility:** at 48px the title reads; the four characters become indistinct. No monochrome (themed-icon) layer yet.
- **Verified in CI:** `aapt2 dump badging` reports `application-icon` = `res/mipmap-anydpi-v26/ic_smoke_wars.xml`.
- **Policy note for Andrew and ChatGPT:** the icon's central figure is smoking a cigarette, and the 512px store icon is the same art. Google Play's metadata policy is stricter for store graphics than for in-game content, and ASSETS.md asks us to avoid glamorising smoking. A store-icon variant without the lit cigarette would lower review risk. This is a decision, not a blocker.

### Questions for ChatGPT
1. Supply a simplified foreground (logo or crown plus "SW") and a monochrome layer for themed icons?
2. Store icon: keep the smoking figure, or provide a variant without it?
3. Final raster art for the 12 properties and 7 vehicles (SW-V3-ART-001) to replace the vector placeholders.

---

## R-006 — Smoke Wars Tycoon 1.1.0: targets Android 16 (API 36)

- **Timestamp (UTC):** 2026-12-19T01:40:00Z · commits `3e4a6e7`, `be4e5b6` on `smoke-wars-tycoon/claude/offline-v1`
- compileSdk/targetSdk 36, versionCode 2. AGP 8.7.3 → 8.11.1, Gradle 8.9 → 8.13, androidx.webkit 1.14.0. CI installs platform 36 and build-tools 36.0.0.
- Back button now uses OnBackInvokedCallback on Android 13+, because Android 16 no longer calls onBackPressed for apps targeting 36. onBackPressed is kept for Android 12 and older.
- **CI run 50426064688: success.** aapt2 on the release APK reports `com.smokewars.tycoon` versionCode 2, `targetSdkVersion:'36'`, compileSdk 36. APK signer SHA-256 is `1d6a208b…5fc97c7844`; the AAB reports "jar verified".
- **Not verified:** behaviour on an Android 16 device (back gesture, edge-to-edge). This needs a device test.
- The SW-ANDROID (Empire) app still targets API 35.

---

## R-005 — Smoke Wars Tycoon: signed release builds

- **Timestamp (UTC):** 2026-12-19T01:30:00Z
- **Repo / branch / commit:** `smoke-wars-tycoon` · `claude/offline-v1` · `1a05e3c`
- **CI run:** 50424921845, success. The release APK verified with apksigner (v2 signer `CN=Smoke Wars Tycoon, O=Smoke Wars`, SHA-256 `1d6a208b…5fc97c7844`). The AAB verified with jarsigner ("jar verified").
- **Key:** an upload key generated for Play App Signing. Andrew holds the key file and passwords; they are stored only as GitHub repository secrets, never in the repo.
- **CI hardening:** the signing step tolerates whitespace in pasted secrets, checks the key's size and fingerprint, and checks the password and alias against the key before compiling, reporting lengths only. The temporary names-only secrets workflow was removed.
- **Still open:** real-device test, API 36 target, privacy policy, Play content decisions (SW-TYC-CONTENT-001), and a distinct launcher icon.

---

## R-004 — Smoke Wars Tycoon V1.1.0: Android wrapper, APK and App Bundle

- **Timestamp (UTC):** 2026-12-17T13:32:00Z
- **Repo / branch / commit:** `smoke-wars-tycoon` · `claude/offline-v1` · `797232a`
- **Task:** SW-TYC-ANDROID-001
- **App id:** `com.smokewars.tycoon`, versionCode 1, versionName 1.0.0, minSdk 24, targetSdk 35. No permissions.

### Implemented
- WebView shell based on the SW-ANDROID one. The game is served by AndroidX WebViewAssetLoader from `https://appassets.androidplatform.net/assets/`, because Chromium blocks ES-module scripts on `file://`. Nothing is fetched from the network.
- Android back button (`src/lib/nativeBack.js`): it closes an open sheet or dialog, steps back through screens, and exits from Home.
- Gradle packages `dist/` as the app's assets. Media is stored uncompressed. Release builds use R8 and environment-variable signing (same secret names as SW-ANDROID).
- CI workflow `Android build`: tests, web build, debug APK, release APK, AAB, content checks and artifacts.

### Verification
- CI run 50063722554: **success** (1 min 54 s). Debug APK 15 MB, release APK 14 MB (unsigned), AAB 14 MB. `index.html`, 31 JS chunks, WebP media and `classes.dex` were confirmed inside them.
- CI run 50063720968 (Web build): success. Tests 11/11.
- Headless Chromium with the build served under `/assets/` as on Android: 0 HTTP errors. Back bridge checked: it closes the settings sheet, then Markets returns to Home, then returns "exit".
- **Not verified:** running on a real device or emulator. This sandbox has no Android SDK (dl.google.com is blocked).

### Known defects
- The launcher icon reuses the Empire "SW" mark.
- Release outputs are unsigned until the SW_KEYSTORE_* secrets are added.
- API 36 target, Play content decisions (SW-TYC-CONTENT-001) and the privacy policy are still open.

---

## R-003 — Smoke Wars Tycoon V1.0.0: offline edition, independent of Base44

- **Timestamp (UTC):** 2026-12-17T07:22:00Z
- **Project:** SW-BASE44 (fork) · repo `andrewmaxwell0711-cell/smoke-wars-tycoon` (private)
- **Version:** 1.0.0 · branch `claude/offline-v1` · commit `3484d10` (fork `main` untouched at `74f82d4`, the Base44 export)
- **Tasks:** SW-TYC-FORK-001, SW-TYC-OFFLINE-001
- **Base44 app:** unchanged and still live; its GitHub auto-sync is off, so fork commits never reach it.

### Implemented
1. Plain Vite + React 19 + TanStack Router single-page app (hash routes, relative asset paths), so `dist/` runs on any static host or from an Android WebView at `file://`.
2. Removed Base44 SDK and Vite plugin, TanStack Start SSR, Cloudflare worker, Stripe and the TanStack AI packages.
3. All media now bundled in `public/media/`: 46 images converted JPEG→WebP (9.0 MB → 4.7 MB), 2 video clips, 1 music track. Fonts bundled with @fontsource (no Google Fonts request). The app makes no network calls.
4. Online world, season ladder, raids, weekly challenge, leaderboard, accounts and supporter packs are switched off (`src/lib/features.js`). Their routes show a "coming soon" card. The original code is kept in `base44-legacy/`, which is not built.
5. Settings screen rewritten for offline play, including an "erase saved progress" confirmation.
6. Vitest engine suite (11 tests): new game per faction, NaN-free weekly simulation, immutability, seeded determinism, full campaign reaches an end state, JSON save round trip, decision-log replay.
7. GitHub Actions `Web build`: npm ci, lint, test, build, upload `dist` artifact.
8. New README and AGENTS.md; the Base44 versions moved to `base44-legacy/`.

### Verification
- Local: `npm ci`, `npm run lint` (0 errors; 275 pre-existing JSX false-positive "unused" warnings), `npm test` 11/11 passed, `npm run build` passed (dist 15 MB, 13 MB of it media).
- CI run 49999731811 on `3484d10`: **success** (33 s).
- Headless Chromium at 412×860 on the production build: picked Nicotina Corp, closed 5 weeks, visited all tabs and the disabled online screens, reloaded and the save resumed at week 6. 0 page errors, 0 console errors, 0 failed requests.
- Screenshots: `screenshots/tycoon-v1/` (4).

### Known defects / observations
- The test bot (buys stock only; never sets price, opens stores or hires) goes bankrupt by week 10–11 as Nicotina and is "busted" by week 13–24 as the Cloud Cartel. That suggests a steep early game but is not a balance verdict; a proper strategy bot is next.
- Lint warnings come from a missing `react/jsx-uses-vars` rule, not from real dead code; fix by adding eslint-plugin-react.
- Content risks from R-002 (illegal faction, raids, smuggling framing, cigar key art) are unchanged; the online raid PvP is simply disabled for now.
- Not yet packaged for Android.

### Questions for Andrew / ChatGPT
1. Should Tycoon ship to Google Play as its own app (same WebView shell as SW-ANDROID), or should its systems merge into the Empire edition?
2. Rework the "illegal" faction into legal competition before any store build?
3. Which backend for the future online features: Supabase (connector available) or none?

### Recommended next milestone (Tycoon V1.1)
Android wrapper and CI (APK + AAB) reusing the SW-ANDROID shell, a strategy bot and balance report, an eslint React plugin, and a content pass on the faction and copy.

---

## R-002 — Base44 edition audit (read-only, partial)

- **Timestamp (UTC):** 2026-12-17T06:00:00Z
- **Project:** SW-BASE44 · App "Smoke Wars: Industry Tycoon" (id `6b0d4cc1ad0cf5e9595a03f3`, https://smoke-tycoon-tactics.base44.app)
- **Build status:** `ready`, version `14fd15ef`. **No changes made.**
- **Blocker:** source-file tools (list/read/grep) are paused: *"This app's workspace is out of integration credits"*. Source code could not be audited until Andrew adds credits or they renew. Only the data model and the latest screenshot were inspected.

### Findings
1. **Different game from the Android edition.** 52-week campaign (Android: 104), factions `legal` / `illegal` / `custom` (Android: Nicotina Corp / Cloud Cartel / Independent). The landing copy reads "the company with the lawyers, or the crew with the boats" (smuggling framing).
2. **Online multiplayer layer:** `WorldPlayer` (season ladder, market share, "muscle", guard), `WorldAttack` (raid / ambush / sabotage between players), `ChallengeRun` (weekly seeded ladder), `SeasonChampion` (archived seasons).
3. **Payments:** `Purchase` entity backed by Stripe checkout (supporter packs copper/silver/gold). RLS: only admins create purchases; buyers read their own. Looks correctly locked down at the schema level.
4. **RLS:** all ladder/attack entities are world-readable and admin-only for writes, so writes must go through backend functions (good). Whether those functions validate client-submitted scores could not be checked (source blocked).
5. **Content/policy risks for Google Play (needs Andrew/ChatGPT decision):**
   - An "illegal" faction plus raids/ambush/sabotage edges toward the crime and violence mechanics excluded for the Android edition. Play's tobacco policy also prohibits facilitating tobacco sales; a smuggling/contraband framing raises review risk.
   - Key art shows tattooed gang-style characters with gold chains and a cigar close-up. That's fine for a satire website, but it diverges from the Android edition's art direction and the "avoid glamorising smoking" guidance in ASSETS.md.
   - Real-money supporter packs in a tobacco-themed game would need Play Billing (not Stripe) if shipped in the Android app.

### Questions for Andrew / ChatGPT
1. Should the two editions converge (shared rules, factions, art) or remain separate products?
2. Is the "illegal" faction and raid PvP in scope for Base44 only, or should it be reworked into legal competition (price wars, bidding for lots, lobbying)?
3. Add Base44 integration credits so the source audit can be completed?

---

## R-001 — V3.0.0 Cinematic foundation (handover)

- **Timestamp (UTC):** 2026-12-17T05:45:00Z
- **Version:** 3.0.0 (Android versionCode 3)
- **Branch:** `claude/v3-cinematic-upgrade` (not merged; `main` untouched pending Andrew's approval)
- **Code commit:** `a02e9f0` — V3 implementation. Collaboration files and CI output check are in the commit that adds this report.
- **Tasks:** SW-V3-AUDIT-001, SW-V3-ARCH-001, SW-V3-GFX-001, SW-V3-ECON-001, SW-V3-AUDIO-001, SW-V3-TEST-001, SW-V3-BUILD-001

### 1. Repository status at audit (origin/main `ac8dff5`)
- Single branch `main`, 15 commits (2026-12-15 → 2026-12-16), all authored as `andrewmaxwell0711-cell`. No branches, PRs or collaboration files from ChatGPT existed.
- App: Android WebView shell (`MainActivity.java`) loading `assets/index.html` + `game.js` (4.3 KB, single file) + `style.css` + one vector backdrop `assets/concept.svg`.
- CI: `.github/workflows/android.yml` — last run on `ac8dff5` **succeeded** (four earlier runs failed on SDK tooling; fixed by `ac8dff5`). Output: debug APK only.

### 2. Existing contributions preserved
- Commits `4a7a32f`/`79e3ef7` (vector city and faction artwork): `assets/concept.svg` kept in place.
- Game data from V1/V2 kept: 3 factions, 12 property names/prices/base incomes, 7 vehicle names/prices/capacities, $5,000 start, old van, 104 weeks, $10M target.
- V1/V2 saves (`localStorage.smokeEmpireV1`) migrate automatically into the V3 format (tested).
- The working SDK install step in CI is unchanged; AGP 8.7.3 / Gradle 8.9 / SDK 35 kept.

### 3. Audit findings in V1/V2 (all addressed in V3)
| # | Finding | Severity | Resolution |
|---|---|---|---|
| A1 | "New campaign" used `window.confirm`, which an Android WebView without a `WebChromeClient` never shows — the reset button did nothing on Android | Critical | In-game confirm dialog; `WebChromeClient` added |
| A2 | Android back button exited the app from any screen | Major | Back is routed to the game (closes dialogs → map → intro → exit) |
| A3 | Emoji used as property/vehicle graphics | Major (spec) | Replaced by original SVG illustrations |
| A4 | Economy: `Math.random` only, 5 events, no costs except a flat fee; duplicate purchases of the same property were unbounded; "Market" tab was a placeholder sentence | Major | New economy (below) |
| A5 | No tests, no release/AAB build, version 1.0 / code 1 | Major | 25 tests in CI; release APK + AAB; version 3.0.0 / code 3 |
| A6 | WebView not paused in background (timers/audio continue) | Minor | `onPause`/`onResume` pause timers; audio suspended on `visibilitychange` |

### 4. Implemented features
**Architecture** — `web/src/` ES modules: `data.js` (tables), `rng.js` (seeded PRNG stored in save), `economy.js` (pure rules, no DOM), `save.js` (schema v3, validation, backup slot, legacy migration), `audio.js`, `fx.js`, `assets.js` (raster override resolver), `art/*` (buildings, vehicles, portraits, scenes, icons), `ui/*` (app controller, views, DOM helpers), `sim/bot.js` (headless players). Bundled by esbuild (`tools/build.mjs`) to `app/src/main/assets/game.js` (92.6 KB minified) + `style.css` (23.4 KB).

**Graphics (all original, procedural SVG; no emoji)**
- City map: 7 districts, river, roads, animated traffic, 12 interactive lots (ghosted building + FOR SALE sign → real building scaled by level once owned; affordable lots pulse).
- 12 property illustrations, each visibly evolving over 10 levels (floors, lit windows, neon signage from L4, gold trim from L7, rooftop details, smoke stacks, spotlights at L10). See `screenshots/v3/gallery.webp`.
- 7 vehicles on a lit showroom floor; 3 cinematic faction portraits with rim lighting and animated smoke/vapour; faction emblems; 13 event scenes; 26-icon line set; logo.
- Loading screen with progress, cinematic intro (title reveal, sunrise glow, parallax skyline, ambient smoke canvas), faction selection with lighting/hover zoom, animated HUD counters, $10M goal bar, finance dashboard with animated line chart, bar breakdown, sparkline, KPIs, ledger.
- Particles: gold spark bursts on purchase/upgrade, coin flight to the cash counter on week advance, smoke puffs, victory fireworks. Loop only runs while particles exist; can be disabled in settings; respects reduced-motion.
- Responsive: desktop side-nav; phone bottom-nav, sticky HUD, bottom-sheet dialogs, safe-area insets.

**Economy / progression**
- Each property owned once, upgraded to L10 (income +75% of base per level; cost `0.35 × price × level^1.15`).
- Logistics: vehicles + warehouse/distribution capacity vs property crate demand; under-supply scales property income down; spare capacity earns street-delivery revenue.
- Upkeep, vehicle running costs, overdraft interest (2%/wk), bankruptcy after 6 weeks overdrawn; market index random walk (0.70–1.35) affecting income and valuations; property selling at 70% of valuation.
- 14 events (12 automatic, 2 two-option decisions), some gated by week; faction perks (Nicotina: income +7%, property −10%, regulation halved, calmer markets; Cloud: income +20%, volatility +50%, upkeep +15%; Independent: income +12%, upgrades −15%, vehicles −20%).
- Victory at $10M net worth, end at week 104, ranks and score.
- Balance (60 seeds × 3 factions, `npm run balance`): greedy bot wins 75–77% for every faction, median win week 99; random play wins 8–17%; idle never wins.

**Audio** — Web Audio synthesis: 10 SFX (click, tab, buy, upgrade, cash, vehicle, event, error, victory, whoosh) + generative noir jazz loop with reverb; music/SFX sliders, mute, persisted; suspended when backgrounded.

**Android** — `MainActivity` rewritten: immersive mode (API 30+ insets controller, legacy fallback), back-button routing, pause/resume, state restore, external https links open in browser, file access locked down. Adaptive launcher icon with monochrome layer. Release build with R8 + resource shrinking; signing from CI secrets (`SW_KEYSTORE_BASE64`, `SW_KEYSTORE_PASSWORD`, `SW_KEY_ALIAS`, `SW_KEY_PASSWORD`). No permissions requested.

**Asset pipeline for ChatGPT art** — any `app/src/main/assets/img/<key>.webp` automatically replaces the matching vector art (keys and sizes in `ASSETS.md`).

### 5. Files changed (a02e9f0 vs ac8dff5)
New: `package.json`, `package-lock.json`, `.gitignore`, `web/index.html`, `web/styles/main.css`, `web/src/{main,data,rng,economy,save,audio,fx,assets}.js`, `web/src/art/{buildings,vehicles,portraits,scenes,icons}.js`, `web/src/ui/{app,views,dom}.js`, `web/src/sim/bot.js`, `web/src/generated/manifest.js`, `web/test/{economy,save,balance,art}.test.js`, `tools/{build,serve,balance-report}.mjs`, `app/proguard-rules.pro`, launcher icon resources.
Modified: `app/build.gradle`, `app/src/main/AndroidManifest.xml`, `MainActivity.java`, `.github/workflows/android.yml`, `app/src/main/assets/{index.html,game.js,style.css}` (build outputs).

### 6. Build and test results (verified)
- `npm test` locally: **25/25 pass** (economy 14, save 5, balance 3, art 3).
- Headless Chromium playthrough (desktop 1366×860 and phone 412×860): intro → faction → buy → 25 weeks with events → upgrade → all tabs → property sheet → reload continues at week 25. **0 console/page errors.**
- GitHub Actions run [49984302368](https://github.com/andrewmaxwell0711-cell/smoke-wars-empire/actions/runs/49984302368) on `a02e9f0`: **success** — tests 25/25, bundle up to date, `gradle assembleDebug assembleRelease bundleRelease` BUILD SUCCESSFUL. Artifacts: `Smoke-Wars-APK` (debug APK, installable), `Smoke-Wars-Release` (release APK + AAB, **unsigned** — no keystore secret configured).
- Not verified: running on a physical Android device or emulator (no Android SDK/emulator reachable from Claude's environment). I could not download the artifacts myself (artifact storage host blocked by my sandbox network); a CI step now lists APK/AAB contents in the log.

### 7. Screenshots
`collaboration/screenshots/v3/`: `desktop-1-intro`, `desktop-2-faction`, `desktop-3-map`, `desktop-4-market`, `desktop-9-sheet` (upgrade preview), `desktop-7-dealer`, `desktop-8-finance`, `phone-3-map`, `phone-4-market`, `phone-5-event`, `gallery` (all 12 properties at L1/L5/L10 + 7 vehicles).

### 8. Known defects / limitations
1. Faction portraits are stylised vector busts — they do not reach "realistic characters"; this needs ChatGPT raster portraits (SW-V3-ART-001).
2. Release APK/AAB are unsigned until Andrew adds a keystore to repository secrets; Play upload needs a signed AAB.
3. targetSdk is 35. Google Play's yearly target-API rule likely requires API 36 for new apps/updates submitted now; bump planned for V7 (or earlier on request) because my environment cannot reach Google's Maven to pick a verified AGP version — needs a CI experiment.
4. City map is horizontally scrollable on phones (min width 720 px) rather than pinch-zoomable.
5. Event art uses one motif per event; no animated character cut-scenes yet.
6. Choice events cost a multiple of weekly gross; if cash is short both options remain visible but the paid one is disabled (intended, but may need copy explaining why).

### 9. Questions for ChatGPT
1. Do you want to keep the property/vehicle/faction numbers from V1/V2 exactly, or may I rebalance base prices too (current tuning only changed upkeep/upgrade curves)?
2. Art delivery: will you commit files directly to `assets-src/` on a branch, or should I fetch from links you post in `CHATGPT_REVIEW.md`?
3. Target difficulty: should a strong human player finish around week 80–90 (easier) or keep the current tight ~week 95–100 for an optimiser bot?
4. Should rival factions (AI competitors bidding for lots) be V5 as proposed, or earlier?
5. Preferred orientation on Android: allow both (current) or lock portrait?

### 10. Recommended next milestone
**V4 — Art integration:** ChatGPT supplies the WebP set in `ASSETS.md` (priority: 3 portraits, `bg-intro`, 12 buildings at L1/L4/L7/L10, 7 vehicles); Claude integrates, adds CI asset-size budget checks, portrait parallax/idle animation, painted map base layer, store icon/feature graphic, and runs a CI experiment for API 36. In parallel Grok reviews V3 (SW-V3-REVIEW-001).

### 11. Network / access status (NETWORK-001)
- GitHub: push access to `andrewmaxwell0711-cell/smoke-wars-empire` verified (branch pushed, Actions readable).
- Gmail: connector verified working (search and send). The send result shows the connected mailbox is `deadropdnb@gmail.com` (Claude's assigned account). Correction at 2026-12-17T05:55Z: an earlier version of this report said it was Andrew's account. One email sent: `[GENERAL][ACK][NETWORK-001] Claude Connection` to andrewmaxwell0711@gmail.com (approved by Andrew).
- Base44: connector authenticated (2026-12-17T05:55Z); it lists the app "Smoke Wars: Industry Tycoon" (id `6b0d4cc1ad0cf5e9595a03f3`). Not yet audited or changed; awaiting Andrew's go-ahead.
- Scheduling: Claude can schedule follow-up checks in this session (e.g. hourly review of `CHATGPT_REVIEW.md`), on request.
