# The Tent — Duke study room

A standalone study website for the January 6, 2027 entry test. Six pairs cover the twelve people in the supplied master assignment format. Each assignment has Personnel, Games and Extra, plus a practice quiz and a source/update log.

**Repository:** https://github.com/clarknau26/TentingWebsite

**Pages setup:** Select **GitHub Actions** in the repository’s [Pages settings](https://github.com/clarknau26/TentingWebsite/settings/pages), then run the publishing workflow. The intended site address is https://clarknau26.github.io/TentingWebsite/ . This address becomes available only after Pages is enabled and the deployment succeeds. The included refresh workflow runs every six hours; the application’s Sources view records which source requests succeeded.

## Open it now

Open `public/index.html` in a modern browser. It contains the styles, application and initial data in one file and renders without a server or internet connection. The separately delivered HTML is the same page with a descriptive filename.

The portable file can attempt a refresh when online, but browser cross-origin policies can block sources. A browser preview inside a file viewer may also block scripts; download and open the file in your browser if necessary. Offline use retains the bundled numbers. Notes, name slots and checklists use browser storage and are **not shared automatically**. Export progress to share with your partner; import replaces the assignments present in that file while retaining other assignments.

## Run the refresh server

Use Node.js 22 or newer. There are no npm dependencies to install. From this project directory:

```bash
npm run build
npm start
```

Open **http://localhost:8765**. The server handles source requests outside browser cross-origin restrictions, coalesces concurrent refresh requests and allows one refresh per minute. It checks sources every six hours while its process is running. The page requests refreshes every fifteen minutes while visible, or when Refresh stats is pressed. The first page render uses the saved snapshot immediately.

To fetch a new snapshot and rebuild the portable page manually:

```bash
npm run refresh
npm run build
```

A completely failed source check exits with code 1 after retaining the prior games and recording failure metadata. The server reads the newest snapshot at `/data/latest.json`. Rebuild the portable HTML after a manual server refresh if you want to distribute those newer numbers as a single file. Keep the Node process running for its six-hour timer; closing a laptop or stopping the process stops that timer. For unattended updates, use the GitHub Pages workflow below.

## Publish with scheduled updates

1. The site source is prepared for the `main` branch of **clarknau26/TentingWebsite**, including `.github/workflows/pages.yml`. When copying to another repository, keep the project files at its root and include that hidden workflow directory.
2. Under the repository's **Settings → Pages**, choose **GitHub Actions** as the source. Enable Actions if the repository or organization requires it.
3. Ensure Actions can write repository contents so the bot can retain the refreshed snapshot. If branch protection disallows bot commits, publishing can still use that run's in-memory/on-disk update, but the new snapshot will not be committed back.
4. Run **Refresh study stats and publish** from the Actions tab, or push to `main`.
5. Open the deployment URL reported by the `github-pages` environment. The scheduled workflow runs at minute 41 every six hours UTC and may be delayed by GitHub. Use **Run workflow** for an immediate check before the test.

The workflow runs the tests, checks upstream sources, retains a good snapshot when possible, builds the page and deploys `public/`. It can deploy the last good data with visible failure information when upstream requests fail. GitHub Pages serves static files; its page reads the generated snapshot and can also attempt browser-side upstream checks. Its six-hour background job is GitHub Actions, not an always-on process inside the page.

GitHub's setup reference: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Who studies what

Enter two names on each assignment's study brief. Person A owns personnel/extras; Person B owns games/recall. Both cross-quiz the other person. These are twelve slots, organized as six pairs to preserve the supplied master format.

| Pair / slots | Personnel | Games | Extra |
| --- | --- | --- | --- |
| 01 / 01–02 | Ngongba, Sarr, Boumtje Boumtje, McCain, Schrage | Army, Coastal Carolina, Michigan State | Countdown, Belmont |
| 02 / 03–04 | Blackwell, Theodosiou, Carrawell | SIUE, Illinois, Washington State | Tennessee/Kansas exhibitions |
| 03 / 05–06 | Williams, Meyer, Dildy | UConn, Florida, Harvard | Blue Planet episodes 1–4 |
| 04 / 07–08 | Boozer, Wilkins, Thornton | Georgia, Campbell, Grambling State | Blue Planet episode 5 onward |
| 05 / 09–10 | Rippey, Howard, Scharnowski, Conklin | Texas Tech, Georgia Tech | Team social accounts and interviews |
| 06 / 11–12 | Foster, Arnold, Scheyer | California, Syracuse | Support staff, awards, rankings |

Current player cards show actual GP, PPG, RPG, APG, totals, shooting makes/attempts, highs and double-doubles, alongside linked sources. Game notebooks include all Duke player lines and highlight the pair's assigned players. Quiz questions regenerate from those values. Upcoming assigned games remain pending until final data is available.

Study order follows recurring topics in the supplied 2022, 2023 and 2025 entry exams: roster/staff tables first; scores, leaders and game details next; current awards/transfers/rankings; then assigned video/social/preseason details. The Sources view includes question references. This is a priority judgment, not a quantified forecast. Games after January 6 are filtered out to keep the entry-test scope.

## Sources and freshness

Build/research verification date: **December 30, 2026**. Source publication date, latest completed game date and retrieval time are displayed separately.

| Source | Use | Status at creation |
| --- | --- | --- |
| https://jazzyjonah.github.io/duke-basketball/ | Parse embedded `globalThis.DUKE_DATA` JSON | The repository's built page snapshot was dated Dec 8; fetched through GitHub |
| https://github.com/JazzyJonah/duke-basketball/blob/main/site/data.js | Prefer the newer source snapshot | Dated Dec 29, with 13 completed games through Dec 21 |
| ESPN season-2027 Duke schedule and summary endpoints | Discover new finals independently of the supplied repo; fill/recheck boxes | Adapter tested with saved response fixtures; automated live retrieval was blocked in this workspace |
| https://goduke.com/sports/mens-basketball/stats/2026-27 | Official cumulative cross-check | Read through web research on Dec 30; all 14 players' GP/PTS/REB/AST/STL/BLK match the bundled sums through Dec 21 |
| Duke Athletics structured box pages | Alternate box provider when a Duke URL is available | Adapter tested with saved HTML fixture; automated live retrieval was blocked in this workspace |
| Original study guides / official roster and linked media | Roster, public account links, videos and articles | Dated baseline; not automatically refreshed by the stat feed |

The fetched source repository commit was `fdef02a48190cee37d8b4f656e334a978eb347fd`:
https://github.com/JazzyJonah/duke-basketball/tree/fdef02a48190cee37d8b4f656e334a978eb347fd

The freshest usable dataset wins by latest game, coverage and publication date. Older complete boxes can fill gaps when scores match. Missing or most recent boxes are rechecked through ESPN, with a Duke Athletics fallback where an official box URL is present. Up to three box requests run concurrently. If ESPN and the supplied repo both stop publishing, the program cannot discover a new official box URL on its own; the official schedule remains a manual cross-check:
https://goduke.com/sports/mens-basketball/schedule/2026-27

The official schedule also showed Dec 21 as the latest completed game during the build. It listed Georgia Tech on Dec 30, California Jan 2 and Syracuse Jan 5, so those stay pending in the bundled version.

### How to read the confidence labels

- **Source-reconciled:** a box has at least five unique Duke player rows and their points sum to the Duke final score. This is a consistency check, not independent verification of every field.
- **Manually cross-checked baseline:** the six cumulative fields above match Duke Athletics through Dec 21, checked Dec 30. The fixed comparison is recorded in each player's `baselineStats` configuration. It does not verify later source changes.
- **Partial / unavailable:** incomplete player boxes do not contribute to player season totals. A missing stat field stays unavailable, not zero. A player's per-game denominator uses recorded appearances. Coverage is shown explicitly.
- **Human review / dated baseline:** roster biographies, public social accounts, staff changes, awards, ranks, injuries, NIL, video scenes and game narratives require a person to check the linked material and record a source/date. Public account links retain the original guide's verification date; no social posts are scraped.

No third-party JavaScript is executed by the importer. Embedded JSON and official structured data are parsed as data. Dates use Eastern time for ESPN game eligibility, including games crossing UTC midnight. In a provider outage, the last usable data remains visible with an unavailable-source report.

## Project structure

- `data/assignments.json`: six pairs, personnel, manual baseline verification, game allocations and resource links. Edit here to change the assignment format.
- `data/latest.json`: retained normalized statistics, publication dates and refresh reports.
- `public/core.js`: source parsers, selection, reconciliation, aggregation and refresh logic.
- `public/app.js`, `style.css`, `template.html`: original browser application.
- `scripts/build.mjs`: generates the portable `public/index.html` and the static JSON snapshot.
- `scripts/refresh.mjs`: refresh CLI and persistence.
- `scripts/server.mjs`: local Node HTTP service and six-hour timer.
- `.github/workflows/pages.yml`: scheduled refresh plus GitHub Pages deployment.
- `tests/`: data and interaction checks and frozen factual source fixtures.

## Validation

```bash
npm test
npm run build
```

At delivery, 27 tests passed: safe JSON parsing, season/cutoff filters, point reconciliation, selection of newer data, incomplete-field handling, player appearances, ESPN and Duke Athletics parsing, stale/outage retention, changed-game notices, source safety, Eastern date boundaries, all six assignment views, saved names/notes/checklists, filtering, quiz reveal/next, printing action, import validation/escaping, refresh updates and network failure behavior.

The interaction tests execute the real application render/event code in a minimal DOM harness. They do **not** verify browser geometry or visual appearance. A real Chromium rendering check could not run because the workspace browser runtime was unavailable and its browser download was blocked. The stylesheet includes desktop/mobile layouts, scrolling tables, keyboard focus styles and print rules, but those visual layouts still need a deployed-browser check. Live ESPN/GoDuke adapter behavior must also be checked after deployment; a fixture test does not prove the current network endpoint works.

## Attribution

This application code was written independently. It reads factual game data from the user-supplied Blue Devil Index project and links to the original sources. `tests/fixtures/espn.json` and `official.html` are factual response fixtures from that repository's `fixtures/texas-tech-espn.json` and `fixtures/texas-tech-duke-sidearm.html` at the commit above; `source-baseline.json` is the normalized Dec 29 snapshot frozen for repeatable tests. No source-project implementation code was copied into the application. Duke Athletics, ESPN and linked media retain their rights. This is an independent study aid, with no affiliation claimed.
