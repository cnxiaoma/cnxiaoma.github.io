/* Composite the 320x240 phosphor frame: drawing, turtle, 40-column text. */
(function (root, factory) {
  const api = typeof module === "object" && module.exports
    ? factory(require("./logo"), require("./font"))
    : factory(root.LogoKit, root.FontKit);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.DisplayKit = api;
})(typeof globalThis !== "undefined" ? globalThis : null, function (LogoKit, FontKit) {
  const { METRICS, BG } = LogoKit;
  const { blitChar } = FontKit;
  const W = METRICS.W;
  const H = METRICS.H;
  const GFX_H = METRICS.GFX_H;

  const TURTLE_FILL = [220, 255, 210, 255];
  const TURTLE_EDGE = [6, 28, 10, 255];

  function fill(buf, rgb) {
    for (let i = 0; i < buf.length; i += 4) {
      buf[i] = rgb[0];
      buf[i + 1] = rgb[1];
      buf[i + 2] = rgb[2];
      buf[i + 3] = 255;
    }
  }

  function plot(buf, x, y, rgb, maxY) {
    if (x < 0 || y < 0 || x >= W || y >= maxY) return;
    const i = (y * W + x) * 4;
    buf[i] = rgb[0];
    buf[i + 1] = rgb[1];
    buf[i + 2] = rgb[2];
    buf[i + 3] = 255;
  }

  function textRow(str, inv) {
    const s = String(str == null ? "" : str).toUpperCase();
    const cells = new Array(METRICS.COLS);
    for (let i = 0; i < METRICS.COLS; i++) cells[i] = { ch: s[i] || " ", inv: !!inv };
    return cells;
  }

  function drawRows(buf, y0, rows) {
    if (!rows) return;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < METRICS.COLS; c++) {
        const cell = row[c] || { ch: " ", inv: false };
        blitChar(buf, W, c * METRICS.CELL, y0 + r * METRICS.CELL, cell.ch || " ", !!cell.inv, H);
      }
    }
  }

  function drawTurtle(buf, turtle) {
    if (!turtle || !turtle.visible) return;
    const rad = (turtle.heading * Math.PI) / 180;
    const tip = 8;
    const back = 6;
    const toPx = (x, y) => [Math.round(W / 2 + x), Math.round(GFX_H / 2 - y)];
    const pts = [
      toPx(turtle.x + Math.sin(rad) * tip, turtle.y + Math.cos(rad) * tip),
      toPx(turtle.x + Math.sin(rad + 2.5) * back, turtle.y + Math.cos(rad + 2.5) * back),
      toPx(turtle.x + Math.sin(rad - 2.5) * back, turtle.y + Math.cos(rad - 2.5) * back),
    ];
    fillTri(buf, pts, turtle.penDown ? TURTLE_FILL : [120, 190, 110, 255]);
    for (let i = 0; i < 3; i++) stroke(buf, pts[i], pts[(i + 1) % 3], TURTLE_EDGE);
  }

  function fillTri(buf, pts, rgb) {
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minY = Math.max(0, minY);
    maxY = Math.min(GFX_H - 1, maxY);
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < 3; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % 3];
        const y0 = a[1];
        const y1 = b[1];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
          const t = (y - y0) / (y1 - y0);
          xs.push(a[0] + t * (b[0] - a[0]));
        }
      }
      if (xs.length < 2) continue;
      let x0 = Math.round(Math.min(xs[0], xs[1]));
      let x1 = Math.round(Math.max(xs[0], xs[1]));
      for (let x = x0; x <= x1; x++) plot(buf, x, y, rgb, GFX_H);
    }
  }

  function stroke(buf, a, b, rgb) {
    let x0 = a[0];
    let y0 = a[1];
    let x1 = b[0];
    let y1 = b[1];
    const dx = Math.abs(x1 - x0);
    const sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0);
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(buf, x0, y0, rgb, GFX_H);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  function compose(state) {
    const buf = new Uint8ClampedArray(W * H * 4);
    fill(buf, BG);
    if (state.mode === "text") {
      drawRows(buf, 0, state.rows);
      return buf;
    }
    const paper = state.paper;
    if (paper && paper.length >= W * GFX_H * 4) {
      for (let y = 0; y < GFX_H; y++) {
        buf.set(paper.subarray(y * W * 4, (y + 1) * W * 4), y * W * 4);
      }
    }
    drawTurtle(buf, state.turtle);
    drawRows(buf, GFX_H, state.rows);
    return buf;
  }

  return { compose, textRow, fill };
});
