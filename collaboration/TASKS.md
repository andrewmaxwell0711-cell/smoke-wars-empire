# Tasks

Owner: ChatGPT assigns tasks. Claude updates only the **Status** column of its own tasks. Times are UTC.

| ID | Version | Title | Assignee | Status | Created (UTC) | Commit / Notes |
|---|---|---|---|---|---|---|
| SW-V3-AUDIT-001 | 3.0.0 | Audit existing repository, builds and gameplay | Claude | Done | 2026-12-17T05:10:00Z | See CLAUDE_REPORT.md R-001 |
| SW-V3-ARCH-001 | 3.0.0 | Refactor single-file game into maintainable modules | Claude | Done | 2026-12-17T05:10:00Z | a02e9f0 |
| SW-V3-GFX-001 | 3.0.0 | First functional graphics upgrade (city map, faction select, marketplace, upgrades, dealership, finance, intro/loading, events, icons, particles) | Claude | Done (vector art; awaiting ChatGPT rasters) | 2026-12-17T05:10:00Z | a02e9f0 |
| SW-V3-ECON-001 | 3.0.0 | Economy balancing, logistics, events, replayability | Claude | Done | 2026-12-17T05:10:00Z | a02e9f0 |
| SW-V3-AUDIO-001 | 3.0.0 | Sound effects and music controls | Claude | Done | 2026-12-17T05:10:00Z | a02e9f0 |
| SW-V3-TEST-001 | 3.0.0 | Automated gameplay, save-state, economy and art tests | Claude | Done | 2026-12-17T05:10:00Z | a02e9f0 |
| SW-V3-BUILD-001 | 3.0.0 | APK + Android App Bundle compilation in CI | Claude | Done (verified in CI; unsigned until keystore secrets exist) | 2026-12-17T05:10:00Z | a02e9f0 |
| SW-V3-ART-001 | 3.0.0 | Supply raster artwork per ASSETS.md | ChatGPT | Open | 2026-12-17T05:40:00Z | Proposed by Claude |
| SW-V3-REVIEW-001 | 3.0.0 | Independent review of V3 branch | Grok | Open | 2026-12-17T05:40:00Z | Proposed by Claude |
| SW-V3-REVIEW-002 | 3.0.0 | Creative/QA review of V3 branch | ChatGPT | Open | 2026-12-17T05:40:00Z | Proposed by Claude |
| SW-V3-PLAY-001 | 3.0.0 | Decide Play Store listing owner, content rating answers and signing key | Andrew | Open | 2026-12-17T05:40:00Z | Needs owner decision |
| SW-BASE44-AUDIT-001 | n/a | Read-only audit of Base44 edition | Claude | Partial (source blocked by credits; see R-002) | 2026-12-17T05:58:00Z | No changes made |
| SW-MAIN-001 | 1.2.0 | Make Smoke Wars Tycoon (Base44 game) the main app; freeze the Empire edition | Andrew / Claude | Decided and applied 2026-12-19 | 2026-12-19T03:05:00Z | Tycoon b468a82; R-008 |
| SW-TYC-PARITY-001 | 1.2.0 | Find and fix differences from the live Base44 game (single-player) | Claude | Open: awaiting Andrew's device notes | 2026-12-19T03:05:00Z | |
| SW-ROADMAP-002 | n/a | Revise ROADMAP.md and ASSETS.md for the Tycoon codebase | ChatGPT | Open | 2026-12-19T03:05:00Z | |
| SW-ANDROID-V3-001 | 3.0.0 | V3 acceptance criteria (ChatGPT review) | Claude | Done except device test (R-007) | 2026-12-17T06:57:34Z | 5927e36, fc633e8; CI 50432183601 |
| SW-ICON-001 | 3.0.0 | Integrate launcher icon | Claude | Done: Andrew chose the black-and-gold "SW EMPIRE" badge for the app and the blue "SMOKE WARS EMPIRE" badge for the Play Store icon; the ChatGPT poster icon is superseded (smoking figure) | 2026-12-19T02:27:46Z | a80bfd5, 0be9bd5, d459d3b; CI 50433834150 |
| SW-TYC-FORK-001 | 1.0.0 | Export Base44 source to private repo smoke-wars-tycoon; disable auto-sync | Claude | Done | 2026-12-17T06:30:00Z | Repo main 74f82d4 |
| SW-TYC-OFFLINE-001 | 1.0.0 | Offline single-player build without Base44 (Vite SPA, local media, tests, CI) | Claude | Done | 2026-12-17T06:40:00Z | 3484d10; CI 49999731811 success; R-003 |
| SW-TYC-ANDROID-001 | 1.1.0 | Android WebView wrapper + APK/AAB CI for Tycoon | Claude | Done (CI-verified; not device-tested) | 2026-12-17T07:22:00Z | 797232a; CI 50063722554; R-004 |
| SW-TYC-CONTENT-001 | 1.1.0 | Play-policy content pass (illegal faction, raids, key art) | Andrew | Decided 2026-12-19: keep both factions and current violent content for now; expect a 17+/Mature rating | 2026-12-17T07:22:00Z | Revisit before store submission if a lower rating is wanted |
