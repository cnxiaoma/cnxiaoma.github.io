---
inclusion: always
---

# Structure

```
index.html          tube, chassis, script order
css/crt.css         beige shell, glass, scanlines, vignette
js/logo.js          tokens, parser, machine, turtle geometry
js/font.js          original 8×8 glyphs and blitChar
js/display.js       320×240 composite (paper, turtle, text)
js/examples.js      eight procedures and their demo calls
js/app.js           boot, keyboard, menu, animation pump
test/logo.test.js   Node tests for the machine and example bounds
test/png.js         PNG writer used by the preview scripts
test/preview.js     writes shots/<example>.png
test/screen.js      writes a full text-and-graphics frame
README.md           how to run, language card, Kiro notes
.kiro/              specs, steering, hooks, agent, skill
```

Change the language in `js/logo.js` and cover it in `test/logo.test.js`. Change a picture in `js/examples.js`, then re-run the bounds test. The menu measures each example and recenters it; procedures themselves stay relative so `TREE 30` typed at the prompt starts from the turtle, not from a hard-coded `SETXY`.

Text layout lives in `js/app.js` (`workspaceRows`, `bootRows`). Cell size, column count, and the graphics split live in `METRICS` inside `js/logo.js`. Do not invent a second set of dimensions in CSS.

`shots/` is generated and gitignored. `screenshot.png` is the README image.
