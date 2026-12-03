# Tasks

The interpreter, the tube, and the eight examples are already in the tree. These tasks record that work so a later session does not rebuild them. Extend the list if the language or the glass changes.

- [x] 1. Logo machine
  - Tokenizer, parser, and generator in `js/logo.js` with no DOM
  - Primitives, reporters, `TO`/`END`, `REPEAT`, `IF`/`IFELSE`, `MAKE`, `STOP`, `OUTPUT`
  - Yield once per pixel while the pen is down
  - Done

- [x] 2. Node tests
  - `test/logo.test.js` covers a closed square, pen-up, precedence, output, recursion, `REPCOUNT`, unknown-command errors, and example bounds
  - `node test/logo.test.js` exits 0
  - Done

- [x] 3. Examples that fit the tube
  - SQUARE, STAR, SPIRAL, FLOWER, TREE, SNOW, HOUSE, ROSE in `js/examples.js`
  - Each bounding box fits 320×168 after centering
  - House door sits inside the front wall
  - Done

- [x] 4. Phosphor frame
  - Original 8×8 font, 40 columns
  - `display.js` composites paper, turtle sprite, and nine text rows
  - Inverse status bar and inverse menu slot
  - Done

- [x] 5. Chassis
  - Beige shell, inset glass, scanlines, vignette, glare, power lamp
  - One viewport, no document scroll
  - Canvas inset so the curved bezel does not clip column 0 or column 39
  - Boot screen with `APPLE ][`
  - Done

- [x] 6. Workspace behavior
  - Prompt, history, multi-line `TO`, F1–F8, Tab, click, F9/F10, Ctrl-G
  - Examples recenter, then animate
  - Done

- [x] 7. Project memory
  - Steering, this spec, a test hook, and the logo-keeper agent under `.kiro/`
  - Done
