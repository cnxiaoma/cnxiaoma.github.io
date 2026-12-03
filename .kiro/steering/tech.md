---
inclusion: always
---

# Tech

Vanilla JavaScript, one HTML file, one stylesheet. No framework, no bundler, no package install, no CDN. `index.html` must run from `file://`.

Scripts are classic tags, not ES modules. Shared files use a small UMD wrapper so Node can `require` them and the browser still gets a global (`LogoKit`, `FontKit`, `DisplayKit`, `ExamplesKit`).

`js/logo.js` has no DOM. The turtle stores pixels in a `Uint8ClampedArray`. Test it with `node test/logo.test.js` before treating a language change as done.

Do not add a runtime dependency to make a test or a screenshot. The PNG writer in `test/png.js` uses Node's `zlib` only.

Pen colors are phosphor brightnesses 0–7, not RGB. The graphics window is 320×168, one Logo unit per pixel, origin at the center, heading 0 pointing up. The full frame is 320×240: 168 rows of graphics and 9 rows of 8×8 text (40 columns).

Keep changes inside the existing files unless a new file is the only way to avoid mixing DOM into the interpreter.
