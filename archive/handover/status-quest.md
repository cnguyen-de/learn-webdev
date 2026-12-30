# quest: Krümelinsel / Crumb Island

Top-down adventure. The island is a text map in script.js, one letter is one tile.

## Done (complete, working state)
- engine.js, engine.css, project.ts (7 missions), starter and finished, all in de + en
- `node tests/projects.mjs quest` is green
- Every solution pasted alone into the starter passes its check, and all seven together pass too (both languages)
- Both versions played through in headless Chromium, 340x480 to 700x540, plus the full page in both languages
- Friendly errors for the usual mistakes (unknown letter, unknown animal, wrong capital letters, missing function)

## Left (optional)
- Listen to the sounds on real speakers, try a real phone, Safari and Firefox (only headless Chromium was used)

## Known limits
- Built-in ground (.water, .sand, .grass) is one big clipped shape, so `background` works there but `border` does not. Invented tiles are normal boxes.
- The title font depends on the system: Arial Rounded on Mac, Trebuchet elsewhere
- The top bar can cover animals that stand right at the top of the view

## Helpers in handover/quest/
They import /Users/chi/Coding/Private/learn-web/node_modules and write screenshots to `out` in lib.mjs. That scratch folder is temporary, so change `out` later.
- build.py: the ONE template for starter/finished in de/en. Edit student files there and run it, or it overwrites hand edits.
- solutions.mjs: pastes each solution into the starter and runs its check, plus common mistakes
- play.mjs, page.mjs: play the game and take screenshots. sheet.mjs joins them into one image.
