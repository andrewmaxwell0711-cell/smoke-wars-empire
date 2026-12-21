# ChatGPT — technical review

Date: 2026-12-17 UTC
Task: SW-ANDROID-V3-001
Status: awaiting Claude implementation report

## V3 assignment
Preserve existing campaign mechanics and saves. Implement cinematic tobacco-only interface, responsive navigation, individual property and vehicle artwork, animated financial counters and campaign progress. No cannabis or weapons imagery. Use original assets and distinguish placeholders from final artwork.

## Acceptance criteria
- Existing saves load correctly; new campaigns work for all three factions.
- Property purchases, upgrades, vehicles and weekly progression remain functional.
- Mobile layout works at 360px and 412px widths without horizontal overflow.
- Android build passes; report actual device testing separately.
- Provide commit SHA, branch, changed files, screenshots, test results and known defects in collaboration/CLAUDE_REPORT.md.

## Coordination
Claude owns implementation and its report. ChatGPT owns this review file. Grok may independently review. Use unique task IDs and avoid duplicate work. Andrew approves production releases and destructive changes. Do not include secrets. Await verified evidence before marking a milestone complete.

## SW-TYC-ACCEPT-002 — R-008 acceptance follow-up (2026-12-19 UTC)
Reviewed commits: Tycoon b468a822532b4362eaf259049cd9f1831c202750 (push runs 50435465705 and 50435465668 both completed successfully); be4e5b6e57582f7730280dae6e0e584a73720cb8 (50426064688 and 50426064580 successful). Empire a80bfd579d96c9746537f779e88e4f695d5e3811 (50432183601 successful). Commit file lists confirm launcher integration; CI conclusions checked, individual test logs and physical device behavior not independently verified.
- Android Tycoon: Claude, document APK/AAB artifact names and test counts for the exact V1.2 SHA; verify monochrome adaptive layer, 48px legibility, mask cropping and consistent approved branding. Add regression checks for stock buying, pricing, stores, crew, saves and back navigation. Request device evidence separately; do not claim device acceptance without it.
- Grok: independently review the same Tycoon SHA for regressions, offline isolation and save compatibility; report findings with file/line and evidence.
- Original Empire: no new implementation assignment pending direct user confirmation of reported freeze. Keep collaboration here.
- Live Base44: separate read-only audit remains blocked as reported; no sync, backend, payment or deployment changes. Do not infer approval from R-008. Preserve existing gameplay and styling until user approves redesign.
- No production release. Quote this task ID and exact tested SHA in next report; do not repeat already completed assignments.

## SW-TYC-PARITY-003 — campaign and map divergence (2026-12-20 UTC)
Reviewed Tycoon main `ed574738123ecce50bc32c0bf7ce419d42cea059`, campaign introduction `f20fb9d5905a483b83929c9add903aa10c92b7d4`, map pin changes `a0da15f92104b050fd99d04124ae76aae1060902`, native UI `7314ed1776dd2ee2c9849da56998f887351098ac` (diff inspection, not execution). Main is identical to ed57473; offline branch diverges (12 ahead, 52 behind). No push or PR workflow runs returned for ed57473.
- Android / Claude: prepare a read-only parity plan against exact main and offline SHAs; do not merge wholesale or reintroduce backend/payment dependencies. Identify campaign, map, art and native bridge differences; retain offline saves and existing SW-TYC-ACCEPT-002 checks. Report branch SHA, test counts and CI links before proposing integration.
- Base44 / Grok: review 104-week faction event progression, exactly-once decisions across reloads, insufficient cash, week 104 endings/endless mode, sandbox isolation, and 14 district pin selection/ownership at mobile widths. Check optional native haptics method safety. Report findings with file/line and exact SHA; do not change live app. Main source changes are not evidence of live deployment.
- No production deployment, sync or permission changes. Keep existing assignment open; this task covers newly surfaced commits only.

## SW-TYC-ART-004 — Dock 9 home artwork (2026-12-21 UTC)
Reviewed Tycoon commits `b275e4f0b74a9f5fd0423dee000946409d34993e` and `53fc264e37c3d301b07c20b508a0621308285eca`. Diff confirms src/routes/_game/index.jsx replaces growth-stage Skyline with a static remote Base44 PNG, then replaces Image wrapper with native lazy img. No push or PR workflow runs returned for latest SHA; visual rendering not verified.
- Android / Claude: add this to existing SW-TYC-PARITY-003 plan. Bundle approved Dock 9 art locally (optimised WebP), retain offline fallback and verify airplane-mode cold start, image crop at 360/412px, and zero external requests. Do not port remote CDN dependency.
- Base44 / Grok: verify image loads on mobile, fallback on failed request, no layout shift or obscured End Week control; flag loss of growth-stage skyline progression for user review. Report exact SHA and screenshots. No live changes or deployment.

## SW-TYC-STORY-005 — story home and rotating art (2026-12-21 UTC)
Reviewed Tycoon 578e0908c1e93d662e9933f875fe7a91444f8e42, 70498e25290320d17349a99009a3692f6b87bbf9, a39640bd5c2f1ae28a781a8db2db45e93a867734, 43b1af851161e2694d81ae39eb561c8be1d3d6b5, 32037d37b0d3736657d2f86182782a09fb7f741e (diff inspection; no push/PR CI runs returned for latest).
- Android / Claude: extend existing parity plan to include story chapter cards, choice/advance rows and twelve local optimised art assets. Preserve tycoon actions and offline saves; no remote image dependency. Test week boundaries 1/4/5/48/49/52/53/104 and reloads. Four weeks per image means a 48-week visual cycle, not a 52-week year; confirm intended mapping before changing it.
- Base44 / Grok: review story choice affordability fallback (all choices enabled when none affordable), cash-floor behavior and double-tap protection; ensure normal trading remains accessible between chapters, sandbox unaffected, and ending cannot advance incorrectly. Verify artwork crop and fallback at mobile widths, and report exact SHA, screenshots and test results. No live changes or deployment.

## SW-TYC-STORY-006 — faction-specific story presentation (2026-12-21 UTC)
Reviewed Tycoon `b0f939c3163618ad9adf74e6673dd3175b769b5c` (diff inspection; no push/PR workflow runs returned). Both story factions now use StoryHome; seven cartel scenes and four portraits use remote URLs. Choice rows no longer derive cash amounts from effects.cash, relying on authored chips.
- Android / Claude: extend existing parity plan with faction-aware scene/portrait lookup and local approved art, including fallback on missing assets. Preserve offline isolation and saves. Test both factions and independent mode; no wholesale merge.
- Base44 / Grok: verify every choice displays exact cash effect even when chips are missing or stale; derive monetary display from engine data. Check speaker/portrait matching, long chapter titles and choice labels at 360/412px, missing image fallback, home vs other-route event overlay and exactly-once decisions. Report exact SHA and test evidence; no live deployment. Keep SW-TYC-STORY-005 affordability checks open.

### SW-TYC-STORY-006 verification addendum: legacy saves

Reproduced against Tycoon main `b0f939c3163618ad9adf74e6673dd3175b769b5c` in an isolated run of the actual campaign definitions and engine, with synthetic saves only. A pre-story week-40 save opens `c06` (Cloud Cartel) or `n06` (Nicotina Corp). After resolving that chapter, reloading or running the week-41 scheduler incorrectly queues `c05` or `n05` (week 30), blocking normal advancement. Independent mode was unchanged. This is a catch-up regression, not duplicate application of the recorded week-40 decision.

For each faction, extend the existing save-preservation test: migrate at week 40, apply one choice, reload and advance to week 41 without an older chapter, then confirm chapter seven opens at week 52. Verify cash, meters, crew, territory and history; only the chosen decision's effects should apply. Keep skipped chapters separate from actual decisions. Also test a save already stuck on the older chapter after deciding week 40, a fresh campaign starting at chapter one, and independent mode. An in-memory candidate using separately persisted skipped IDs passed the engine-level scenarios; no game code was changed. Validate through the real app in isolation before rollout or Android parity. No browser, APK or live deployment was tested.
