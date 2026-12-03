/* LOGO //e — language machine and turtle geometry.
   No DOM. Runs in the browser and under Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LogoKit = api;
})(typeof globalThis !== "undefined" ? globalThis : null, function () {
  const METRICS = {
    W: 320,
    H: 240,
    CELL: 8,
    COLS: 40,
    TEXT_ROWS: 9,
    GFX_H: 168,
    FULL_ROWS: 30,
  };

  const BG = [3, 14, 7, 255];
  const PALETTE = [
    [3, 14, 7, 255],
    [14, 72, 28, 255],
    [22, 130, 42, 255],
    [48, 190, 64, 255],
    [3, 14, 7, 255],
    [110, 230, 100, 255],
    [168, 255, 150, 255],
    [214, 255, 206, 255],
  ];

  class LogoError extends Error {
    constructor(message) {
      super(message);
      this.name = "LogoError";
    }
  }
  class StopSignal extends Error {}
  class TopStop extends Error {}
  class OutputSignal extends Error {
    constructor(value) {
      super("output");
      this.value = value;
    }
  }

  const ALIAS = {
    FORWARD: "FD",
    BACK: "BK",
    RIGHT: "RT",
    LEFT: "LT",
    PENUP: "PU",
    PENDOWN: "PD",
    PENERASE: "PE",
    PENPAINT: "PPT",
    PENREVERSE: "PX",
    HIDETURTLE: "HT",
    SHOWTURTLE: "ST",
    CLEARSCREEN: "CS",
    DRAW: "CS",
    SETHEADING: "SETH",
    SETPENCOLOR: "SETPC",
    PRINT: "PR",
    OUTPUT: "OP",
  };

  const COMMANDS = {
    FD: 1, BK: 1, RT: 1, LT: 1,
    PU: 0, PD: 0, PE: 0, PPT: 0, PX: 0,
    HT: 0, ST: 0, CS: 0, CLEAN: 0, HOME: 0,
    SETXY: 2, SETX: 1, SETY: 1, SETH: 1, SETPC: 1,
    WRAP: 0, WINDOW: 0, FENCE: 0, WAIT: 1,
    STOP: 0, POPS: 0, ERALL: 0, HELP: 0,
  };

  const FUNCTIONS = {
    SIN: 1, COS: 1, SQRT: 1, ABS: 1, INT: 1, ROUND: 1,
    RANDOM: 1, REMAINDER: 2, POWER: 2,
    SUM: 2, DIFFERENCE: 2, PRODUCT: 2, QUOTIENT: 2,
    XCOR: 0, YCOR: 0, HEADING: 0, REPCOUNT: 0,
    AND: 2, OR: 2, NOT: 1, THING: 1,
  };

  const HELP_LINES = [
    "FD BK LT RT PU PD CS HOME SETXY",
    "REPEAT N [ ... ]   TO NAME :X ... END",
    "MAKE \"X 10   PR :X   IF :X < 1 [ STOP ]",
    "F1-F8 EXAMPLES   TAB PICKS   PO \"NAME",
    "CTRL-G STOP    F9 SLOWER    F10 FASTER",
  ];

  function canon(name) {
    const u = String(name).toUpperCase();
    return ALIAS[u] || u;
  }

  function fmtNum(n) {
    if (!Number.isFinite(n)) return "NAN";
    if (Object.is(n, -0)) return "0";
    if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
    return String(Math.round(n * 10000) / 10000);
  }

  function fmt(v) {
    if (typeof v === "number") return fmtNum(v);
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (v && v.kind === "list") return "[" + v.items.map(fmt).join(" ") + "]";
    if (typeof v === "string") return v;
    return String(v);
  }

  function tokenize(input) {
    const tokens = [];
    let i = 0;
    let line = 1;
    const src = String(input);
    while (i < src.length) {
      const c = src[i];
      if (c === " " || c === "\t" || c === "\r") {
        i++;
        continue;
      }
      if (c === "\n") {
        tokens.push({ type: "NL", line });
        line++;
        i++;
        continue;
      }
      if (c === ";") {
        while (i < src.length && src[i] !== "\n") i++;
        continue;
      }
      if (c === "[") {
        tokens.push({ type: "LB", line });
        i++;
        continue;
      }
      if (c === "]") {
        tokens.push({ type: "RB", line });
        i++;
        continue;
      }
      if (c === "(") {
        tokens.push({ type: "LP", line });
        i++;
        continue;
      }
      if (c === ")") {
        tokens.push({ type: "RP", line });
        i++;
        continue;
      }
      if (c === "-" && /[\d.]/.test(src[i + 1] || "")) {
        let j = i + 1;
        let w = "-";
        while (j < src.length && /[\d.]/.test(src[j])) {
          w += src[j];
          j++;
        }
        if (/^-(\d+\.?\d*|\.\d+)$/.test(w)) {
          tokens.push({ type: "NUM", value: parseFloat(w), line });
          i = j;
          continue;
        }
      }
      if ("+-*/=<>".includes(c)) {
        let op = c;
        const n = src[i + 1];
        if ((c === "<" && (n === "=" || n === ">")) || (c === ">" && n === "=")) {
          op += n;
          i++;
        }
        tokens.push({ type: "OP", value: op, line });
        i++;
        continue;
      }
      if (c === '"') {
        i++;
        let w = "";
        while (i < src.length && !isBreak(src[i])) {
          w += src[i];
          i++;
        }
        tokens.push({ type: "QUOTE", value: w.toUpperCase(), line });
        continue;
      }
      if (c === ":") {
        i++;
        let w = "";
        while (i < src.length && !isBreak(src[i])) {
          w += src[i];
          i++;
        }
        if (!w) throw new LogoError("LINE " + line + ": EMPTY VARIABLE NAME");
        tokens.push({ type: "VAR", value: w.toUpperCase(), line });
        continue;
      }
      let w = "";
      const startLine = line;
      while (i < src.length && !isBreak(src[i])) {
        w += src[i];
        i++;
      }
      if (/^(\d+\.?\d*|\.\d+)$/.test(w)) {
        tokens.push({ type: "NUM", value: parseFloat(w), line: startLine });
      } else {
        tokens.push({ type: "WORD", value: w.toUpperCase(), line: startLine });
      }
    }
    tokens.push({ type: "EOF", line });
    return tokens;
  }

  function isBreak(c) {
    return c === " " || c === "\t" || c === "\r" || c === "\n" || c === ";" ||
      c === "[" || c === "]" || c === "(" || c === ")" || "+-*/=<>".includes(c);
  }

  function scanArities(tokens) {
    const ar = {};
    let depth = 0;
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.type === "LB") depth++;
      else if (t.type === "RB") depth = Math.max(0, depth - 1);
      else if (depth === 0 && t.type === "WORD" && canon(t.value) === "TO") {
        let j = i + 1;
        while (tokens[j] && tokens[j].type === "NL") j++;
        const nameTok = tokens[j];
        if (!nameTok || nameTok.type !== "WORD") continue;
        j++;
        let n = 0;
        while (tokens[j]) {
          while (tokens[j] && tokens[j].type === "NL") j++;
          if (tokens[j] && tokens[j].type === "VAR") {
            n++;
            j++;
          } else break;
        }
        ar[canon(nameTok.value)] = n;
      }
    }
    return ar;
  }

  class Parser {
    constructor(tokens, arities) {
      this.toks = tokens;
      this.i = 0;
      this.arities = arities;
    }
    next() {
      while (this.toks[this.i] && this.toks[this.i].type === "NL") this.i++;
      return this.toks[this.i];
    }
    pop() {
      const t = this.next();
      this.i++;
      return t;
    }
    line() {
      return this.next().line || 1;
    }
    fail(msg) {
      const line = this.line();
      if (line > 1) throw new LogoError("LINE " + line + ": " + msg);
      throw new LogoError(msg);
    }
    parseProgram() {
      const stmts = this.parseStatements({ top: true, endStops: false, bracketStops: false });
      const t = this.next();
      if (t.type === "RB") this.fail("] WITHOUT [");
      if (t.type === "WORD" && canon(t.value) === "END") this.fail("END WITHOUT TO");
      if (t.type !== "EOF") this.fail("I DON'T KNOW HOW TO " + (t.value || t.type));
      return stmts;
    }
    parseStatements(flags) {
      const stmts = [];
      while (true) {
        const t = this.next();
        if (t.type === "EOF") break;
        if (flags.bracketStops && t.type === "RB") break;
        if (flags.endStops && t.type === "WORD" && canon(t.value) === "END") break;
        if (!flags.bracketStops && t.type === "RB") this.fail("] WITHOUT [");
        stmts.push(this.parseStmt(flags));
      }
      return stmts;
    }
    expect(type, label) {
      const t = this.next();
      if (t.type !== type) this.fail("EXPECTED " + label);
      return this.pop();
    }
    parseStmt(flags) {
      const t = this.next();
      if (t.type !== "WORD") this.fail("I DON'T KNOW HOW TO " + describe(t));
      const name = canon(t.value);
      this.pop();
      if (name === "END") this.fail("END WITHOUT TO");
      if (name === "TO") return this.parseTo(flags);
      if (name === "REPEAT") return this.parseRepeat();
      if (name === "IF") return this.parseIf();
      if (name === "IFELSE") return this.parseIfElse();
      if (name === "MAKE") return this.parseMake();
      if (name === "PR") return { type: "print", expr: this.parseArg(name) };
      if (name === "OP") return { type: "output", expr: this.parseArg(name) };
      if (name === "STOP") return { type: "stop" };
      if (name === "PO") return { type: "po", expr: this.parseArg(name) };
      if (name === "ERASE") return { type: "erase", expr: this.parseArg(name) };
      if (name === "SETPOS") return { type: "setpos", expr: this.parseArg(name) };
      if (Object.prototype.hasOwnProperty.call(COMMANDS, name)) {
        const args = [];
        for (let k = 0; k < COMMANDS[name]; k++) args.push(this.parseArg(name));
        return { type: "cmd", name, args };
      }
      if (Object.prototype.hasOwnProperty.call(this.arities, name) && !Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) {
        const n = this.arities[name];
        const args = [];
        for (let k = 0; k < n; k++) args.push(this.parseArg(name));
        return { type: "call", name, args };
      }
      if (Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) {
        this.fail(name + " DOESN'T LIKE BEING USED AS A COMMAND");
      }
      this.fail("I DON'T KNOW HOW TO " + name);
    }
    parseTo(flags) {
      if (!flags.top) this.fail("TO CAN ONLY BE USED AT TOP LEVEL");
      const nameTok = this.next();
      if (nameTok.type !== "WORD") this.fail("TO NEEDS A NAME");
      const name = canon(nameTok.value);
      if (COMMANDS[name] || FUNCTIONS[name] || name === "TO" || name === "END" || name === "IF" || name === "IFELSE" || name === "REPEAT" || name === "MAKE") {
        this.fail(name + " IS A PRIMITIVE");
      }
      this.pop();
      const params = [];
      while (this.next().type === "VAR") params.push(this.pop().value);
      this.arities[name] = params.length;
      const body = this.parseStatements({ top: false, endStops: true, bracketStops: false });
      const end = this.next();
      if (!(end.type === "WORD" && canon(end.value) === "END")) this.fail("TO WITHOUT END");
      this.pop();
      return { type: "to", name, params, body };
    }
    parseRepeat() {
      const count = this.parseArg("REPEAT");
      if (this.next().type !== "LB") this.fail("REPEAT NEEDS A LIST IN BRACKETS");
      this.pop();
      const body = this.parseStatements({ top: false, endStops: false, bracketStops: true });
      if (this.next().type !== "RB") this.fail("REPEAT IS MISSING ]");
      this.pop();
      return { type: "repeat", count, body };
    }
    parseIf() {
      const cond = this.parseArg("IF");
      if (this.next().type !== "LB") this.fail("IF NEEDS A LIST IN BRACKETS");
      this.pop();
      const body = this.parseStatements({ top: false, endStops: false, bracketStops: true });
      if (this.next().type !== "RB") this.fail("IF IS MISSING ]");
      this.pop();
      return { type: "if", cond, body };
    }
    parseIfElse() {
      const cond = this.parseArg("IFELSE");
      const readList = (who) => {
        if (this.next().type !== "LB") this.fail(who + " NEEDS A LIST IN BRACKETS");
        this.pop();
        const body = this.parseStatements({ top: false, endStops: false, bracketStops: true });
        if (this.next().type !== "RB") this.fail(who + " IS MISSING ]");
        this.pop();
        return body;
      };
      const thenBody = readList("IFELSE");
      const elseBody = readList("IFELSE");
      return { type: "ifelse", cond, thenBody, elseBody };
    }
    parseMake() {
      const t = this.next();
      if (t.type !== "QUOTE") this.fail("MAKE NEEDS A QUOTED NAME");
      this.pop();
      return { type: "make", name: t.value, expr: this.parseArg("MAKE") };
    }
    parseArg(cmdName) {
      try {
        return this.parseExpr();
      } catch (e) {
        if (e instanceof LogoError && /EXPECTED A VALUE|I DON'T KNOW HOW TO/.test(e.message)) {
          throw new LogoError(cmdName + " NEEDS MORE INPUTS");
        }
        throw e;
      }
    }
    parseExpr() {
      const left = this.parseAdd();
      const t = this.next();
      if (t.type === "OP" && ["=", "<", ">", "<=", ">=", "<>"].includes(t.value)) {
        this.pop();
        const right = this.parseAdd();
        return { type: "binop", op: t.value, left, right };
      }
      return left;
    }
    parseAdd() {
      let left = this.parseMul();
      while (this.next().type === "OP" && (this.next().value === "+" || this.next().value === "-")) {
        const op = this.pop().value;
        const right = this.parseMul();
        left = { type: "binop", op, left, right };
      }
      return left;
    }
    parseMul() {
      let left = this.parseUnary();
      while (this.next().type === "OP" && (this.next().value === "*" || this.next().value === "/")) {
        const op = this.pop().value;
        const right = this.parseUnary();
        left = { type: "binop", op, left, right };
      }
      return left;
    }
    parseUnary() {
      const t = this.next();
      if (t.type === "OP" && t.value === "-") {
        this.pop();
        return { type: "neg", expr: this.parseUnary() };
      }
      return this.parsePrimary();
    }
    parsePrimary() {
      const t = this.next();
      if (t.type === "NUM") {
        this.pop();
        return { type: "num", value: t.value };
      }
      if (t.type === "VAR") {
        this.pop();
        return { type: "var", name: t.value };
      }
      if (t.type === "QUOTE") {
        this.pop();
        return { type: "word", value: t.value };
      }
      if (t.type === "LP") {
        this.pop();
        const e = this.parseExpr();
        if (this.next().type !== "RP") this.fail("EXPECTED )");
        this.pop();
        return e;
      }
      if (t.type === "LB") return this.parseDataList();
      if (t.type === "WORD") {
        const name = canon(t.value);
        let arity = null;
        if (Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) arity = FUNCTIONS[name];
        else if (Object.prototype.hasOwnProperty.call(this.arities, name)) arity = this.arities[name];
        if (arity === null) this.fail("I DON'T KNOW HOW TO " + name);
        this.pop();
        const args = [];
        for (let k = 0; k < arity; k++) args.push(this.parsePrimary());
        return { type: "callfn", name, args };
      }
      this.fail("EXPECTED A VALUE");
    }
    parseDataList() {
      this.pop();
      const items = [];
      while (true) {
        const t = this.next();
        if (t.type === "RB") {
          this.pop();
          break;
        }
        if (t.type === "EOF") this.fail("LIST IS MISSING ]");
        if (t.type === "LB") {
          items.push(this.parseDataList().items);
          continue;
        }
        this.pop();
        if (t.type === "NUM") items.push(t.value);
        else if (t.type === "VAR") items.push(":" + t.value);
        else if (t.type === "QUOTE") items.push('"' + t.value);
        else items.push(t.value);
      }
      return { type: "list", items };
    }
  }

  function describe(t) {
    if (!t) return "NOTHING";
    if (t.type === "NUM") return fmtNum(t.value);
    if (t.value) return String(t.value);
    return t.type;
  }

  function parse(source, extraArities) {
    const tokens = tokenize(source);
    const arities = Object.assign({}, extraArities || {}, scanArities(tokens));
    return new Parser(tokens, arities).parseProgram();
  }

  class Turtle {
    constructor(opts) {
      opts = opts || {};
      this.w = opts.w || METRICS.W;
      this.gfxH = opts.gfxH || METRICS.GFX_H;
      this.buf = new Uint8ClampedArray(this.w * this.gfxH * 4);
      this.reset();
    }
    reset() {
      this.x = 0;
      this.y = 0;
      this.heading = 0;
      this.penDown = true;
      this.mode = "paint";
      this.pc = 7;
      this.visible = true;
      this.fence = "window";
      this.clearPixels();
      this.resetBounds();
    }
    resetBounds() {
      this.minX = Infinity;
      this.maxX = -Infinity;
      this.minY = Infinity;
      this.maxY = -Infinity;
      this.drawCount = 0;
    }
    ink() {
      return PALETTE[this.pc] || PALETTE[7];
    }
    clearPixels() {
      const b = this.buf;
      for (let i = 0; i < b.length; i += 4) {
        b[i] = BG[0];
        b[i + 1] = BG[1];
        b[i + 2] = BG[2];
        b[i + 3] = 255;
      }
    }
    _bounds(x, y) {
      if (x < this.minX) this.minX = x;
      if (x > this.maxX) this.maxX = x;
      if (y < this.minY) this.minY = y;
      if (y > this.maxY) this.maxY = y;
    }
    _inside(x, y) {
      return x >= -this.w / 2 && x <= this.w / 2 && y >= -this.gfxH / 2 && y <= this.gfxH / 2;
    }
    forward(dist) {
      if (typeof dist !== "number" || !Number.isFinite(dist)) {
        throw new LogoError("FD DOESN'T LIKE " + fmt(dist) + " AS INPUT");
      }
      const rad = (this.heading * Math.PI) / 180;
      let nx = this.x + Math.sin(rad) * dist;
      let ny = this.y + Math.cos(rad) * dist;
      if (this.fence === "wrap") {
        nx = wrapCoord(nx, this.w / 2);
        ny = wrapCoord(ny, this.gfxH / 2);
        const jumped = Math.abs(nx - this.x) > 1.5 || Math.abs(ny - this.y) > 1.5;
        if (jumped) {
          this.x = nx;
          this.y = ny;
          return;
        }
      } else if (this.fence === "fence") {
        if (!this._inside(nx, ny)) throw new LogoError("TURTLE OUT OF BOUNDS");
      }
      if (this.penDown) {
        this._bounds(this.x, this.y);
        this._bounds(nx, ny);
        this._line(this.x, this.y, nx, ny);
        this.drawCount++;
      }
      this.x = nx;
      this.y = ny;
    }
    _line(x0, y0, x1, y1) {
      let px0 = Math.round(this.w / 2 + x0);
      let py0 = Math.round(this.gfxH / 2 - y0);
      let px1 = Math.round(this.w / 2 + x1);
      let py1 = Math.round(this.gfxH / 2 - y1);
      const dx = Math.abs(px1 - px0);
      const sx = px0 < px1 ? 1 : -1;
      const dy = -Math.abs(py1 - py0);
      const sy = py0 < py1 ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        this._plot(px0, py0);
        if (px0 === px1 && py0 === py1) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          px0 += sx;
        }
        if (e2 <= dx) {
          err += dx;
          py0 += sy;
        }
      }
    }
    _plot(x, y) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.gfxH) return;
      const i = (y * this.w + x) * 4;
      let c;
      if (this.mode === "erase") c = BG;
      else if (this.mode === "reverse") {
        c = this.buf[i] < 24 && this.buf[i + 1] < 40 ? this.ink() : BG;
      } else c = this.ink();
      this.buf[i] = c[0];
      this.buf[i + 1] = c[1];
      this.buf[i + 2] = c[2];
      this.buf[i + 3] = 255;
    }
    teleport(x, y, heading) {
      this.x = x;
      this.y = y;
      if (heading !== undefined) this.heading = normHeading(heading);
    }
    right(deg) {
      this.heading = normHeading(this.heading + deg);
    }
    clearscreen() {
      const pen = this.penDown;
      const mode = this.mode;
      const pc = this.pc;
      const fence = this.fence;
      this.reset();
      this.penDown = pen;
      this.mode = mode;
      this.pc = pc;
      this.fence = fence;
      this.visible = true;
    }
  }

  function wrapCoord(v, half) {
    const size = half * 2;
    let t = (v + half) % size;
    if (t < 0) t += size;
    return t - half;
  }

  function normHeading(h) {
    let a = h % 360;
    if (a < 0) a += 360;
    if (Object.is(a, -0)) a = 0;
    return a;
  }

  class Machine {
    constructor(turtle) {
      this.turtle = turtle || new Turtle();
      this.procs = {};
      this.globals = {};
      this.stack = [];
      this.rep = [];
    }
    userArities() {
      const ar = {};
      for (const k in this.procs) ar[k] = this.procs[k].params.length;
      return ar;
    }
    start(source) {
      const ast = parse(source, this.userArities());
      const self = this;
      return (function* () {
        try {
          yield* self.execStmts(ast);
        } catch (e) {
          if (e instanceof TopStop) return;
          throw e;
        }
      })();
    }
    *execStmts(stmts) {
      for (let i = 0; i < stmts.length; i++) yield* this.execStmt(stmts[i]);
    }
    *execStmt(s) {
      switch (s.type) {
        case "cmd":
          yield* this.execCmd(s.name, s.args);
          return;
        case "repeat": {
          const n = this.asNum(yield* this.evalExpr(s.count), "REPEAT");
          const times = Math.floor(n);
          if (times < 0 || times > 200000) {
            throw new LogoError("REPEAT DOESN'T LIKE " + fmt(n) + " AS INPUT");
          }
          for (let i = 1; i <= times; i++) {
            this.rep.push(i);
            try {
              yield* this.execStmts(s.body);
            } finally {
              this.rep.pop();
            }
          }
          return;
        }
        case "if": {
          if (this.asBool(yield* this.evalExpr(s.cond), "IF")) yield* this.execStmts(s.body);
          return;
        }
        case "ifelse": {
          if (this.asBool(yield* this.evalExpr(s.cond), "IFELSE")) yield* this.execStmts(s.thenBody);
          else yield* this.execStmts(s.elseBody);
          return;
        }
        case "make": {
          const v = yield* this.evalExpr(s.expr);
          this.assign(s.name, v);
          return;
        }
        case "print": {
          const v = yield* this.evalExpr(s.expr);
          yield { kind: "print", text: fmt(v) };
          return;
        }
        case "to":
          this.procs[s.name] = { name: s.name, params: s.params.slice(), body: s.body };
          yield { kind: "print", text: s.name + " DEFINED" };
          return;
        case "stop":
          if (this.stack.length === 0) throw new TopStop();
          throw new StopSignal();
        case "output": {
          const v = yield* this.evalExpr(s.expr);
          if (this.stack.length === 0) throw new LogoError("NOT INSIDE A PROCEDURE");
          throw new OutputSignal(v);
        }
        case "call": {
          const args = [];
          for (let i = 0; i < s.args.length; i++) args.push(yield* this.evalExpr(s.args[i]));
          const result = yield* this.callProc(s.name, args);
          if (result !== undefined) {
            throw new LogoError("YOU DON'T SAY WHAT TO DO WITH " + fmt(result));
          }
          return;
        }
        case "po": {
          const name = this.asWord(yield* this.evalExpr(s.expr), "PO");
          yield { kind: "print", text: this.prettyProc(name) };
          return;
        }
        case "erase": {
          const name = this.asWord(yield* this.evalExpr(s.expr), "ERASE");
          if (!this.procs[name]) throw new LogoError("I DON'T KNOW HOW TO " + name);
          delete this.procs[name];
          yield { kind: "print", text: name + " ERASED" };
          return;
        }
        case "setpos": {
          const list = yield* this.evalExpr(s.expr);
          if (!list || list.kind !== "list" || list.items.length < 2) {
            throw new LogoError("SETPOS DOESN'T LIKE " + fmt(list) + " AS INPUT");
          }
          const x = this.asNum(list.items[0], "SETPOS");
          const y = this.asNum(list.items[1], "SETPOS");
          yield* this.goTo(x, y);
          return;
        }
        default:
          throw new LogoError("I CAN'T RUN THAT");
      }
    }
    *execCmd(name, argExprs) {
      const args = [];
      for (let i = 0; i < argExprs.length; i++) args.push(yield* this.evalExpr(argExprs[i]));
      const t = this.turtle;
      switch (name) {
        case "FD":
          yield* this.travel(this.asNum(args[0], "FD"));
          return;
        case "BK":
          yield* this.travel(-this.asNum(args[0], "BK"));
          return;
        case "RT":
          t.right(this.asNum(args[0], "RT"));
          yield { kind: "draw" };
          return;
        case "LT":
          t.right(-this.asNum(args[0], "LT"));
          yield { kind: "draw" };
          return;
        case "PU":
          t.penDown = false;
          return;
        case "PD":
          t.penDown = true;
          t.mode = "paint";
          return;
        case "PE":
          t.penDown = true;
          t.mode = "erase";
          return;
        case "PPT":
          t.penDown = true;
          t.mode = "paint";
          return;
        case "PX":
          t.penDown = true;
          t.mode = "reverse";
          return;
        case "HT":
          t.visible = false;
          yield { kind: "draw" };
          return;
        case "ST":
          t.visible = true;
          yield { kind: "draw" };
          return;
        case "CS":
          t.clearscreen();
          yield { kind: "draw" };
          return;
        case "CLEAN":
          t.clearPixels();
          t.resetBounds();
          yield { kind: "draw" };
          return;
        case "HOME":
          yield* this.goTo(0, 0);
          t.heading = 0;
          yield { kind: "draw" };
          return;
        case "SETXY":
          yield* this.goTo(this.asNum(args[0], "SETXY"), this.asNum(args[1], "SETXY"));
          return;
        case "SETX":
          yield* this.goTo(this.asNum(args[0], "SETX"), t.y);
          return;
        case "SETY":
          yield* this.goTo(t.x, this.asNum(args[0], "SETY"));
          return;
        case "SETH":
          t.heading = normHeading(this.asNum(args[0], "SETH"));
          yield { kind: "draw" };
          return;
        case "SETPC": {
          let n = Math.round(this.asNum(args[0], "SETPC"));
          if (n < 0 || n > 7) throw new LogoError("SETPC DOESN'T LIKE " + fmt(args[0]) + " AS INPUT");
          t.pc = n;
          return;
        }
        case "WRAP":
          t.fence = "wrap";
          return;
        case "WINDOW":
          t.fence = "window";
          return;
        case "FENCE":
          t.fence = "fence";
          return;
        case "WAIT": {
          const n = this.asNum(args[0], "WAIT");
          if (n < 0) throw new LogoError("WAIT DOESN'T LIKE " + fmt(n) + " AS INPUT");
          yield { kind: "wait", ms: (n / 60) * 1000 };
          return;
        }
        case "HELP":
          for (let i = 0; i < HELP_LINES.length; i++) yield { kind: "print", text: HELP_LINES[i] };
          return;
        case "POPS": {
          const names = Object.keys(this.procs);
          yield { kind: "print", text: names.length ? names.join(" ") : "NO PROCEDURES" };
          return;
        }
        case "ERALL":
          this.procs = {};
          yield { kind: "print", text: "ALL PROCEDURES ERASED" };
          return;
        default:
          throw new LogoError("I DON'T KNOW HOW TO " + name);
      }
    }
    *travel(dist) {
      if (!Number.isFinite(dist) || dist === 0) return;
      const t = this.turtle;
      if (!t.penDown) {
        t.forward(dist);
        yield { kind: "draw" };
        return;
      }
      const n = Math.max(1, Math.ceil(Math.abs(dist)));
      const step = dist / n;
      for (let i = 0; i < n; i++) {
        t.forward(step);
        yield { kind: "draw" };
      }
    }
    *goTo(x, y) {
      const t = this.turtle;
      const dx = x - t.x;
      const dy = y - t.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1e-6) {
        t.x = x;
        t.y = y;
        yield { kind: "draw" };
        return;
      }
      const saved = t.heading;
      t.heading = normHeading((Math.atan2(dx, dy) * 180) / Math.PI);
      yield* this.travel(dist);
      t.heading = saved;
      t.x = x;
      t.y = y;
    }
    *callProc(name, args) {
      const proc = this.procs[name];
      if (!proc) throw new LogoError("I DON'T KNOW HOW TO " + name);
      if (args.length < proc.params.length) throw new LogoError(name + " NEEDS MORE INPUTS");
      if (this.stack.length > 400) throw new LogoError("TOO MUCH RECURSION");
      const locals = {};
      for (let i = 0; i < proc.params.length; i++) locals[proc.params[i]] = args[i];
      this.stack.push({ name, locals });
      try {
        yield* this.execStmts(proc.body);
        return undefined;
      } catch (e) {
        if (e instanceof StopSignal) return undefined;
        if (e instanceof OutputSignal) return e.value;
        throw e;
      } finally {
        this.stack.pop();
      }
    }
    *evalExpr(e) {
      switch (e.type) {
        case "num":
          return e.value;
        case "var":
          return this.lookup(e.name);
        case "word":
          return e.value;
        case "neg":
          return -this.asNum(yield* this.evalExpr(e.expr), "MINUS");
        case "binop": {
          const a = yield* this.evalExpr(e.left);
          const b = yield* this.evalExpr(e.right);
          return this.applyOp(e.op, a, b);
        }
        case "list":
          return { kind: "list", items: e.items.slice() };
        case "callfn":
          return yield* this.evalCall(e.name, e.args);
        default:
          throw new LogoError("BAD EXPRESSION");
      }
    }
    *evalCall(name, argExprs) {
      const args = [];
      for (let i = 0; i < argExprs.length; i++) args.push(yield* this.evalExpr(argExprs[i]));
      if (Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) return this.builtinFn(name, args);
      const result = yield* this.callProc(name, args);
      if (result === undefined) throw new LogoError(name + " DIDN'T OUTPUT");
      return result;
    }
    builtinFn(name, args) {
      const num = (i) => this.asNum(args[i], name);
      const t = this.turtle;
      switch (name) {
        case "SIN":
          return Math.sin((num(0) * Math.PI) / 180);
        case "COS":
          return Math.cos((num(0) * Math.PI) / 180);
        case "SQRT": {
          const n = num(0);
          if (n < 0) throw new LogoError("SQRT DOESN'T LIKE " + fmt(n) + " AS INPUT");
          return Math.sqrt(n);
        }
        case "ABS":
          return Math.abs(num(0));
        case "INT":
          return Math.floor(num(0));
        case "ROUND":
          return Math.round(num(0));
        case "RANDOM": {
          const n = num(0);
          if (n <= 0) throw new LogoError("RANDOM DOESN'T LIKE " + fmt(n) + " AS INPUT");
          return Math.floor(Math.random() * Math.floor(n));
        }
        case "REMAINDER": {
          const a = num(0);
          const b = num(1);
          if (b === 0) throw new LogoError("CAN'T DIVIDE BY ZERO");
          return a % b;
        }
        case "POWER":
          return Math.pow(num(0), num(1));
        case "SUM":
          return num(0) + num(1);
        case "DIFFERENCE":
          return num(0) - num(1);
        case "PRODUCT":
          return num(0) * num(1);
        case "QUOTIENT": {
          const b = num(1);
          if (b === 0) throw new LogoError("CAN'T DIVIDE BY ZERO");
          return num(0) / b;
        }
        case "XCOR":
          return t.x;
        case "YCOR":
          return t.y;
        case "HEADING":
          return t.heading;
        case "REPCOUNT":
          return this.rep.length ? this.rep[this.rep.length - 1] : 0;
        case "AND":
          return this.asBool(args[0], "AND") && this.asBool(args[1], "AND");
        case "OR":
          return this.asBool(args[0], "OR") || this.asBool(args[1], "OR");
        case "NOT":
          return !this.asBool(args[0], "NOT");
        case "THING": {
          const w = this.asWord(args[0], "THING");
          return this.lookup(w);
        }
        default:
          throw new LogoError("I DON'T KNOW HOW TO " + name);
      }
    }
    applyOp(op, a, b) {
      if (op === "=") {
        if (typeof a === "number" && typeof b === "number") return a === b || Math.abs(a - b) < 1e-6;
        return a === b;
      }
      const na = this.asNum(a, op);
      const nb = this.asNum(b, op);
      switch (op) {
        case "+":
          return na + nb;
        case "-":
          return na - nb;
        case "*":
          return na * nb;
        case "/":
          if (nb === 0) throw new LogoError("CAN'T DIVIDE BY ZERO");
          return na / nb;
        case "<":
          return na < nb;
        case ">":
          return na > nb;
        case "<=":
          return na <= nb;
        case ">=":
          return na >= nb;
        case "<>":
          return Math.abs(na - nb) >= 1e-6;
        default:
          throw new LogoError("I DON'T KNOW HOW TO " + op);
      }
    }
    lookup(name) {
      for (let i = this.stack.length - 1; i >= 0; i--) {
        if (Object.prototype.hasOwnProperty.call(this.stack[i].locals, name)) return this.stack[i].locals[name];
      }
      if (Object.prototype.hasOwnProperty.call(this.globals, name)) return this.globals[name];
      throw new LogoError(name + " HAS NO VALUE");
    }
    assign(name, value) {
      for (let i = this.stack.length - 1; i >= 0; i--) {
        if (Object.prototype.hasOwnProperty.call(this.stack[i].locals, name)) {
          this.stack[i].locals[name] = value;
          return;
        }
      }
      this.globals[name] = value;
    }
    asNum(v, who) {
      if (typeof v === "number" && Number.isFinite(v)) return v;
      if (typeof v === "boolean") return v ? 1 : 0;
      throw new LogoError(who + " DOESN'T LIKE " + fmt(v) + " AS INPUT");
    }
    asBool(v, who) {
      if (typeof v === "boolean") return v;
      if (typeof v === "number") return v !== 0;
      if (v === "TRUE") return true;
      if (v === "FALSE") return false;
      throw new LogoError(who + " DOESN'T LIKE " + fmt(v) + " AS INPUT");
    }
    asWord(v, who) {
      if (typeof v === "string") return v.toUpperCase();
      throw new LogoError(who + " DOESN'T LIKE " + fmt(v) + " AS INPUT");
    }
    prettyProc(name) {
      const p = this.procs[name];
      if (!p) throw new LogoError("I DON'T KNOW HOW TO " + name);
      const head = "TO " + p.name + (p.params.length ? " :" + p.params.join(" :") : "");
      const lines = [head];
      for (let i = 0; i < p.body.length; i++) lines.push("  " + fmtStmt(p.body[i]));
      lines.push("END");
      return lines.join("\n");
    }
  }

  function fmtExpr(e) {
    if (!e) return "";
    switch (e.type) {
      case "num":
        return fmtNum(e.value);
      case "var":
        return ":" + e.name;
      case "word":
        return '"' + e.value;
      case "neg":
        return "-" + fmtExpr(e.expr);
      case "binop":
        return fmtExpr(e.left) + " " + e.op + " " + fmtExpr(e.right);
      case "list":
        return "[" + e.items.map(fmt).join(" ") + "]";
      case "callfn":
        return e.name + (e.args.length ? " " + e.args.map(fmtExpr).join(" ") : "");
      default:
        return "?";
    }
  }

  function fmtStmt(s) {
    switch (s.type) {
      case "cmd":
        return s.name + (s.args.length ? " " + s.args.map(fmtExpr).join(" ") : "");
      case "repeat":
        return "REPEAT " + fmtExpr(s.count) + " [ " + s.body.map(fmtStmt).join(" ") + " ]";
      case "if":
        return "IF " + fmtExpr(s.cond) + " [ " + s.body.map(fmtStmt).join(" ") + " ]";
      case "ifelse":
        return "IFELSE " + fmtExpr(s.cond) + " [ " + s.thenBody.map(fmtStmt).join(" ") + " ] [ " + s.elseBody.map(fmtStmt).join(" ") + " ]";
      case "make":
        return 'MAKE "' + s.name + " " + fmtExpr(s.expr);
      case "print":
        return "PR " + fmtExpr(s.expr);
      case "call":
        return s.name + (s.args.length ? " " + s.args.map(fmtExpr).join(" ") : "");
      case "stop":
        return "STOP";
      case "output":
        return "OP " + fmtExpr(s.expr);
      default:
        return s.type.toUpperCase();
    }
  }

  function exhaust(machine, source) {
    let gen;
    try {
      gen = machine.start(source);
    } catch (e) {
      return { steps: 0, prints: [], error: e };
    }
    const prints = [];
    let steps = 0;
    while (steps < 2000000) {
      let r;
      try {
        r = gen.next();
      } catch (e) {
        return { steps, prints, error: e };
      }
      if (r.done) return { steps, prints, error: null };
      steps++;
      if (r.value && r.value.kind === "print") {
        String(r.value.text).split("\n").forEach((line) => prints.push(line));
      }
    }
    return { steps, prints, error: new LogoError("TAKING TOO LONG") };
  }

  return {
    METRICS,
    BG,
    PALETTE,
    LogoError,
    tokenize,
    parse,
    Turtle,
    Machine,
    exhaust,
    fmt,
    HELP_LINES,
    canon,
  };
});
