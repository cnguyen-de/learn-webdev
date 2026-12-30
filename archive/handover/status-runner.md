# runner: "Snackräuber" / "Snack Heist"

Raccoon burglar runs over rooftops. Files: `src/projects/runner/`.

## State: complete and working
- engine.js, engine.css, project.ts (7 missions, de/en), starter + finished in de/en.
- `node tests/projects.mjs runner` all ok at last full run. Each mission's solution alone in the starter passes its own check, and only that one.

## Left
Nothing required. Polish is done, tests re-run after the last edit.

## Student files are generated
Edit `handover/runner/tpl/*.txt`, then `python3 handover/runner/build.py`. It writes all 12 files.
Template marks: `{{de|en}}`, `[[only in finished]]`, `<<starter||finished>>`, `##` = sky colour.

## Helper scripts (handover/runner/, screenshots land next to the script or in the current folder)
- play.mjs `<starter|finished> <w> <h> <tag> [seconds] [de|en]`: bot plays and takes screenshots
- sols.mjs: pastes every solution into the starter and runs all checks
- feat.mjs: all obstacles, touch, restart, silly numbers, friendly errors
- fair.mjs: simulates hundreds of jumps to prove the difficulty is survivable
- page.mjs: the real studio page. sheet.mjs: contact sheet of images

## Known problems
- Sound was never heard by a human, only run without errors.
- Shared code: in a phone-width window the editor's line numbers do not line up with the code (seen in page.mjs, 390px, style.css).
- Title font is Arial Rounded on Mac, plain system-ui elsewhere.
