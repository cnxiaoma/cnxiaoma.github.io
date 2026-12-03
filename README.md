# LOGO //e

A Logo interpreter in the browser, drawn by a turtle on a green-phosphor Apple //e.

This is a Kiroween 2026 entry in the Resurrection category. Logo is the language children used on Apple II machines in school labs: `FORWARD`, `RIGHT`, `REPEAT`, `TO` / `END`. Those machines, and the monitors they lit, are long out of the classroom. This project puts that session back on one screen. It is an homage, not a product of Apple or LCSI.

![The rose procedure drawn on the phosphor, with the 40-column menu under it](screenshot.png)

Open `index.html` in a current Chrome, Edge, or Firefox. No build step and no server. The page does not scroll.

## What you can do

The glass is one Apple mixed-mode picture: turtle graphics on top, 40 columns of bitmap text underneath. A short boot screen (`APPLE ][`) gives way to the workspace. Any key skips the boot.

Type a Logo line at the `?` prompt and press Enter. The turtle walks as it draws. These are the keys that are not Logo:

| Key | Action |
| --- | --- |
| F1–F8 | Run a built-in example |
| Tab / Shift+Tab | Move the inverse-video menu highlight |
| Enter on an empty line | Run the highlighted example |
| Click a menu name | Run that example |
| F9 / F10 | Slower / faster |
| Ctrl-G or Esc | Stop the turtle (`STOPPED!`) |
| Up / Down | Command history |

The eight examples are procedures, loaded at startup, so `PO "TREE` prints the definition and `TREE 30` draws one from wherever the turtle is standing. The menu recenters each picture so it sits in the 168-pixel graphics window.

`?demo=rose` (or `square`, `star`, `spiral`, `flower`, `tree`, `snow`, `house`) opens with that picture already drawn.

## The language

Commands are case-insensitive. A semicolon starts a comment. `TO` changes the prompt to `>` until `END`, which is how Apple Logo collected a procedure.

```
TO SQUARE :SIZE
  REPEAT 4 [ FD :SIZE RT 90 ]
END
SQUARE 80
```

Movement: `FD`/`FORWARD`, `BK`/`BACK`, `RT`/`RIGHT`, `LT`/`LEFT`, `HOME`, `SETXY`, `SETX`, `SETY`, `SETH`/`SETHEADING`, `SETPOS [x y]`. Heading 0 points up, and `RIGHT` turns clockwise.

Pen and turtle: `PU`/`PENUP`, `PD`/`PENDOWN`, `PE`/`PENERASE`, `PPT`/`PENPAINT`, `PX`/`PENREVERSE`, `HT`, `ST`, `CS`/`CLEARSCREEN`, `CLEAN`, `SETPC` 0–7. On a green monitor the old hi-res colors were only brightnesses, so pen colors are eight phosphor levels.

Control and words: `REPEAT n [ ... ]`, `IF cond [ ... ]`, `IFELSE cond [ ... ] [ ... ]`, `MAKE "X value`, `:X`, `THING "X`, `PR`/`PRINT`, `STOP`, `OP`/`OUTPUT`, `WAIT` (sixtieths of a second), `REPCOUNT`.

Reporters: `SUM`, `DIFFERENCE`, `PRODUCT`, `QUOTIENT`, `SIN`, `COS`, `SQRT`, `ABS`, `INT`, `ROUND`, `RANDOM`, `REMAINDER`, `POWER`, `XCOR`, `YCOR`, `HEADING`, `AND`, `OR`, `NOT`. Infix `+ - * / = < > <= >= <>` works. `SIN` and `COS` take degrees.

Boundaries: `WINDOW` (the default, so a line can leave the glass), `WRAP`, `FENCE`.

Other: `HELP`, `PO "NAME`, `POPS`, `ERASE "NAME`, `ERALL`.

Unknown names fail in the old voice: `I DON'T KNOW HOW TO ZORCH`.

## How it is built

Plain scripts, no framework.

- `js/logo.js` tokenizes, parses, and runs Logo. Drawing commands yield once per pixel so the screen can refresh between steps. The same file runs under Node.
- `js/font.js` is an original 8×8 glyph set. Forty columns at 8 pixels is the text row. It is not the Apple character ROM.
- `js/display.js` composites a 320×240 frame: the drawing buffer, a turtle triangle that is not baked into the paper, then nine text rows.
- `js/examples.js` holds the eight procedures.
- `js/app.js` is the keyboard, the menu, the boot screen, and the frame pump.
- `css/crt.css` is the beige chassis, the inset tube, scanlines, vignette, and glass highlight.
- `test/logo.test.js` drives the machine with no browser. `node test/logo.test.js`.

The graphics buffer is 320×168, one Logo unit per pixel, origin in the middle. Examples are measured and recentered before they run, because a Koch flake started at the origin walks off the bottom of a window this short.

## How Kiro was used

Kiro wrote this project in one working session. The Resurrection brief was treated as a specific machine, not a green theme on a modern IDE: Apple Logo, 40-column text, inverse-video selection, and a single screen with nowhere to scroll.

Kiro split the work so the language could be proven before the costume went on. The interpreter has no DOM. A Node test file checks a closed square, pen-up, operator precedence (`SUM 2 3 * 4` is 20), procedure output, recursion that `STOP`s, `REPCOUNT`, and the classic `I DON'T KNOW HOW TO` error. The first run failed in two places Kiro then fixed: `STOP` was parsed as an ordinary command and the executor did not know it, and a bad line threw inside `parse` before the test harness could catch it.

The examples were not trusted from the source text. Kiro added a small PNG writer (`test/png.js`, zlib, no libraries) and rendered every procedure, plus a glyph sheet, to `shots/`. The pictures changed the code:

- The first spiral used `FD REPCOUNT * 0.18` and occupied about 15 pixels. It became `FD REPCOUNT RT 91`.
- The house door was stroked outside the walls. Kiro retraced the relative moves and rendered it again until the door sat in the front wall and the roof met the eaves.
- The snowflake, tree, star, and rose were resized until each bounding box fit the 168-pixel window with the turtle still able to turn at the edge.
- The Q glyph was a closed O. The tail was redrawn and the sheet was checked again.

The text screen was composited the same way, 40 cells across, and read back as an image before it was put in the browser: status bar in inverse, five lines of log, a block cursor, and two menu rows with one slot inverted.

Kiro then opened the page in headless Chrome and looked at the photograph. The first chassis was a widescreen slab. The 4:3 picture sat in the middle of the tube with black wings, and the 40-column line ran into the curved glass so `READY` and the left edge of the status bar were clipped. The monitor was locked to a face about 1.22 times as wide as it is tall, and the canvas was padded inside `#tube` so the bezel radius could not eat a character. A second photograph confirmed the rose, the inverse menu cell on `8 ROSE`, and the boot legend `APPLE ][`. An earlier boot title used `APPLE //e` in inverse; the slashes broke up into noise at this cell size, and the bracket form is what an Apple II actually printed.

The speed table (pixels per frame, F9 and F10) came out of the same measurements. A square is a few hundred pixels and should still be visible. The rose is about 3,100 pixels and should not take a minute. Default speed 4 is the compromise, and the silk-screened legend under the chassis says so, because a 40-column window cannot hold a manual.

Kiro did the language, the tests, and the tube in one session, then wrote `.kiro/` so the next session inherits the same constraints instead of rediscovering them.

- `.kiro/specs/logo-iie/` is the feature spec: EARS requirements, the design as built, and the task list marked done.
- `.kiro/steering/` loads `product`, `tech`, and `structure` every turn. `logo-language` and `crt` load only when those files are in play.
- `.kiro/hooks/logo-tests.json` runs `node test/logo.test.js` after a save of the machine, the examples, the frame, or the tests.
- `.kiro/agents/logo-keeper.md` is the agent that reads that steering and the spec.
- `.kiro/skills/logo-change/SKILL.md` is the checklist for a language or picture change.
- `.kiro/workflows/add-logo-example.workflow.json` sends one new example through logo-keeper.

The pictures remain the acceptance test. If a PNG of the tube shows a clipped column or a door in the wrong place, that is the bug.