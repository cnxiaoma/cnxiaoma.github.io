const { Machine, Turtle, LogoError, exhaust, parse } = require("../js/logo.js");
const { EXAMPLES, librarySource } = require("../js/examples.js");

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    failed++;
    console.error("FAIL:", msg);
  }
}
function near(a, b, eps) {
  return Math.abs(a - b) <= (eps || 0.02);
}

function run(src, turtle) {
  const t = turtle || new Turtle();
  const m = new Machine(t);
  const res = exhaust(m, src);
  return { t, m, res };
}

{
  const { t, res } = run("REPEAT 4 [ FD 100 RT 90 ]");
  assert(!res.error, "square error " + (res.error && res.error.message));
  assert(near(t.x, 0) && near(t.y, 0), "square not closed " + t.x + "," + t.y);
  assert(near(t.heading, 0) || near(t.heading, 360), "square heading " + t.heading);
  assert(t.drawCount >= 4, "square drew nothing");
}

{
  const { t, res } = run("PU FD 10 PD FD 10");
  assert(!res.error, res.error && res.error.message);
  assert(near(t.y, 20), "pu/pd y " + t.y);
  assert(t.drawCount === 10, "penup should not draw, count " + t.drawCount);
}

{
  const { m, res } = run('MAKE "X 6 PR :X * 7 PR SUM 2 3 * 4');
  assert(!res.error, res.error && res.error.message);
  assert(res.prints[0] === "42", "make/mul got " + res.prints[0]);
  assert(res.prints[1] === "20", "sum precedence got " + res.prints[1]);
  assert(m.globals.X === 6, "global");
}

{
  const { res } = run(`
    TO DOUBLE :N
      OP :N * 2
    END
    PR DOUBLE 21
  `);
  assert(!res.error, res.error && res.error.message);
  assert(res.prints.indexOf("42") !== -1, "output got " + res.prints.join("|"));
}

{
  const { t, res } = run(`
    TO SQUARE :N
      REPEAT 4 [ FD :N RT 90 ]
    END
    SQUARE 10
  `);
  assert(!res.error, res.error && res.error.message);
  assert(near(t.x, 0) && near(t.y, 0), "proc square");
}

{
  const { res } = run(`
    TO TREE :S
      IF :S < 4 [ STOP ]
      FD :S
      TREE :S - 4
      BK :S
    END
    TREE 12
  `);
  assert(!res.error, "recursion " + (res.error && res.error.message));
}

{
  const { res } = run("REPEAT 4 [ PR REPCOUNT ]");
  assert(res.prints.join(",") === "1,2,3,4", "repcount " + res.prints.join(","));
}

{
  const { res } = run("; comment\nfd 0\nPR 2 + 3 * 4");
  assert(!res.error, res.error && res.error.message);
  assert(res.prints[0] === "14", "case and precedence " + res.prints[0]);
}

{
  const { res } = run("ZORCH");
  assert(res.error instanceof LogoError, "expected error");
  assert(/DON'T KNOW HOW TO ZORCH/.test(res.error.message), res.error && res.error.message);
}

{
  const { res } = run("FD");
  assert(res.error && /NEEDS MORE INPUTS/.test(res.error.message), res.error && res.error.message);
}

{
  const { t, res } = run("SETXY 30 40");
  assert(!res.error, res.error && res.error.message);
  assert(near(t.x, 30, 0.2) && near(t.y, 40, 0.2), "setxy " + t.x + "," + t.y);
  assert(t.penDown, "pen still down");
}

{
  const { res } = run('PR [HELLO THERE]');
  assert(res.prints[0] === "[HELLO THERE]", res.prints[0]);
}

{
  const ast = parse("REPEAT 4 [ FD :N * 2 RT 90 ]");
  assert(ast[0].type === "repeat", "parse repeat");
}

{
  const t = new Turtle();
  const m = new Machine(t);
  const loaded = exhaust(m, librarySource());
  assert(!loaded.error, "library " + (loaded.error && loaded.error.message));
  assert(Object.keys(m.procs).length >= 8, "procs " + Object.keys(m.procs).join(","));
  EXAMPLES.forEach((ex) => {
    const sim = new Turtle();
    const sm = new Machine(sim);
    sm.procs = m.procs;
    const res = exhaust(sm, ex.run);
    const bw = sim.maxX - sim.minX;
    const bh = sim.maxY - sim.minY;
    console.log(
      ex.name.padEnd(8),
      "box",
      bw.toFixed(1),
      "x",
      bh.toFixed(1),
      "origin",
      sim.minX.toFixed(1),
      sim.minY.toFixed(1),
      "steps",
      res.steps,
      res.error ? "ERR " + res.error.message : "ok"
    );
    assert(!res.error, ex.name + " " + (res.error && res.error.message));
    assert(bw <= 310 && bh <= 156, ex.name + " too big " + bw + "x" + bh);
    assert(sim.drawCount > 0, ex.name + " drew nothing");
  });
}

if (failed) {
  console.error(failed + " failed");
  process.exit(1);
}
console.log("all tests passed");
