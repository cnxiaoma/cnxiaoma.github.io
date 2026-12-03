---
name: logo-change
description: Change the LOGO //e language or an example picture and prove it. Use when adding a Logo command, fixing a procedure, or resizing a drawing so it fits the phosphor window.
---

# Change Logo or an example

1. Read `.kiro/specs/logo-iie/design.md` and `js/logo.js` before editing. Geometry lives only in `METRICS`.
2. Put language changes in `js/logo.js`. Put pictures in `js/examples.js`. Keep procedures relative. Do not bake `SETXY` into a procedure the user will call from the prompt. The menu recenters by simulating first.
3. Add or adjust an assertion in `test/logo.test.js`. Example boxes must fit the 320×168 graphics window.
4. Run `node test/logo.test.js`. Do not stop on a failure.
5. If the change is visual, run `node test/preview.js` or `node test/screen.js` and read the PNG in `shots/`. Fix the Logo, not the screen size, when a picture clips.
6. Leave errors in the Apple Logo voice, uppercase, with no period.
