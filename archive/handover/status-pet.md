# Status: end project `pet` (Gustav der Große, an owl in a tree house)

State: complete and playable. `node tests/projects.mjs pet` is all green (de + en, starter + finished).

## Where things are
- `src/projects/pet/`: `project.ts` (7 missions: fur, hat, sayings, night, mood, trick, rain), `engine.js`, `engine.css` (last line is an embedded 12 KB Grandstander subset, OFL), `starter/{de,en}`, `finished/{de,en}`.
- `handover/pet/tpl/`: bilingual templates, texts as `[[deutsch||english]]`.
- `handover/pet/build.mjs`: templates -> starter files; finished = starter with every `solution` from project.ts pasted in. Edit templates or project.ts, then run `node handover/pet/build.mjs`. Do not hand-edit starter/finished.
- `handover/pet/solo.mjs`: pastes each solution alone into the starter, checks only that mission passes, plus typical student variations.
- `handover/pet/play.mjs`, `shots1.mjs`, `shots2.mjs`: play it and take screenshots (written to the current folder, so run them from a scratch folder).

## Done
- Art, sounds, idle quirks, faces, petting, feeding, night, snack rain, keyboard and touch. Two rounds of visual fixes.

- Each solution alone passes only its own mission (both languages). Friendly errors checked in the real studio, line numbers right.
- Mouse, touch, arrow keys, reduced motion tested.

## Left
- Nothing required. Not tested in Safari or Firefox (only Chromium), sound not judged by ear.

## Known problems
- On phones the speech bubble covers the eagle portrait while Gustav talks.
- Do not run build.mjs while testing in the studio: it rewrites files and Astro reloads the page.
