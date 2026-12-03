const { Machine, Turtle, exhaust, METRICS } = require("../js/logo.js");
const { EXAMPLES, librarySource } = require("../js/examples.js");
const { compose, textRow } = require("../js/display.js");
const { writePng } = require("./png.js");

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
  return out;
}

const host = new Machine(new Turtle());
const loaded = exhaust(host, librarySource());
if (loaded.error) throw loaded.error;

function drawExample(name) {
  const ex = EXAMPLES.find((e) => e.name === name);
  const probe = new Turtle();
  const pm = new Machine(probe);
  pm.procs = host.procs;
  const sim = exhaust(pm, ex.run);
  if (sim.error) throw sim.error;
  const ox = Math.round(-((probe.minX + probe.maxX) / 2));
  const oy = Math.round(-((probe.minY + probe.maxY) / 2));
  const t = new Turtle();
  const m = new Machine(t);
  m.procs = host.procs;
  const res = exhaust(m, "CS PU SETXY " + ox + " " + oy + " SETH 0 PD " + ex.run);
  if (res.error) throw res.error;
  return t;
}

function workspace(turtle, log, prompt, selected) {
  const status = textRow("APPLE //e LOGO           SPD 4 READY", true);
  const logs = log.map((line) => textRow(line, false));
  const promptCells = textRow(prompt, false);
  promptCells[prompt.length] = { ch: " ", inv: true };
  function menu(row) {
    const cells = textRow("", false);
    for (let i = 0; i < 4; i++) {
      const index = row * 4 + i;
      const label = EXAMPLES[index].slot.padEnd(10, " ").slice(0, 10);
      for (let c = 0; c < 10; c++) cells[i * 10 + c] = { ch: label[c], inv: index === selected };
    }
    return cells;
  }
  return compose({
    mode: "split",
    paper: turtle.buf,
    turtle: turtle,
    rows: [status].concat(logs).concat([promptCells, menu(0), menu(1)]),
  });
}

const turtle = drawExample("TREE");
const log = [
  "WELCOME TO LOGO //e",
  "COMMANDS RUN AS YOU TYPE.",
  "F1-F8 DRAW AN EXAMPLE.",
  "TAB PICKS ONE. ENTER RUNS.",
  "? TREE",
];
const frame = workspace(turtle, log, "? ", 4);
writePng("shots/ui.png", METRICS.W * 3, METRICS.H * 3, scale(Buffer.from(frame), METRICS.W, METRICS.H, 3));

const bootRows = [];
for (let i = 0; i < 30; i++) bootRows.push(textRow("", false));
function put(row, text, inv) {
  const t = text.toUpperCase();
  const col = Math.floor((40 - t.length) / 2);
  for (let i = 0; i < t.length; i++) bootRows[row][col + i] = { ch: t[i], inv: !!inv };
}
put(8, "APPLE //e", true);
put(11, "LOGO LANGUAGE", false);
put(14, "PHOSPHOR RESURRECTION", false);
put(17, "KIROWEEN 2026", false);
put(22, "PRESS ANY KEY", false);
const boot = compose({ mode: "text", rows: bootRows });
writePng("shots/boot.png", METRICS.W * 3, METRICS.H * 3, scale(Buffer.from(boot), METRICS.W, METRICS.H, 3));
console.log("wrote shots/ui.png and shots/boot.png");
