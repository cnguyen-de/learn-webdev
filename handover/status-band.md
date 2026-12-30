# Band project (src/projects/band)

German title "Die Tonnentrommler", English "Bin Street Band". An animal band on a stage that is also a 16-step beat machine.

## Done
- engine.js, engine.css, project.ts (7 missions, de + en), starter and finished in both languages.
- `node tests/projects.mjs band` is all green, including after the last polish round.
- Each mission's solution works alone in the starter, in both languages.
- Checked by playing: drawing the tune, keyboard use of the grid, stop during a drop, friendly errors, reduced motion, 340x356 to 700x540.

## Left
- Nothing required. Have someone listen to the mix on laptop and phone speakers.

## Helper scripts (handover/band)
- `node handover/band/build.mjs` writes starter/ and finished/ (de, en) from `tpl/` plus the mission solutions in project.ts. Edit the templates or project.ts, not the generated files.
- `play.mjs` tests solutions alone and plays the page. `shot.mjs` takes screenshots. `audio.mjs [sound]` renders the mix to a WAV and prints levels. They write next to themselves.

## Known problems
- The sound was only measured (levels, no clipping), nobody has listened to it yet.
- On phones a grid step is about 17 px wide. Dragging helps.
