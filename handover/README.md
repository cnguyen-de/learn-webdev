# Handover (delete this folder when everything is done)

## What the owner wants
Workshop on web basics for 9th graders (around 14) who have already had an introduction to programming. Fun first, plain language but not dumbed down, NOT CHILDISH: explain directly with real tools and diagrams, no animal metaphors or cartoon scenes (owner feedback 2026-12-30). Fuchsi only appears on the home page, in tips and at lesson ends, with each lesson 10 to 15 minutes, Josh Comeau style interactivity. German default, English switch. Mascot: Fuchsi the fox (cheeks from a backpack photo, noodle limbs from plush foxes). Static Astro, everything prebuilt, no server. Progress in localStorage, export/import as clipboard text. Lesson 1 and 2 must animate DNS, IP, ports, HTTP vs HTTPS. End project: several prototypes, THE OWNER PICKS ONE.

## How it is built
- `src/lib/lessons.ts`: lesson list, titles, checkpoints. Text: `src/content/lessons/{de,en}/*.mdx`. Widgets: `src/components/widgets/*.vue`, each holds its own `{de, en}` strings.
- `src/lib/runner.ts`: iframe sandbox, friendly errors, loop guard. `src/lib/progress.ts`: saving, export, import.
- `src/components/playground/`: lesson playground and project studio.
- `src/projects/<id>/`: end projects. Format and rules: `handover/project-brief.md`.
- Dev server: `pnpm dev` (http://localhost:4321). Checks: `pnpm check`, `pnpm build`, `pnpm test:projects`.
- Screenshot helper: `node handover/shot.mjs /lessons/css out.png 1200 900`.

## The four prototype agents
Each works only in its own folder and keeps `handover/status-<id>.md`.
If a session ends, the agents are gone: start a new one per unfinished project with the brief plus its status file.
| id | concept |
| --- | --- |
| runner | jump-and-run |
| pet | virtual pet |
| band | animal band beat machine |
| quest | tiny tile adventure drawn from a text map |

A project is finished when `node tests/projects.mjs <id>` is all ok and it was played and screenshotted in both languages.

## Main session status
All four prototypes and all lessons are finished and tested. Only the open boxes below are left.
- [x] App shell, runner, export/import, all 7 lessons and widgets written in both languages, home, gallery
- [x] Visual pass over every lesson at 1200 and 390 px, every widget played by `pnpm test:lessons`
- [x] `pnpm check`, `pnpm build`, export/import round trip (`pnpm test:progress`)
- [x] All four prototypes pass `pnpm test:projects` in both languages
- [x] README
- [ ] git init is up to the owner (not a repo yet)
- [x] Owner picked Tonnentrommler (`band`) on 2026-12-30. The other three are in `archive/`, out of the site.
- [x] Quizzes rewritten for 9th graders who have programmed before (`src/lib/quizzes.ts`)
- [x] Whole site reworked for 14-year-olds: new texts, widgets, look. The cartoon version is in `archive/cartoon-lessons/`
- [ ] Agree with the owner on the details of the band project (level, missions), then build them
- [ ] A human should listen to the sounds and try it on a real phone
