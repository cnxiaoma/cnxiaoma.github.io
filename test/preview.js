const fs = require("fs");
const { Machine, Turtle, exhaust, METRICS, BG } = require("../js/logo.js");
const { EXAMPLES, librarySource } = require("../js/examples.js");
const { blitString, FONT } = require("../js/font.js");
const { writePng } = require("./png.js");

fs.mkdirSync("shots", { recursive: true });

function scale(src, sw, sh, factor) {
  const dw = sw * factor;
  const dh = sh * factor;
  const out = Buffer.alloc(dw * dh * 4);
  for (let y = 0; y < dh; y++) {
    const sy = Math.floor(y / factor);
    for (let x = 0; x < dw; x++) {
      const sx = Math.floor(x / factor);
      const si = (sy * sw + sx) * 4;
      const di = (y * dw + x) * 4;
      out[di] = src[si];
      out[di + 1] = src[si + 1];
      out[di + 2] = src[si + 2];
      out[di + 3] = 255;
    }
  }
  return { buf: out, w: dw, h: dh };
}

const host = new Machine(new Turtle());
const loaded = exhaust(host, librarySource());
if (loaded.error) {
  console.error(loaded.error);
  process.exit(1);
}

function centered(run) {
  const probe = new Turtle();
  const pm = new Machine(probe);
  pm.procs = host.procs;
  const first = exhaust(pm, run);
  if (first.error) return first.error;
  const cx = (probe.minX + probe.maxX) / 2;
  const cy = (probe.minY + probe.maxY) / 2;
  const t = new Turtle();
  const m = new Machine(t);
  m.procs = host.procs;
  t.penDown = false;
  t.teleport(-cx, -cy, 0);
  t.penDown = true;
  const res = exhaust(m, run);
  return { t, res, box: [probe.maxX - probe.minX, probe.maxY - probe.minY] };
}

EXAMPLES.forEach((ex) => {
  const out = centered(ex.run);
  if (out instanceof Error || out.message) {
    console.error(ex.name, out.message || out);
    return;
  }
  const pic = scale(Buffer.from(out.t.buf), METRICS.W, METRICS.GFX_H, 3);
  writePng("shots/" + ex.name.toLowerCase() + ".png", pic.w, pic.h, pic.buf);
  console.log(ex.name, "box", out.box.map((n) => n.toFixed(1)).join("x"), "steps", out.res.steps, out.res.error && out.res.error.message);
});

const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.?,-+*/=<>:;'\"()[]_!#%@";
const cols = 20;
const scaleF = 4;
const cell = 8 * scaleF;
const rows = Math.ceil(chars.length / cols);
const fw = cols * cell;
const fh = rows * cell;
const fontBuf = new Uint8ClampedArray(fw * fh * 4);
for (let i = 0; i < fontBuf.length; i += 4) {
  fontBuf[i] = BG[0];
  fontBuf[i + 1] = BG[1];
  fontBuf[i + 2] = BG[2];
  fontBuf[i + 3] = 255;
}
for (let i = 0; i < chars.length; i++) {
  const x = (i % cols) * 8;
  const y = Math.floor(i / cols) * 8;
  blitString(fontBuf, fw, x * scaleF, y * scaleF, chars[i], scaleF, fh);
}
writePng("shots/font.png", fw, fh, Buffer.from(fontBuf));
console.log("font glyphs", Object.keys(FONT).length);
