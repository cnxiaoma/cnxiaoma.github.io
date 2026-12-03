# Design

## Architecture

The language machine does not know about the DOM. The screen does not know how to parse Logo.

```
index.html
  css/crt.css          chassis and glass
  js/font.js           glyphs
  js/logo.js           tokens, parse, Machine, Turtle
  js/display.js        one 320×240 frame
  js/examples.js       procedure source
  js/app.js            keys, menu, boot, pump
```

`logo.js`, `font.js`, `display.js`, and `examples.js` are UMD. Node tests require them. The browser loads them as globals, in that order, so `file://` works without a server.

## Data flow

1. A line or an example string is tokenized. Words are uppercased. Comments die at the semicolon.
2. A scan records every top-level `TO` arity, then the parser builds statements. `REPEAT`, `IF`, and `IFELSE` bodies are statement lists inside brackets. Numeric arguments are infix expressions.
3. `Machine.start` returns a generator. `FD` / `BK` yield once per pixel while the pen is down. Turns, clears, and waits yield too.
4. `app.js` pulls a speed-dependent budget of yields per frame and calls `compose`.
5. `compose` copies the turtle's pixel buffer into the top 168 rows, draws the turtle sprite on top, then blits nine text rows. The sprite is not written into the paper, or it would smear.

Menu runs are different from typed runs. The app simulates the example on a throwaway turtle, reads the bounding box, and prepends `CS PU SETXY … SETH 0 PD` so the picture is centered. The procedure itself stays relative.

## Interfaces

`METRICS` in `logo.js` is the only geometry: 320×240, cell 8, 40 columns, 9 text rows, graphics height 168.

`Turtle` keeps `x`, `y`, `heading`, pen mode, pen color, fence mode (`window` default, also `wrap` and `fence`), and a `Uint8ClampedArray` of phosphor pixels. One Logo unit is one pixel. Heading 0 is up. `RIGHT` is clockwise.

`Machine` holds procedures, globals, and the call stack. Locals are procedure parameters. `MAKE` writes a local if that name is already a parameter, otherwise a global.

Pen color 0–7 indexes a green ramp. Erase paints the background green-black.

## Errors

Failures throw `LogoError` with an uppercase Apple Logo sentence and no period. The pump catches it, prints it in the 40-column log (wrapping at column 40), and returns to the prompt. Parse errors thrown before the generator starts follow the same path.

`STOP` is its own statement. Inside a procedure it unwinds only that call. At top level it ends the generator cleanly.

## Text

Boot is mode `text`: 30 rows on the full frame. The workspace is mode `split`.

Row 0 is an inverse status line (`APPLE ][ LOGO`, speed, READY / BUSY / ERROR). Rows 1–5 are the log. Row 6 is the `?` prompt, or `>` while `TO` is open, with a blinking inverse block. Rows 7–8 are four menu slots of ten cells. The selected slot, or the slot under the pointer, is inverse.

The glyph set is original. It is not the Apple ROM. Boot uses `APPLE ][` because `//` at 8 pixels wide does not read in inverse.

## Chassis

`#stage` is sized to about 1.22 times as wide as it is tall, centered on a beige field, so a widescreen browser does not stretch the tube. `#glass` clips to a soft radius. `#tube` is padded inside that radius and the canvas is letterboxed to 4:3 inside the tube. Scanlines, vignette, and glare sit on top with `pointer-events: none`.

The power lamp turns amber while a program runs.

## Testing

`test/logo.test.js` exhausts generators with no canvas. It checks geometry (a square closes), precedence, output, recursion, `REPCOUNT`, error text, and every example's bounding box and step count.

`test/preview.js` and `test/screen.js` write PNGs through `test/png.js` when a person wants to look. They are not part of the pass/fail run.

A save hook runs `node test/logo.test.js` after the interpreter, the examples, the display, the font, or the test file itself change.

## Out of scope

No files, no localStorage, no editor page, no 80-column mode, no real Apple hi-res NTSC color. `SETPC` is brightness only.
