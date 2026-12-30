# Brief: build one "end project" prototype for Wild Wide Web

Wild Wide Web is a static Astro + Vue workshop teaching web fundamentals to students in grades 7 to 10 (ages 12 to 16), most of whom have never coded. After 7 short lessons (internet, HTTPS, HTML, CSS, flexbox layout, JS events/variables/if, movement and the game loop) they reach the END PROJECT: a small, already cool thing that works from minute one, which they extend by editing real HTML, CSS and JS in the browser. Four agents each build a different candidate; the workshop owner picks the coolest. Win on delight, and on how much a beginner can change with one line.

Repo: /Users/chi/Coding/Private/learn-web . Work ONLY inside `src/projects/<your id>/`. Other people are editing the rest of the repo right now. Do not touch other files, do not install packages, do not commit, do not start or stop the dev server (it already runs at http://localhost:4321, your project appears at http://localhost:4321/projects/<your id>). If you think shared code has a bug, say so in your report. Scratch files go in the scratch folder named in your task.

## Files you create
```
src/projects/<id>/
  project.ts            default-exports a ProjectInfo (type in src/lib/projects.ts, read it)
  engine.js, engine.css hidden helpers, loaded before the student's files (plain script, no modules)
  starter/index.html, style.css, script.js     what the student opens
  finished/index.html, style.css, script.js    the starter with ALL missions done
```
`project.ts` must import only types, as `import type { ProjectInfo } from '../../lib/projects.ts'`, and end with `satisfies ProjectInfo`.
index.html holds only what goes inside <body> (no doctype, no script or link tags).
Read src/lib/runner.ts to see how the pieces are assembled. It runs in an iframe with sandbox="allow-scripts": no localStorage, no network, no external assets, no alert/prompt. Everything is inline SVG, CSS and Web Audio.

## The student's files are the product
- Starter: script.js at most ~60 lines, index.html ~40, style.css ~80. Short, spaced out, plain vocabulary. Beginner JS only: let/const, function, if, addEventListener, querySelector, arrays, simple objects, for...of at most. No classes, ternary chains, reduce, destructuring, clever tricks.
- Brief comments that speak to the student ("Change this number and press run!"). Put tweakable numbers at the top.
- It must be REAL web code. HTML elements, CSS rules and DOM/JS events do the visible work, so students practise what the lessons taught. DOM/CSS, not canvas. The engine hides only boring or hard parts (drawing the SVG animals, audio synthesis, collision, input plumbing) behind a few functions with obvious names. A student must never need to read the engine.
- Be forgiving. Engine functions given a wrong name or value do something visible and sensible, or throw a clear, friendly Error in plain English (it is shown to the student with their line number).

## Missions
6 to 7 missions, 5 to 12 minutes each, ordered easy to hard, mixing all three files (at least one html, two css, two js). The first is a one-line change with a big visible payoff. Each adds something the student would show a friend. Later missions may be a bit harder but the steps must be enough to solve it. `steps` are short and concrete, `solution` is code that can be pasted, `hint` nudges without giving it all away.
`check` is the body of a function running in the student's page after a fresh load; it gets `code` ({html, css, js} strings) and returns or resolves to true (6 s limit, aim for under 2). Prefer testing behaviour and the DOM (computed styles, elements, dispatching clicks) over matching text; accept many correct solutions, any name, colour or number the student picks. Missions must be independent: doing them in another order, or skipping one, must work.
`ideas`: 4 to 6 open-ended extensions.

## Look, sound, feel
This is the main selling point. It should look like a small finished indie game made by a good illustrator: one strong palette with its own world, characterful animals drawn by you in SVG (big simple shapes, consistent light direction, expressive faces, blinking), layered background depth, squash and stretch, springy motion, little particles, satisfying sounds made with Web Audio (start audio only after a user gesture, wrap in try/catch, keep it quiet). No emoji as main art, no purple gradients, no neon on black, no text below 13px. Respect prefers-reduced-motion for decorative motion.
It must work with mouse, touch and keyboard, at iframe sizes from 340x480 (phone) to 760x640, with nothing cut off and no scrolling needed for the main play.
Text for students: plain, warm English, short sentences, no jargon without a five-word explanation, no em dashes. Never talk down.

## Verify before you finish
1. `node tests/projects.mjs <id>` must be all ok (checks fail on the starter, pass on finished, no errors).
2. Using playwright (import from /Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs, headless chromium), actually PLAY both versions: click, press keys, wait, and take screenshots of the preview at 700x540 and 360x520, and one of the whole page at http://localhost:4321/projects/<id>. Read the screenshots critically and fix what looks amateur, broken or cut off. At least two rounds of visual improvement.
3. Paste each mission's `solution` into the starter on its own and confirm its check passes.
Then report in under 150 words: what it is, why kids will like it, what you verified, known weaknesses, and the paths of your two best screenshots.

# UPDATE (overrides anything above that conflicts)
The site is GERMAN BY DEFAULT with an English version. Shared code is already changed.
- `project.ts`: text fields are now `{ de, en }` pairs (`steps` and `ideas` are `{ de: string[], en: string[] }`, `solution` too). Re-read src/lib/projects.ts.
- Student files exist per language: `starter/de/{index.html,style.css,script.js}`, `starter/en/...`, `finished/de/...`, `finished/en/...`. Same code in both, identical ids, classes, function and variable names (simple English names, since HTML, CSS and JS are English too). Only comments and texts shown on screen differ. Write a small script in your scratch folder if that keeps the pairs in sync.
- There is one engine. Any text it shows (errors, labels) must follow `document.documentElement.lang` ('de' or 'en').
- Write German first and natively, not as a translation: informal "du", short lively sentences as in a good German youth magazine, correct umlauts, gender-neutral where easy, common tech words left in English (Button, Browser, Code). Title and names should work in German; the title may be the same in both.
- URLs: German http://localhost:4321/projects/<id>, English http://localhost:4321/en/projects/<id>.
- `node tests/projects.mjs <id>` now tests both languages.
Owner's extra note: "not too complicated, still enough knowledge, and mostly FUN". When in doubt, cut difficulty and add delight.
