---
inclusion: fileMatch
fileMatchPattern: ["css/**/*.css", "js/display.js", "js/font.js", "js/app.js", "index.html"]
---

# Tube and chassis

One viewport. `html` and `body` stay `overflow: hidden`. Do not add a page, a modal, or a scrollable panel.

The monitor face is about 1.22× as wide as it is tall and centered on the beige desk. The canvas is 4:3 (320×240) and sits in `#tube`, inset from the glass radius, so the first and last of the 40 columns are not clipped by `border-radius`.

Inverse video is a bright phosphor cell with a dark glyph. Use it for the status row and the selected menu slot. Do not invert by drawing white text on a flat green rectangle.

The font is the original 8×8 set in `js/font.js`. Missing glyphs should not be filled with a webfont. Boot copy uses `APPLE ][`; the slashes in `//e` fall apart at this size. The chin may still read "Apple //e" in the system face.

Scanlines, vignette, and glare are CSS overlays with `pointer-events: none`. Clicks hit the canvas. Map a click through `getBoundingClientRect` into 320×240, then into a cell. Menu rows are text rows 7 and 8, four slots of 10 cells.

The turtle is drawn into the frame each refresh, not into the paper buffer, or it leaves a trail. Hide it only for `HT`.
