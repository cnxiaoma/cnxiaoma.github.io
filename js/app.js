/* LOGO //e — one screen, one turtle, no page to turn. */
(function () {
  const { METRICS, Machine, Turtle, LogoError, exhaust } = LogoKit;
  const { compose, textRow } = DisplayKit;
  const { EXAMPLES, librarySource } = ExamplesKit;

  const BUDGETS = [0, 1, 2, 4, 6, 10, 16, 28, 48, 96];
  const COLS = METRICS.COLS;

  const canvas = document.getElementById("screen");
  const ctx = canvas.getContext("2d", { alpha: false });
  const monitor = document.getElementById("monitor");
  const live = document.getElementById("live");

  const turtle = new Turtle();
  const machine = new Machine(turtle);
  const booted = exhaust(machine, librarySource());
  if (booted.error) console.error(booted.error);

  let mode = /\bready\b/.test(location.search) ? "split" : "boot";
  let bootUntil = 0;
  let speed = 4;
  let input = "";
  let cursor = 0;
  let blinkOn = true;
  let defining = false;
  let defLines = [];
  let logLines = [
    "WELCOME TO LOGO //e",
    "COMMANDS RUN AS YOU TYPE.",
    "F1-F8 DRAW AN EXAMPLE.",
    "TAB PICKS ONE. ENTER RUNS.",
    "F10 SPEEDS UP. HELP LISTS.",
  ];
  let selected = 0;
  let hover = -1;
  let running = false;
  let gen = null;
  let waitUntil = 0;
  let history = [];
  let histPos = 0;
  let draft = "";
  let statusWord = "READY";

  function pushLog(text) {
    String(text).toUpperCase().split("\n").forEach((part) => {
      const line = part.length ? part : " ";
      for (let i = 0; i < line.length; i += COLS) logLines.push(line.slice(i, i + COLS));
    });
    if (logLines.length > 80) logLines.splice(0, logLines.length - 80);
    live.textContent = logLines.slice(-5).join(" ");
  }

  function beep(freq, dur) {
    try {
      const ac = beep.ac || (beep.ac = new AudioContext());
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "square";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.025, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start(ac.currentTime);
      o.stop(ac.currentTime + dur);
    } catch (e) { /* autoplay or missing audio */ }
  }

  function bootBeep() {
    beep(440, 0.08);
    setTimeout(() => beep(660, 0.1), 90);
  }

  function setBusy(on) {
    running = on;
    monitor.classList.toggle("busy", on);
    if (!on) waitUntil = 0;
  }

  function fail(err) {
    setBusy(false);
    gen = null;
    statusWord = "ERROR";
    pushLog(err && err.message ? err.message : "ERROR");
    beep(150, 0.14);
  }

  function finish() {
    setBusy(false);
    gen = null;
    if (statusWord !== "ERROR") statusWord = defining ? "DEF" : "READY";
  }

  function halt(announce) {
    if (running) {
      setBusy(false);
      gen = null;
      if (announce) pushLog("STOPPED!");
      statusWord = "READY";
      return;
    }
    if (defining) {
      defining = false;
      defLines = [];
      statusWord = "READY";
      pushLog("CANCELLED");
      return;
    }
    input = "";
    cursor = 0;
  }

  function begin(source) {
    try {
      gen = machine.start(source);
    } catch (e) {
      fail(e);
      return;
    }
    statusWord = "BUSY";
    setBusy(true);
  }

  function sourceForExample(index) {
    const ex = EXAMPLES[index];
    const probe = new Turtle();
    const pm = new Machine(probe);
    pm.procs = machine.procs;
    const sim = exhaust(pm, ex.run);
    if (sim.error) return sim.error;
    let ox = 0;
    let oy = 0;
    if (Number.isFinite(probe.minX)) {
      ox = Math.round(-((probe.minX + probe.maxX) / 2));
      oy = Math.round(-((probe.minY + probe.maxY) / 2));
    }
    return "CS PU SETXY " + ox + " " + oy + " SETH 0 PD " + ex.run;
  }

  function runExample(index) {
    if (index < 0 || index >= EXAMPLES.length) return;
    if (running) halt(false);
    if (defining) {
      defining = false;
      defLines = [];
    }
    selected = index;
    const ex = EXAMPLES[index];
    pushLog("? " + ex.name);
    const src = sourceForExample(index);
    if (src instanceof Error) {
      fail(src);
      return;
    }
    begin(src);
  }

  function submitLine() {
    if (running) return;
    const line = input;
    const shown = (defining ? "> " : "? ") + line;
    if (!defining && !line.trim()) {
      runExample(selected);
      return;
    }
    pushLog(shown);
    input = "";
    cursor = 0;
    if (!defining) {
      history.push(line);
      histPos = history.length;
      draft = "";
    }
    if (defining) {
      defLines.push(line);
      if (/^\s*END\s*$/i.test(line)) {
        const src = defLines.join("\n");
        defining = false;
        defLines = [];
        statusWord = "READY";
        begin(src);
      }
      return;
    }
    if (/^\s*TO\b/i.test(line) && !/\bEND\b/i.test(line)) {
      defining = true;
      statusWord = "DEF";
      defLines = [line];
      return;
    }
    begin(line);
  }

  function insertText(text) {
    input = input.slice(0, cursor) + text + input.slice(cursor);
    cursor += text.length;
  }

  function pump(now) {
    if (!running || !gen) return;
    if (waitUntil && now < waitUntil) return;
    const budget = BUDGETS[speed] || 1;
    for (let n = 0; n < budget; n++) {
      let step;
      try {
        step = gen.next();
      } catch (e) {
        fail(e);
        return;
      }
      if (step.done) {
        finish();
        return;
      }
      const value = step.value;
      if (value && value.kind === "print") pushLog(value.text);
      if (value && value.kind === "wait") {
        waitUntil = performance.now() + value.ms;
        return;
      }
    }
  }

  function statusCells() {
    const right = ("SPD " + speed + " " + (running ? "BUSY" : statusWord)).slice(0, 16);
    const left = "APPLE ][ LOGO";
    const gap = Math.max(1, COLS - left.length - right.length);
    return textRow(left + " ".repeat(gap) + right, true);
  }

  function promptCells() {
    if (running) return textRow("  DRAWING...   CTRL-G STOPS", false);
    const prefix = defining ? "> " : "? ";
    const full = prefix + input.toUpperCase();
    let caret = prefix.length + cursor;
    let start = 0;
    if (caret >= COLS - 1) start = caret - (COLS - 2);
    const cells = [];
    for (let i = 0; i < COLS; i++) {
      const ch = full[start + i] || " ";
      const atCaret = blinkOn && start + i === caret;
      cells.push({ ch: ch, inv: atCaret });
    }
    return cells;
  }

  function menuCells(row) {
    const cells = textRow("", false);
    for (let i = 0; i < 4; i++) {
      const index = row * 4 + i;
      const label = EXAMPLES[index].slot.padEnd(10, " ").slice(0, 10).toUpperCase();
      const hot = index === (hover >= 0 ? hover : selected);
      for (let c = 0; c < 10; c++) cells[i * 10 + c] = { ch: label[c], inv: hot };
    }
    return cells;
  }

  function workspaceRows() {
    const visible = logLines.slice(-5);
    while (visible.length < 5) visible.unshift("");
    return [statusCells()]
      .concat(visible.map((line) => textRow(line, false)))
      .concat([promptCells(), menuCells(0), menuCells(1)]);
  }

  function bootRows() {
    const rows = [];
    for (let i = 0; i < METRICS.FULL_ROWS; i++) rows.push(textRow("", false));
    function put(row, text, inv) {
      const t = text.toUpperCase();
      const col = Math.max(0, Math.floor((COLS - t.length) / 2));
      for (let i = 0; i < t.length && col + i < COLS; i++) {
        rows[row][col + i] = { ch: t[i], inv: !!inv };
      }
    }
    put(8, "APPLE ][", false);
    put(11, "LOGO LANGUAGE", false);
    put(14, "PHOSPHOR RESURRECTION", false);
    put(17, "KIROWEEN 2026", false);
    put(22, blinkOn ? "PRESS ANY KEY" : "", false);
    return rows;
  }

  function render() {
    const frame = compose({
      mode: mode === "boot" ? "text" : "split",
      paper: turtle.buf,
      turtle: turtle,
      rows: mode === "boot" ? bootRows() : workspaceRows(),
    });
    ctx.putImageData(new ImageData(frame, METRICS.W, METRICS.H), 0, 0);
  }

  function layout() {
    const tube = document.getElementById("tube");
    const rect = tube.getBoundingClientRect();
    const aspect = METRICS.W / METRICS.H;
    let w;
    let h;
    if (rect.width / Math.max(rect.height, 1) > aspect) {
      h = rect.height;
      w = h * aspect;
    } else {
      w = rect.width;
      h = w / aspect;
    }
    canvas.style.width = Math.max(1, Math.floor(w)) + "px";
    canvas.style.height = Math.max(1, Math.floor(h)) + "px";
  }

  function cellFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((event.clientY - rect.top) * canvas.height) / rect.height;
    return {
      col: Math.floor(x / METRICS.CELL),
      row: Math.floor((y - METRICS.GFX_H) / METRICS.CELL),
      y: y,
    };
  }

  function onKey(event) {
    if (mode === "boot") {
      mode = "split";
      event.preventDefault();
      return;
    }
    const key = event.key;
    if (key >= "F1" && key <= "F8") {
      runExample(Number(key.slice(1)) - 1);
      event.preventDefault();
      return;
    }
    if (key === "F9") {
      speed = Math.max(1, speed - 1);
      event.preventDefault();
      return;
    }
    if (key === "F10") {
      speed = Math.min(9, speed + 1);
      event.preventDefault();
      return;
    }
    if (event.ctrlKey && (key === "g" || key === "G")) {
      halt(true);
      event.preventDefault();
      return;
    }
    if (key === "Escape") {
      halt(true);
      event.preventDefault();
      return;
    }
    if (key === "Tab") {
      selected = (selected + (event.shiftKey ? EXAMPLES.length - 1 : 1)) % EXAMPLES.length;
      event.preventDefault();
      return;
    }
    if (key === "Enter") {
      submitLine();
      event.preventDefault();
      return;
    }
    if (key === "Backspace") {
      if (cursor > 0) {
        input = input.slice(0, cursor - 1) + input.slice(cursor);
        cursor--;
      }
      event.preventDefault();
      return;
    }
    if (key === "Delete") {
      input = input.slice(0, cursor) + input.slice(cursor + 1);
      event.preventDefault();
      return;
    }
    if (key === "ArrowLeft") {
      cursor = Math.max(0, cursor - 1);
      event.preventDefault();
      return;
    }
    if (key === "ArrowRight") {
      cursor = Math.min(input.length, cursor + 1);
      event.preventDefault();
      return;
    }
    if (key === "Home") {
      cursor = 0;
      event.preventDefault();
      return;
    }
    if (key === "End") {
      cursor = input.length;
      event.preventDefault();
      return;
    }
    if (key === "ArrowUp") {
      if (history.length) {
        if (histPos === history.length) draft = input;
        histPos = Math.max(0, histPos - 1);
        input = history[histPos];
        cursor = input.length;
      }
      event.preventDefault();
      return;
    }
    if (key === "ArrowDown") {
      if (histPos < history.length) {
        histPos++;
        input = histPos === history.length ? draft : history[histPos];
        cursor = input.length;
      }
      event.preventDefault();
      return;
    }
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      insertText(key);
      event.preventDefault();
    }
  }

  document.addEventListener("keydown", onKey);
  document.addEventListener("paste", (event) => {
    const text = event.clipboardData && event.clipboardData.getData("text");
    if (!text || mode === "boot") return;
    event.preventDefault();
    if (text.indexOf("\n") !== -1) {
      pushLog("? PASTE");
      begin(text.replace(/\r/g, ""));
      return;
    }
    insertText(text);
  });

  canvas.addEventListener("mousemove", (event) => {
    if (mode === "boot") return;
    const hit = cellFromEvent(event);
    if (hit.y >= METRICS.GFX_H && (hit.row === 7 || hit.row === 8) && hit.col >= 0 && hit.col < COLS) {
      hover = (hit.row - 7) * 4 + Math.floor(hit.col / 10);
    } else hover = -1;
  });
  canvas.addEventListener("mouseleave", () => { hover = -1; });
  canvas.addEventListener("click", (event) => {
    if (mode === "boot") {
      mode = "split";
      return;
    }
    const hit = cellFromEvent(event);
    if (hit.row === 7 || hit.row === 8) {
      const slot = Math.floor(hit.col / 10);
      if (slot >= 0 && slot < 4) runExample((hit.row - 7) * 4 + slot);
    }
  });

  window.addEventListener("resize", layout);

  setInterval(() => { blinkOn = !blinkOn; }, 520);

  function loop(now) {
    if (mode === "boot" && bootUntil && now >= bootUntil) mode = "split";
    pump(now);
    render();
    requestAnimationFrame(loop);
  }

  const demoMatch = /demo=([a-z0-9]+)/i.exec(location.search);
  if (demoMatch) {
    mode = "split";
    const idx = EXAMPLES.findIndex((ex) => ex.name === demoMatch[1].toUpperCase());
    if (idx >= 0) {
      selected = idx;
      const src = sourceForExample(idx);
      if (typeof src === "string") {
        exhaust(machine, src);
        pushLog("? " + EXAMPLES[idx].name);
      }
    }
  }

  layout();
  bootUntil = performance.now() + 1400;
  bootBeep();
  requestAnimationFrame(loop);
})();
