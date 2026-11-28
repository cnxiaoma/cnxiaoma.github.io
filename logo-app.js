/* logo-app.js — 浏览器后端（Canvas 渲染）+ UI + 虚拟文件系统 + 双语 i18n */
(function () {
'use strict';
const { Logo, PALETTE, GROUP_EN, T: CT } = window.LogoCore;
const W = 800, H = 600;
const dpr = Math.min(2, window.devicePixelRatio || 1);
const $ = id => document.getElementById(id);

/* ---------------- i18n ---------------- */
let lang = (window.LOGO_DEFAULT_LANG === 'zh') ? 'zh' : 'en';   // 默认语言来自 config.js
const UI = {
  en: {
    title: 'PC Logo Web · Turtle Graphics', brand: 'PC Logo Web',
    run: '▶ Run', stop: '⏹ Stop', speedLabel: 'Speed', speed0: 'Instant', speed2: 'Fast', speed12: 'Medium', speed60: 'Slow',
    examplesPh: '📚 Examples…', cs: 'Clear', draw: 'Reset', export: 'Export PNG', help: '❓ Help', langBtn: '中文',
    editorHead: 'Program editor', editorHint: 'Ctrl+Enter run · Tab indent · ; comment · ~ continuation',
    editorPh: 'Write Logo code here, e.g.\nREPEAT 4 [FD 100 RT 90]\n\nor define a procedure:\nTO SQ :B\n  REPEAT 4 [FD :B RT 90]\nEND\nSQ 100',
    consoleHead: 'Command / output', consoleHint: 'Type a command + Enter · ↑↓ history',
    cmdPh: 'Type a command, e.g. FD 100 or PR XCOR', fsCmdPh: 'Full graphics: type a command + Enter (SS to go back)',
    pauseMsg: '⏸ Program paused (PAUSE)', resume: 'Resume (CO)', helpTitle: 'Command reference',
    inputTitle: 'Input', inputOk: 'OK', byeTitle: 'BYE · session ended', byeMsg: 'Thanks for using PC Logo Web.', restart: 'Restart',
    welcome: 'PC Logo Web ready. Type commands + Enter, or edit a program and press Run. See Help for all commands.\n',
    busy: '(A program is already running; stop it first.)\n',
    saved: 'Saved {0} (virtual disk {1} + download).\n', savedPic: 'Picture saved as {0} (PNG, virtual disk + download).\n',
    diskSet: 'Current disk set to {0}.\n', deleted: 'Deleted {0}.\n', renamed: 'Renamed {0} → {1}.\n',
    edited: '(Procedure source loaded into editor.)\n',
    dosStub: '(DOS): no DOS environment on the web; notice only.\n', exitStub: 'EXIT: nothing to return from on the web.\n',
    printerStub: 'SETPRINTER: use browser printing (PS) on the web.\n', charPrompt: 'Press any key to input one character',
    statusLine: 'X:{0}  Y:{1}  heading:{2}°  {3}  color:{4}  width:{5}  │ bg:{6}  pattern:{7}  boundary:{8}  turtles:[{9}]',
    helpNote1: 'Syntax: <code>:var</code> reads a variable, <code>"word</code> quotes a word, <code>[ … ]</code> lists, <code>( … )</code> variadic calls / grouping, infix operators <code>+ - * / ^ &lt; &gt; = &lt;= &gt;= &lt;&gt; AND OR</code>, <code>; comment</code>, <code>~ continuation</code>. Procedures: <code>TO name :inputs … END</code>, recursion allowed; <code>OP</code> returns a value, <code>STOP</code> ends a procedure, <code>TOPLEVEL</code> returns to top level. Origin at canvas center, Y up, heading 0° = up, clockwise positive. Unused top-level results are printed automatically.',
    helpNote2: 'Web adaptation: SAVE/LOAD/SAVEPIC/LOADPIC/DIR etc. use a virtual disk (localStorage) plus browser download/upload; SAVEPIC writes PNG; READ/RC/RL/RQ open an input box; PAUSE shows a resume banner; BYE shows an end overlay; (DOS)/EXIT/SETPRINTER are notices; PS uses browser printing. In the reference, RESULT: is a concept note and FM is undocumented (reserved). WAIT 1 = 0.01 s, RANDOM n yields 1..n, LSH divides by 2^b per the reference.',
    helpTh: ['Command', 'Short', 'Syntax', 'Description'],
    editorWelcome: '; Welcome to PC Logo Web!\n; Press Run or Ctrl+Enter to draw a square\nREPEAT 4 [FD 100 RT 90]\n'
  },
  zh: {
    title: 'PC Logo 网页版 · 小海龟画图', brand: 'PC Logo 网页版',
    run: '▶ 运行', stop: '⏹ 停止', speedLabel: '速度', speed0: '瞬间', speed2: '快', speed12: '中', speed60: '慢',
    examplesPh: '📚 示例…', cs: '清屏', draw: '初始化', export: '导出图片', help: '❓ 帮助', langBtn: 'EN',
    editorHead: '程序编辑区', editorHint: 'Ctrl+Enter 运行 · Tab 缩进 · ; 注释 · ~ 续行',
    editorPh: '在此编写 Logo 程序，例如：\nREPEAT 4 [FD 100 RT 90]\n\n或定义过程：\nTO ZFX :B\n  REPEAT 4 [FD :B RT 90]\nEND\nZFX 100',
    consoleHead: '命令 / 输出区', consoleHint: '输入指令回车执行 · ↑↓ 历史',
    cmdPh: '输入指令，如 FD 100 或 PR XCOR', fsCmdPh: '全图形屏：输入指令回车（如 SS 返回）',
    pauseMsg: '⏸ 程序已暂停（PAUSE）', resume: '继续 (CO)', helpTitle: '指令帮助',
    inputTitle: '输入', inputOk: '确定', byeTitle: 'BYE · 会话已结束', byeMsg: '感谢使用 PC Logo 网页版。', restart: '重新开始',
    welcome: 'PC Logo 网页版已就绪。输入指令回车执行，或编辑程序后点「运行」。点「帮助」查看全部指令。\n',
    busy: '（已有程序在运行，请先停止）\n',
    saved: '已保存 {0}（虚拟盘 {1} 并下载）。\n', savedPic: '图形已保存为 {0}（PNG，虚拟盘并下载）。\n',
    diskSet: '当前盘已设为 {0}。\n', deleted: '已删除 {0}。\n', renamed: '已改名 {0} → {1}。\n',
    edited: '（过程源码已载入编辑区）\n',
    dosStub: '(DOS)：网页版无 DOS 环境，此指令仅作提示。\n', exitStub: 'EXIT：网页版无需从 DOS 返回。\n',
    printerStub: 'SETPRINTER：网页版使用浏览器打印（PS）。\n', charPrompt: '按任意键输入一个字符',
    statusLine: 'X:{0}  Y:{1}  方向:{2}°  {3}  色:{4}  宽:{5}  │ 背景:{6}  图案:{7}  边界:{8}  活动海龟:[{9}]',
    helpNote1: '语法：<code>:变量</code> 取值、<code>"字</code> 引用字、<code>[ … ]</code> 表、<code>( … )</code> 变参/分组、中缀运算符 <code>+ - * / ^ &lt; &gt; = &lt;= &gt;= &lt;&gt; AND OR</code>、<code>; 注释</code>、<code>~ 续行</code>。过程用 <code>TO 名 :参数 … END</code> 定义，可递归；<code>OP</code> 返回值、<code>STOP</code> 停止过程、<code>TOPLEVEL</code> 回顶层。坐标原点在画布中心，Y 向上，角度 0° 朝上、顺时针为正。顶层语句的未用结果会自动打印。',
    helpNote2: '网页适配：SAVE/LOAD/SAVEPIC/LOADPIC/DIR 等使用虚拟磁盘（localStorage）并配合浏览器下载/上传；SAVEPIC 输出 PNG；READ/RC/RL/RQ 弹输入框；PAUSE 显示继续横幅；BYE 显示结束遮罩；(DOS)/EXIT/SETPRINTER 为提示；PS 调浏览器打印。词条中 RESULT: 为概念说明、FM 无用法说明（保留指令）。WAIT 1 = 0.01 秒、RANDOM n 取 1..n、LSH 按词条为除以 2^b。',
    helpTh: ['指令', '简写', '用法', '说明'],
    editorWelcome: '; 欢迎使用 PC Logo 网页版！\n; 点「运行」或按 Ctrl+Enter 画一个正方形\nREPEAT 4 [FD 100 RT 90]\n'
  }
};
function t(key, ...args) {
  let s = (UI[lang] && UI[lang][key]) || UI.en[key] || key;
  args.forEach((a, i) => { s = s.split('{' + i + '}').join(String(a)); });
  return s;
}

function parseColor(c) {
  if (c[0] === '#') return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(String(c).replace(/\s/g, ''));
  return m ? [+m[1], +m[2], +m[3]] : [0, 0, 0];
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sx = x => x + W / 2, sy = y => H / 2 - y;

/* ---------------- Canvas 后端 ---------------- */
class CanvasBackend {
  constructor() {
    this.width = W; this.height = H;
    this.bg = $('bgCanvas'); this.draw = $('drawCanvas'); this.tur = $('turtleCanvas');
    for (const cv of [this.bg, this.draw, this.tur]) {
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }
    this.bgCtx = this.bg.getContext('2d');
    this.drawCtx = this.draw.getContext('2d');
    this.turCtx = this.tur.getContext('2d');
    for (const ctx of [this.bgCtx, this.drawCtx, this.turCtx]) ctx.scale(dpr, dpr);
    this.tmp = document.createElement('canvas'); this.tmp.width = W * dpr; this.tmp.height = H * dpr;
    this.tmpCtx = this.tmp.getContext('2d');
    this.logo = null; this.speed = 2; this.paceCount = 0; this.lastOverlay = 0;
    this.setBackground(PALETTE[15], 0);
    this.lines = ['']; this.lineKinds = ['']; this.cur = { row: 0, col: 0 };
    this.inputQueue = []; this._pauseResolve = null;
    this.diskName = 'C';
  }

  /* 绘图原语 */
  line(x0, y0, x1, y1, s) {
    const ctx = this.drawCtx;
    ctx.save();
    ctx.lineWidth = s.width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (s.mode === 'erase') { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = 'rgba(0,0,0,1)'; }
    else if (s.mode === 'reverse') { ctx.globalCompositeOperation = 'xor'; ctx.strokeStyle = s.color; }
    else { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = s.color; }
    ctx.beginPath(); ctx.moveTo(sx(x0), sy(y0)); ctx.lineTo(sx(x1), sy(y1)); ctx.stroke();
    ctx.restore();
  }
  dot(x, y, s) {
    const ctx = this.drawCtx; ctx.save();
    ctx.fillStyle = s.color; ctx.beginPath();
    ctx.arc(sx(x), sy(y), Math.max(0.6, s.width / 2), 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  oval(cx, cy, rx, ry, s) {
    const ctx = this.drawCtx; ctx.save();
    ctx.beginPath(); ctx.ellipse(sx(cx), sy(cy), Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
    if (s.fill) { ctx.fillStyle = s.color; ctx.fill(); } else { ctx.lineWidth = s.width; ctx.strokeStyle = s.color; ctx.stroke(); }
    ctx.restore();
  }
  rect(cx, cy, w, h, s) {
    const ctx = this.drawCtx; ctx.save();
    const x = sx(cx - w / 2), y = sy(cy + h / 2);
    if (s.fill) { ctx.fillStyle = s.color; ctx.fillRect(x, y, w, h); }
    else { ctx.lineWidth = s.width; ctx.strokeStyle = s.color; ctx.strokeRect(x, y, w, h); }
    ctx.restore();
  }
  text(x, y, str, s) {
    const ctx = this.drawCtx; ctx.save();
    ctx.fillStyle = s.color; ctx.font = `${s.size}px "PingFang SC","Microsoft YaHei",sans-serif`;
    ctx.textBaseline = 'middle'; ctx.fillText(str, sx(x), sy(y)); ctx.restore();
  }
  fill(x, y, color) {
    const ctx = this.drawCtx, w = this.draw.width, h = this.draw.height;
    const px = Math.round(sx(x) * dpr), py = Math.round(sy(y) * dpr);
    if (px < 0 || py < 0 || px >= w || py >= h) return;
    const img = ctx.getImageData(0, 0, w, h), d = img.data;
    const i0 = (py * w + px) * 4;
    const tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2], ta = d[i0 + 3];
    const [fr, fg, fb] = parseColor(color);
    if (tr === fr && tg === fg && tb === fb && ta === 255) return;
    const match = i => d[i] === tr && d[i + 1] === tg && d[i + 2] === tb && d[i + 3] === ta;
    const stack = [[px, py]];
    while (stack.length) {
      let [cx, cy] = stack.pop();
      let i = (cy * w + cx) * 4;
      while (cx >= 0 && match(i)) { cx--; i -= 4; }
      cx++; i += 4;
      let up = false, dn = false;
      while (cx < w && match(i)) {
        d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255;
        if (cy > 0) { const u = i - w * 4; if (!up && match(u)) { stack.push([cx, cy - 1]); up = true; } else if (up && !match(u)) up = false; }
        if (cy < h - 1) { const v = i + w * 4; if (!dn && match(v)) { stack.push([cx, cy + 1]); dn = true; } else if (dn && !match(v)) dn = false; }
        cx++; i += 4;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  clearDraw() { this.drawCtx.clearRect(0, 0, W, H); }

  setBackground(rgb, pattern) {
    const ctx = this.bgCtx;
    ctx.save(); ctx.fillStyle = rgb; ctx.fillRect(0, 0, W, H);
    if (pattern > 0) {
      const tile = this.makeTile(pattern, rgb);
      ctx.fillStyle = ctx.createPattern(tile, 'repeat'); ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }
  makeTile(n, rgb) {
    const [r, g, b] = parseColor(rgb);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const ink = lum > 128 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.18)';
    const c2 = document.createElement('canvas'); c2.width = 16; c2.height = 16;
    const c = c2.getContext('2d'); c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 1;
    const line = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    switch (n) {
      case 1: c.fillRect(3, 3, 2, 2); c.fillRect(11, 11, 2, 2); break;
      case 2: line(0, 4, 16, 4); line(0, 12, 16, 12); break;
      case 3: line(4, 0, 4, 16); line(12, 0, 12, 16); break;
      case 4: line(0, 16, 16, 0); break;
      case 5: line(0, 0, 16, 16); break;
      case 6: line(0, 8, 16, 8); line(8, 0, 8, 16); break;
      case 7: line(0, 16, 16, 0); line(0, 0, 16, 16); break;
      case 8: line(0, 4, 16, 4); line(0, 12, 16, 12); line(4, 4, 4, 12); line(12, 12, 12, 16); line(12, 0, 12, 4); break;
      case 9: c.beginPath(); c.arc(8, 8, 4, 0, Math.PI * 2); c.stroke(); break;
      case 10: line(0, 12, 4, 4); line(4, 4, 8, 12); line(8, 12, 12, 4); line(12, 4, 16, 12); break;
      case 11: c.fillRect(0, 0, 8, 8); c.fillRect(8, 8, 8, 8); break;
    }
    return c2;
  }

  composite() {
    const c = this.tmpCtx;
    c.clearRect(0, 0, this.tmp.width, this.tmp.height);
    c.drawImage(this.bg, 0, 0); c.drawImage(this.draw, 0, 0);
    return this.tmp;
  }
  readPixel(x, y) {
    this.composite();
    const px = Math.round(sx(x) * dpr), py = Math.round(sy(y) * dpr);
    const d = this.tmpCtx.getImageData(Math.max(0, Math.min(this.tmp.width - 1, px)), Math.max(0, Math.min(this.tmp.height - 1, py)), 1, 1).data;
    return { r: d[0], g: d[1], b: d[2] };
  }
  capture() { this.composite(); return this.tmp.toDataURL('image/png'); }
  drawPicture(url) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const ctx = this.drawCtx;
        const scale = Math.min(W / img.width, H / img.height, 1);
        const w = img.width * scale, h = img.height * scale;
        ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); res();
      };
      img.onerror = () => rej(new Error('picture load failed'));
      img.src = url;
    });
  }

  /* 海龟层 + 状态栏 + 动画节拍 */
  drawTurtles() {
    const ctx = this.turCtx; ctx.clearRect(0, 0, W, H);
    if (!this.logo) return;
    for (const id of this.logo.active) {
      const turt = this.logo.turtle(id);
      if (!turt.visible) continue;
      ctx.save(); ctx.translate(sx(turt.x), sy(turt.y)); ctx.rotate(turt.h * Math.PI / 180);
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(-7, 8); ctx.lineTo(0, 4); ctx.lineTo(7, 8); ctx.closePath();
      ctx.fillStyle = 'rgba(0,150,80,0.85)'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#004d2a'; ctx.stroke();
      ctx.restore();
      if (id > 0) { ctx.fillStyle = '#004d2a'; ctx.font = '10px monospace'; ctx.fillText(String(id), sx(turt.x) + 9, sy(turt.y) - 9); }
    }
  }
  statusBar() {
    if (!this.logo) return;
    const tt = this.logo.first(); const f = n => this.logo.formatNumber(n);
    const pen = CT('pen' + tt.pen[0].toUpperCase() + tt.pen.slice(1));
    $('statusBar').textContent = t('statusLine', f(tt.x), f(tt.y), f(tt.h), pen, tt.colorCode < 0 ? 'RGB' : tt.colorCode, tt.width, this.logo.bgCode, this.logo.pattern, this.logo.boundary.toUpperCase(), this.logo.active.join(' '));
  }
  async pace() {
    this.paceCount++;
    const now = performance.now();
    if (now - this.lastOverlay > 16) { this.drawTurtles(); this.statusBar(); this.lastOverlay = now; }
    if (this.speed > 0) await sleep(this.speed);
    else if (this.paceCount % 400 === 0) await sleep(0);
  }

  /* 控制台（字符光标模型 + 按 kind 着色） */
  write(str, kind) {
    for (const ch of str) {
      if (ch === '\n') { this.cur.row++; this.cur.col = 0; if (this.lines.length <= this.cur.row) { this.lines.push(''); this.lineKinds.push(kind || ''); } }
      else {
        while (this.lines.length <= this.cur.row) { this.lines.push(''); this.lineKinds.push(kind || ''); }
        let ln = this.lines[this.cur.row];
        if (ln.length < this.cur.col) ln = ln.padEnd(this.cur.col, ' ');
        this.lines[this.cur.row] = ln.slice(0, this.cur.col) + ch + ln.slice(this.cur.col + 1);
        if (kind) this.lineKinds[this.cur.row] = kind;
        this.cur.col++;
      }
    }
    if (this.lines.length > 2000) { this.lines = this.lines.slice(-1500); this.lineKinds = this.lineKinds.slice(-1500); }
    this.renderConsole();
  }
  renderConsole() {
    const el = $('console');
    el.innerHTML = this.lines.map((ln, i) => {
      const esc = ln.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const cls = { error: 'err', warn: 'warn', cmd: 'cmd', info: 'info', value: 'value' }[this.lineKinds[i]] || '';
      return cls ? `<span class="${cls}">${esc}</span>` : esc;
    }).join('\n');
    el.scrollTop = el.scrollHeight;
  }
  output(s, kind) { this.write(s, kind); }
  clearText() { this.lines = ['']; this.lineKinds = ['']; this.cur = { row: 0, col: 0 }; this.renderConsole(); }
  setCursor(c, r) { this.cur = { row: r, col: c }; while (this.lines.length <= r) { this.lines.push(''); this.lineKinds.push(''); } }

  /* 输入 */
  keyPressed() { return this.inputQueue.length > 0; }
  inputLine(prompt) {
    if (this.inputQueue.length) return Promise.resolve(this.inputQueue.shift());
    return this.askInput(prompt, false);
  }
  inputChar() {
    if (this.inputQueue.length) { const s = this.inputQueue[0]; this.inputQueue[0] = s.slice(1); if (!this.inputQueue[0]) this.inputQueue.shift(); return Promise.resolve(s[0]); }
    return this.askInput(t('charPrompt'), true);
  }
  askInput(prompt, charMode) {
    return new Promise(res => {
      $('inputPrompt').textContent = prompt;
      $('inputTitle').textContent = charMode ? 'READCHAR' : t('inputTitle');
      const field = $('inputField'); field.value = '';
      $('inputModal').classList.remove('hidden'); field.focus();
      const done = val => { $('inputModal').classList.add('hidden'); field.removeEventListener('keydown', onKey); $('inputOk').removeEventListener('click', onOk); res(val); };
      const onOk = () => { const v = field.value; if (charMode) done(v[0] || '\n'); else { this.inputQueue.push(v); done(this.inputQueue.shift()); } };
      const onKey = e => { if (charMode) { e.preventDefault(); done(e.key.length === 1 ? e.key : '\n'); } else if (e.key === 'Enter') { e.preventDefault(); onOk(); } };
      $('inputOk').addEventListener('click', onOk); field.addEventListener('keydown', onKey);
    });
  }

  /* 暂停 / 等待 */
  pause() { this.drawTurtles(); this.statusBar(); $('pauseBanner').classList.remove('hidden'); return new Promise(res => { this._pauseResolve = res; }); }
  resume() { $('pauseBanner').classList.add('hidden'); if (this._pauseResolve) { const r = this._pauseResolve; this._pauseResolve = null; r(); } }
  wait(ms) { return sleep(ms); }

  setScreenMode(m) { $('layout').className = 'mode-' + m; }

  /* 虚拟文件系统 */
  key(name) { return `pclogo.fs.${this.diskName}:${String(name).toUpperCase()}`; }
  download(name, href) { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  async saveFile(name, content) {
    localStorage.setItem(this.key(name), content);
    const blob = new Blob([content], { type: 'text/plain' });
    this.download(name, URL.createObjectURL(blob));
    this.output(t('saved', name, this.diskName), 'info');
  }
  loadFile(name) {
    const v = localStorage.getItem(this.key(name));
    if (v !== null) return Promise.resolve(v);
    return this.pickFile('filePicker', '.lgo,.logo,.txt', 'text');
  }
  async savePic(name, url) {
    localStorage.setItem(this.key(name), url);
    const nm = /\.(png|pcx)$/i.test(name) ? name : name + '.png';
    this.download(nm, url);
    this.output(t('savedPic', nm), 'info');
  }
  loadPic(name) {
    const v = localStorage.getItem(this.key(name));
    if (v !== null && v.startsWith('data:')) return Promise.resolve(v);
    return this.pickFile('picPicker', 'image/*', 'dataurl');
  }
  pickFile(pickerId, accept, mode) {
    return new Promise(res => {
      const picker = $(pickerId); picker.accept = accept; picker.value = '';
      const onchange = () => {
        const f = picker.files[0]; picker.removeEventListener('change', onchange);
        if (!f) { res(null); return; }
        const rd = new FileReader();
        rd.onload = () => res(rd.result);
        if (mode === 'text') rd.readAsText(f); else rd.readAsDataURL(f);
      };
      picker.addEventListener('change', onchange); picker.click();
    });
  }
  dirList(pat) {
    const re = new RegExp('^' + String(pat).toUpperCase().replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
    const pre = `pclogo.fs.${this.diskName}:`; const out = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(pre)) { const nm = k.slice(pre.length); if (re.test(nm)) out.push(nm); } }
    return out.sort();
  }
  disk() { return this.diskName; }
  setDisk(d) { this.diskName = d; this.output(t('diskSet', d), 'info'); }
  deleteFile(name) { if (localStorage.getItem(this.key(name)) !== null) { localStorage.removeItem(this.key(name)); this.output(t('deleted', name), 'info'); } else this.output(CT('noFile', name) + '\n', 'warn'); }
  renameFile(a, b) { const v = localStorage.getItem(this.key(a)); if (v === null) { this.output(CT('noFile', a) + '\n', 'warn'); return; } localStorage.removeItem(this.key(a)); localStorage.setItem(this.key(b), v); this.output(t('renamed', a, b), 'info'); }
  readFile(name) { return Promise.resolve(localStorage.getItem(this.key(name))); }

  /* 环境交互 */
  editSource(src) { $('editor').value = src; $('editor').focus(); this.output(t('edited'), 'info'); }
  bye() { $('byeOverlay').classList.remove('hidden'); }
  dosStub() { this.output(t('dosStub'), 'info'); }
  exitStub() { this.output(t('exitStub'), 'info'); }
  setPrinterStub() { this.output(t('printerStub'), 'info'); }
  printScreen() { window.print(); }
}

/* ---------------- 启动与 UI ---------------- */
const backend = new CanvasBackend();
const logo = new Logo(backend);
logo.setLang(lang);
backend.logo = logo;

let running = false;
async function runProgram(src, echo) {
  if (running) { backend.output(t('busy'), 'warn'); return; }
  running = true; $('btnRun').disabled = true;
  try { if (echo) backend.output('? ' + src + '\n', 'cmd'); await logo.run(src); }
  finally { running = false; $('btnRun').disabled = false; backend.drawTurtles(); backend.statusBar(); }
}

function buildExamples() {
  const sel = $('examples');
  sel.innerHTML = '';
  const ph = document.createElement('option'); ph.value = ''; ph.textContent = t('examplesPh'); sel.appendChild(ph);
  for (const ex of window.EXAMPLES) { const o = document.createElement('option'); o.value = ex.name; o.textContent = lang === 'en' ? ex.en : ex.name; sel.appendChild(o); }
}

function buildHelp() {
  const groups = {};
  for (const e of logo.helpEntries) { (groups[e.group] = groups[e.group] || []).push(e); }
  const th = t('helpTh');
  let html = `<div class="note">${t('helpNote1')}</div><div class="note">${t('helpNote2')}</div>`;
  for (const g of Object.keys(groups)) {
    html += `<h3>${lang === 'en' ? (GROUP_EN[g] || g) : g}</h3><table><tr><th>${th[0]}</th><th>${th[1]}</th><th>${th[2]}</th><th>${th[3]}</th></tr>`;
    for (const e of groups[g]) {
      const syn = (lang === 'en' ? e.enSyn : e.syntax).replace(/</g, '&lt;');
      const desc = lang === 'en' ? e.enDesc : e.desc;
      html += `<tr><td class="cmd">${e.name}</td><td>${e.aliases.join(' ') || '—'}</td><td class="syn">${syn}</td><td>${desc}</td></tr>`;
    }
    html += '</table>';
  }
  $('helpBody').innerHTML = html;
}

function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  $('btnLang').textContent = t('langBtn');
  buildExamples();
  backend.statusBar(); backend.drawTurtles();
  if (!$('helpModal').classList.contains('hidden')) buildHelp();
}

$('btnLang').addEventListener('click', () => {
  lang = lang === 'en' ? 'zh' : 'en';
  logo.setLang(lang);
  applyLang();
});
$('btnRun').addEventListener('click', () => runProgram($('editor').value, false));
$('btnStop').addEventListener('click', () => { logo.requestStop(); backend.resume(); });
$('btnResume').addEventListener('click', () => backend.resume());
$('btnRestart').addEventListener('click', () => location.reload());
$('speed').addEventListener('change', e => { backend.speed = +e.target.value; });
$('btnCS').addEventListener('click', () => runProgram('CS', true));
$('btnDRAW').addEventListener('click', () => runProgram('DRAW', true));
$('btnExport').addEventListener('click', () => { backend.download('logo-picture.png', backend.capture()); });
$('examples').addEventListener('change', e => {
  const ex = window.EXAMPLES.find(x => x.name === e.target.value);
  if (ex) { $('editor').value = ex.code; runProgram(ex.code, false); }
  e.target.value = '';
});

const history = []; let histIdx = -1;
function bindCmd(input) {
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const v = input.value.trim(); if (!v) return; history.push(v); histIdx = history.length; input.value = ''; runProgram(v, true); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (histIdx > 0) { histIdx--; input.value = history[histIdx]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (histIdx < history.length - 1) { histIdx++; input.value = history[histIdx]; } else { histIdx = history.length; input.value = ''; } }
  });
}
bindCmd($('cmdInput')); bindCmd($('cmdInputFs'));

$('editor').addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runProgram($('editor').value, false); }
  else if (e.key === 'Tab') { e.preventDefault(); const el = e.target, s = el.selectionStart; el.value = el.value.slice(0, s) + '  ' + el.value.slice(el.selectionEnd); el.selectionStart = el.selectionEnd = s + 2; }
});

$('btnHelp').addEventListener('click', () => { buildHelp(); $('helpModal').classList.remove('hidden'); });
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => $(b.dataset.close).classList.add('hidden')));
$('helpModal').addEventListener('click', e => { if (e.target === $('helpModal')) $('helpModal').classList.add('hidden'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('helpModal').classList.add('hidden'); });

/* 初始 */
applyLang();
$('editor').value = t('editorWelcome');
backend.output(t('welcome'), 'info');
backend.drawTurtles(); backend.statusBar();
})();