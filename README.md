# Wild Wide Web

A web basics workshop for 9th graders who have programmed a little before. Seven interactive lessons of 10 to 20 minutes, then a beat machine to build. Fuchsi the fox gives tips. German at `/`, English at `/en/`.

It is a static site: Astro prebuilds every page, Vue widgets wake up when they scroll into view. There is no server. Progress stays in the browser and can be copied as a code to another device.

## Commands

| | |
| --- | --- |
| `pnpm dev` | work on it at http://localhost:4321 |
| `pnpm build` | build the site into `dist/`, ready for any static host |
| `pnpm check` | type check |
| `pnpm test:projects` | prove every project mission can be solved |
| `pnpm test:lessons` | play every widget to the end (needs `pnpm build && pnpm preview`) |
| `pnpm test:progress` | export and import (same) |
| `pnpm test:playgrounds` | lesson exercises accept right solutions and reject wrong ones |

## Where things live

- `src/content/lessons/{de,en}/*.mdx`: lesson texts
- `src/lib/lessons.ts`: order, titles, colours and checkpoints of the lessons
- `src/lib/playgrounds.ts`: starter code and tasks of the small editors inside lessons
- `src/components/widgets/`: the interactive parts, each with its own German and English texts
- `src/components/animals/`: Fuchsi the fox
- `src/projects/<id>/`: end projects (`starter`, `finished`, missions in `project.ts`, the prepared files in `extraFiles`, which are shown once the project is finished)
- `src/lib/runner.ts`: runs student code in a sandboxed iframe, with friendly errors and protection against endless loops
