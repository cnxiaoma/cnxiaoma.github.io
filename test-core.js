/* test-core.js — PC Logo 核心单元测试（Node，mock 后端） */
'use strict';
const assert = require('assert');
const { Logo, PALETTE } = require('./logo-core.js');

class MockBackend {
  constructor() {
    this.width = 800; this.height = 600;
    this.ops = []; this.out = []; this.waits = []; this.screen = 'ss';
    this.bgCalls = []; this.clears = 0; this.textClears = 0; this.cursor = null;
    this.inputs = []; this.inputChars = []; this.paused = 0; this.resumed = 0;
    this.files = {}; this._disk = 'C'; this.edited = null; this.byeCount = 0;
    this.pixel = { r: 255, g: 255, b: 255 }; this.saved = []; this.loaded = [];
    this.paces = 0;
  }
  line(x0, y0, x1, y1, s) { this.ops.push({ op: 'line', x0, y0, x1, y1, ...s }); }
  dot(x, y, s) { this.ops.push({ op: 'dot', x, y, ...s }); }
  oval(cx, cy, rx, ry, s) { this.ops.push({ op: 'oval', cx, cy, rx, ry, ...s }); }
  rect(cx, cy, w, h, s) { this.ops.push({ op: 'rect', cx, cy, w, h, ...s }); }
  fill(x, y, color) { this.ops.push({ op: 'fill', x, y, color }); }
  text(x, y, str, s) { this.ops.push({ op: 'text', x, y, str, ...s }); }
  clearDraw() { this.clears++; }
  setBackground(rgb, pattern) { this.bgCalls.push({ rgb, pattern }); }
  readPixel() { return this.pixel; }
  setScreenMode(m) { this.screen = m; }
  output(s) { this.out.push(s); }
  clearText() { this.textClears++; this.out = []; }
  setCursor(c, r) { this.cursor = [c, r]; }
  async inputLine() { return this.inputs.shift() || ''; }
  async inputChar() { return this.inputChars.shift() || 'x'; }
  keyPressed() { return this.inputs.length > 0; }
  async pause() { this.paused++; }
  resume() { this.resumed++; }
  async wait(ms) { this.waits.push(ms); }
  async pace() { this.paces++; }
  async saveFile(name, content) { this.files[name.toUpperCase()] = content; this.saved.push(name); }
  async loadFile(name) { return this.files[name.toUpperCase()] !== undefined ? this.files[name.toUpperCase()] : null; }
  async savePic(name, url) { this.saved.push(name); this.files[name.toUpperCase()] = url; }
  async loadPic(name) { return this.files[name.toUpperCase()] || null; }
  async drawPicture() {}
  capture() { return 'data:image/png;base64,TEST'; }
  dirList(pat) { const re = new RegExp('^' + pat.toUpperCase().replace(/[.]/g, '\\.').replace(/\*/g, '.*') + '$'); return Object.keys(this.files).filter(f => re.test(f)); }
  disk() { return this._disk; }
  setDisk(d) { this._disk = d; }
  deleteFile(name) { delete this.files[name.toUpperCase()]; }
  renameFile(a, b) { const v = this.files[a.toUpperCase()]; delete this.files[a.toUpperCase()]; if (v !== undefined) this.files[b.toUpperCase()] = v; }
  async readFile(name) { return this.files[name.toUpperCase()] !== undefined ? this.files[name.toUpperCase()] : null; }
  editSource(src) { this.edited = src; }
  bye() { this.byeCount++; }
  dosStub() { this.out.push('DOS stub\n'); }
  exitStub() { this.out.push('EXIT stub\n'); }
  printScreen() { this.out.push('PS\n'); }
  setPrinterStub() { this.out.push('PRINTER stub\n'); }
}

function fresh() { const b = new MockBackend(); return { b, logo: new Logo(b) }; }
async function run(src, ctx) { const c = ctx || fresh(); await c.logo.run(src); return c; }
const text = c => c.b.out.join('');
const lines = c => c.b.ops.filter(o => o.op === 'line');
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

let passed = 0, failed = 0; const failures = [];
async function test(name, fn) {
  try { await fn(); passed++; console.log('  ✓ ' + name); }
  catch (e) { failed++; failures.push({ name, e }); console.log('  ✗ ' + name + '  →  ' + e.message); }
}

(async () => {
  console.log('— 绘图基础 —');
  await test('FD 100 画线并移动', async () => {
    const c = await run('FD 100');
    assert.strictEqual(lines(c).length, 1);
    const l = lines(c)[0];
    assert(near(l.x0, 0) && near(l.y0, 0) && near(l.x1, 0) && near(l.y1, 100));
    assert(near(c.logo.first().y, 100));
  });
  await test('REPEAT 4 [FD 100 RT 90] 正方形', async () => {
    const c = await run('REPEAT 4 [FD 100 RT 90]');
    assert.strictEqual(lines(c).length, 4);
    assert(near(c.logo.first().x, 0) && near(c.logo.first().y, 0));
    assert(near(c.logo.first().h, 0));
  });
  await test('BK / LT', async () => {
    const c = await run('BK 50 LT 90');
    assert(near(c.logo.first().y, -50)); assert(near(c.logo.first().h, 270));
  });
  await test('PU 移动不画线，PD 恢复', async () => {
    const c = await run('PU FD 100 PD FD 50');
    assert.strictEqual(lines(c).length, 1);
    assert(near(lines(c)[0].y0, 100) && near(lines(c)[0].y1, 150));
  });
  await test('PE 笔擦 / PX 反笔 / PP 恢复', async () => {
    const c = await run('PE FD 10');
    assert.strictEqual(lines(c)[0].mode, 'erase');
    const c2 = await run('PX FD 10');
    assert.strictEqual(lines(c2)[0].mode, 'reverse');
    const c3 = await run('PE PP FD 10');
    assert.strictEqual(lines(c3)[0].mode, 'down');
  });
  await test('HT / ST', async () => {
    const c = await run('HT'); assert.strictEqual(c.logo.first().visible, false);
    await c.logo.run('ST'); assert.strictEqual(c.logo.first().visible, true);
  });
  await test('SETPC / SETBG / SETW', async () => {
    const c = await run('SETPC 9 SETBG 15 SETW 3 FD 10');
    assert.strictEqual(c.logo.first().color, PALETTE[9]);
    assert.strictEqual(c.logo.bgCode, 15);
    assert.strictEqual(lines(c)[0].width, 3);
  });
  await test('SETPC [r g b]', async () => {
    const c = await run('SETPC [255 128 0] FD 5');
    assert.strictEqual(lines(c)[0].color, 'rgb(255,128,0)');
  });
  await test('SETXY / SETX / SETY / SETH', async () => {
    const c = await run('SETXY 100 100');
    assert(near(c.logo.first().x, 100) && near(c.logo.first().y, 100));
    await c.logo.run('SETX 0'); assert(near(c.logo.first().x, 0) && near(c.logo.first().y, 100));
    await c.logo.run('SETY 0'); assert(near(c.logo.first().y, 0));
    await c.logo.run('SETH 90 FD 100'); assert(near(c.logo.first().x, 100) && near(c.logo.first().h, 90));
  });
  await test('XCOR / YCOR / GETXY / HEADING 输出', async () => {
    const c = await run('SETXY 30 40 SETH 90 PR XCOR PR YCOR SHOW GETXY PR HEADING');
    assert(text(c).includes('30')); assert(text(c).includes('40'));
    assert(text(c).includes('[30 40]')); assert(text(c).includes('90'));
  });
  await test('HOME 回原点方向归零', async () => {
    const c = await run('FD 100 RT 90 HOME');
    assert(near(c.logo.first().x, 0) && near(c.logo.first().y, 0) && near(c.logo.first().h, 0));
  });
  await test('CS 清屏回原点 / CLEAN 仅清图 / DRAW 初始化', async () => {
    const c = await run('SETPC 4 FD 100 CS');
    assert.strictEqual(c.b.clears, 1); assert(near(c.logo.first().y, 0));
    assert.strictEqual(c.logo.first().colorCode, 4); // 笔色不变
    const c2 = await run('FD 100 CLEAN');
    assert(near(c2.logo.first().y, 100));
    const c3 = await run('SETPC 4 SETBG 2 FD 100 DRAW');
    assert.strictEqual(c3.logo.bgCode, 15); assert.strictEqual(c3.logo.first().colorCode, 0);
    assert(near(c3.logo.first().y, 0));
  });
  await test('STAMPOVAL / STAMPRECT 及填充变参', async () => {
    const c = await run('STAMPOVAL 100 50');
    const o = c.b.ops.find(o => o.op === 'oval');
    assert(o && near(o.rx, 100) && near(o.ry, 50) && !o.fill);
    const c2 = await run('(STAMPRECT 50 100 "TRUE)');
    const r = c2.b.ops.find(o => o.op === 'rect');
    assert(r && near(r.w, 50) && near(r.h, 100) && r.fill === true);
    const c3 = await run('(STAMPOVAL 30 30 "TRUE)');
    assert(c3.b.ops.find(o => o.op === 'oval').fill === true);
  });
  await test('DOT / FILL / TT', async () => {
    const c = await run('DOT [10 20] FILL TT "你好');
    assert(c.b.ops.find(o => o.op === 'dot' && o.x === 10 && o.y === 20));
    assert(c.b.ops.find(o => o.op === 'fill'));
    assert(c.b.ops.find(o => o.op === 'text' && o.str === '你好'));
  });

  console.log('— 边界模式 —');
  await test('WRAP 环绕：FD 700 跨边切分', async () => {
    const c = await run('FD 700');
    assert(near(c.logo.first().y, 100));
    assert.strictEqual(lines(c).length, 2);
  });
  await test('WRAP 斜向跨角', async () => {
    const c = await run('SETH 45 FD 1000');
    assert(lines(c).length >= 2);
    assert(Math.abs(c.logo.first().x) <= 400 && Math.abs(c.logo.first().y) <= 300);
  });
  await test('FENCE 撞栏报错并停在边上', async () => {
    const c = await run('FENCE FD 1000');
    assert(text(c).includes('围栏'));
    assert(near(c.logo.first().y, 300));
  });
  await test('WINDOW 穿透无界', async () => {
    const c = await run('WINDOW FD 1000');
    assert(near(c.logo.first().y, 1000));
    assert.strictEqual(lines(c).length, 1);
  });

  console.log('— 数值计算 —');
  await test('SUM / PRODUCT / 变参', async () => {
    const c = await run('PR SUM 1 2 PR (SUM 1 2 3 4) PR PRODUCT 2 3 PR (PRODUCT 2 3 4)');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['3', '10', '6', '24']);
  });
  await test('QUOTIENT / REMAINDER / INT / ROUND', async () => {
    const c = await run('PR QUOTIENT 7 2 PR REMAINDER -7 2 PR INT -3.7 PR ROUND 2.5');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['3', '-1', '-3', '3']);
  });
  await test('SQRT / ABS / EXP / LOG / SIN / COS', async () => {
    const c = await run('PR SQRT 4 PR ABS -5 PR EXP 0 PR LOG 1 PR SIN 90 PR COS 0');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['2', '5', '1', '0', '1', '1']);
  });
  await test('LSH 按词条：160 3 = 20；负数左移', async () => {
    const c = await run('PR LSH 160 3 PR LSH 5 -2');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['20', '20']);
  });
  await test('RANDOM 范围 1..n', async () => {
    const c = fresh();
    for (let i = 0; i < 200; i++) { await c.logo.run('MAKE "r RANDOM 100'); const r = c.logo.globals.get('R'); assert(r >= 1 && r <= 100 && Number.isInteger(r)); }
  });
  await test('PI / PRECISION', async () => {
    const c = await run('PR PI PRECISION 4 PR PI PR 1 / 3');
    const out = text(c).trim().split('\n');
    assert.strictEqual(out[0], '3.14'); assert.strictEqual(out[1], '3.1416'); assert.strictEqual(out[2], '0.3333');
  });
  await test('中缀运算符与优先级', async () => {
    const c = await run('PR 1 + 2 * 3 PR (1 + 2) * 3 PR 2 ^ 3 ^ 2 PR 10 - 4 - 3 PR -5 + 2');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['7', '9', '512', '3', '-3']);
  });
  await test('比较与逻辑', async () => {
    const c = await run('PR 3 > 2 PR 2 = 2 PR 1 <> 2 PR AND TRUE FALSE PR OR TRUE FALSE PR NOT TRUE');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['TRUE', 'TRUE', 'TRUE', 'FALSE', 'TRUE', 'FALSE']);
  });
  await test('TRUE / FALSE 常量', async () => {
    const c = await run('MAKE "a TRUE PR :a PR FALSE');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['TRUE', 'FALSE']);
  });

  console.log('— 变量与过程 —');
  await test('MAKE / :变量 / THING', async () => {
    const c = await run('MAKE "x 5 PR :x PR THING "x MAKE "x :x + 1 PR :x');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['5', '5', '6']);
  });
  await test('TO…END 带参数', async () => {
    const c = await run('TO SQ :s REPEAT 4 [FD :s RT 90] END REPEAT 2 [SQ 50]');
    assert.strictEqual(lines(c).length, 8);
  });
  await test('递归 + OUTPUT：阶乘', async () => {
    const c = await run('TO FACT :n IF :n < 2 [OP 1] OP :n * FACT :n - 1 END PR FACT 5');
    assert.strictEqual(text(c).trim(), '120');
  });
  await test('前向引用（两遍执行）', async () => {
    const c = await run('PR LATER TO LATER OP 7 END');
    assert.strictEqual(text(c).trim(), '7');
  });
  await test('STOP 停止当前过程', async () => {
    const c = await run('TO S FD 10 STOP FD 999 END S');
    assert.strictEqual(lines(c).length, 1);
  });
  await test('TOPLEVEL 停止全部', async () => {
    const c = await run('FD 10 TOPLEVEL FD 999');
    assert.strictEqual(lines(c).length, 1);
  });
  await test('LOCAL 局部变量', async () => {
    const c = await run('MAKE "x 1 TO P LOCAL "x MAKE "x 99 PR :x END P PR :x');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['99', '1']);
  });
  await test('DEFINE / RUN / GO', async () => {
    const c = await run('DEFINE "foo [[] [PR 9]] RUN [foo] GO "foo');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['9', '9']);
  });
  await test('RUN 保留引号语义 [PR "HI]', async () => {
    const c = await run('RUN [PR "HI]');
    assert.strictEqual(text(c).trim(), 'HI');
  });
  await test('POTS / PO / POPS / ER', async () => {
    const c = await run('TO A FD 1 END TO B FD 2 END POTS PO "A');
    assert(text(c).includes('A')); assert(text(c).includes('TO A'));
    await c.logo.run('ER "A POTS');
    const c2 = await run('TO A FD 1 END ER ALL POTS');
    assert(text(c2).includes('无过程'));
  });
  await test('EDIT 载入源码', async () => {
    const c = await run('TO A FD 1 END EDIT "A');
    assert(c.b.edited && c.b.edited.includes('TO A'));
  });

  console.log('— 控制流 —');
  await test('IF / THEN / ELSE', async () => {
    const c = await run('IF TRUE [PR "yes] IF FALSE [PR "no] ELSE [PR "else] IF TRUE THEN [PR "then] ELSE [PR "x]');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['yes', 'else', 'then']);
  });
  await test('IFELSE / TEST / IFT / IFF', async () => {
    const c = await run('IFELSE 1 < 2 [PR "lt] [PR "ge] TEST 10 > 90 IFT [PR "t] IFF [PR "f]');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['lt', 'f']);
  });
  await test('WHILE 循环', async () => {
    const c = await run('MAKE "i 0 WHILE [:i < 3] [MAKE "i :i + 1] PR :i');
    assert.strictEqual(text(c).trim(), '3');
  });
  await test('FOR 循环（含步长）', async () => {
    const c = await run('FOR "i 1 5 [PR :i] (FOR "i 1 10 [PR :i] 3)');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['1', '2', '3', '4', '5', '1', '4', '7', '10']);
  });
  await test('REPEAT 嵌套', async () => {
    const c = await run('REPEAT 3 [REPEAT 4 [FD 10 RT 90] RT 120]');
    assert.strictEqual(lines(c).length, 12);
  });
  await test('WAIT 计时（n×10ms）', async () => {
    const c = await run('WAIT 5');
    assert.deepStrictEqual(c.b.waits, [50]);
  });
  await test('PAUSE / CO', async () => {
    const c = await run('PAUSE CO');
    assert.strictEqual(c.b.paused, 1); assert.strictEqual(c.b.resumed, 1);
  });
  await test('BYE / (DOS) / EXIT / FM', async () => {
    const c = await run('BYE'); assert.strictEqual(c.b.byeCount, 1);
    const c2 = await run('(DOS) EXIT FM');
    assert(text(c2).includes('DOS stub')); assert(text(c2).includes('EXIT stub')); assert(text(c2).includes('FM'));
  });

  console.log('— 字表处理 —');
  await test('FIRST / LAST / BF / BL', async () => {
    const c = await run('PR FIRST "HELLO PR LAST "HELLO PR BF "HELLO PR BL "HELLO PR FIRST [a b c] PR LAST [a b c]');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['H', 'O', 'ELLO', 'HELL', 'a', 'c']);
  });
  await test('COUNT / ITEM / EMPTY?', async () => {
    const c = await run('PR COUNT "12fd43g PR COUNT [a b c] PR ITEM 2 [a b c] PR EMPTY? "" PR EMPTY? [a]');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['7', '3', 'b', 'TRUE', 'FALSE']);
  });
  await test('WORD / SE / FPUT / LPUT / LIST', async () => {
    const c = await run('PR WORD "a "b SHOW SE [a b] [c d] SHOW FPUT "x [a b] SHOW LPUT "z [a b] SHOW (LIST 1 2 3)');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['ab', '[a b c d]', '[x a b]', '[a b z]', '[1 2 3]']);
  });
  await test('ASCII / CHAR', async () => {
    const c = await run('PR ASCII "A PR CHAR 65');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['65', 'A']);
  });
  await test('NUMBER? / WORD? / LIST?', async () => {
    const c = await run('PR NUMBER? 5 PR WORD? "a PR LIST? [1] PR NUMBER? "a');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['TRUE', 'TRUE', 'TRUE', 'FALSE']);
  });
  await test('嵌套表与 BF 表', async () => {
    const c = await run('SHOW FIRST [[a b] c] SHOW BF [a b c]');
    assert.deepStrictEqual(text(c).trim().split('\n'), ['[a b]', '[b c]']);
  });
  await test('READ / RL / RQ / RC / KEY?', async () => {
    const c = fresh(); c.b.inputs = ['hello', 'a b c', 'word']; c.b.inputChars = ['Z'];
    await c.logo.run('PR READ SHOW RL PR RQ PR RC PR KEY?');
    const out = text(c).trim().split('\n');
    assert.strictEqual(out[0], 'hello'); assert.strictEqual(out[1], '[a b c]');
    assert.strictEqual(out[2], 'word'); assert.strictEqual(out[3], 'Z'); assert.strictEqual(out[4], 'FALSE');
  });

  console.log('— 输出与屏幕 —');
  await test('PR 多参 / 表去括号 / SHOW 带括号 / TYPE 不换行', async () => {
    const c = await run('(PR [A S] [1 2]) SHOW [a b] TYPE "x TYPE "y PR "z');
    assert(text(c).includes('A S 1 2\n')); assert(text(c).includes('[a b]\n')); assert(text(c).includes('xyz\n'));
  });
  await test('CT 清文字区 / SETCURSOR', async () => {
    const c = await run('PR "a CT SETCURSOR [3 2]');
    assert.strictEqual(c.b.textClears, 1); assert.deepStrictEqual(c.b.cursor, [3, 2]);
  });
  await test('SS / FS / TS / ND', async () => {
    const c = await run('FS'); assert.strictEqual(c.b.screen, 'fs');
    await c.logo.run('TS'); assert.strictEqual(c.b.screen, 'ts');
    await c.logo.run('ND'); assert.strictEqual(c.b.screen, 'ts'); assert(c.b.clears >= 1);
    await c.logo.run('SS'); assert.strictEqual(c.b.screen, 'ss');
  });
  await test('SETPATTERN / BGPATTERN / BG / DOTCOLOR / SF / TF', async () => {
    const c = await run('SETPC 4 SETPATTERN 3 PR BGPATTERN PR BG PR DOTCOLOR [0 0] SF TF');
    assert(text(c).includes('3')); assert(text(c).includes('15')); assert(text(c).includes('屏幕')); assert(text(c).includes('海龟0'));
    assert.strictEqual(c.logo.pattern, 3);
  });
  await test('PS / SETPRINTER / PF', async () => {
    const c = fresh(); c.b.files['A.LGO'] = 'TO A FD 1 END';
    await c.logo.run('PS SETPRINTER 1 PF "A.LGO');
    assert(text(c).includes('PS')); assert(text(c).includes('PRINTER')); assert(text(c).includes('TO A'));
  });

  console.log('— 文件管理 —');
  await test('SAVE / LOAD / DIR / DISK / SETDISK / DELETE / RENAME', async () => {
    const c = await run('TO A FD 1 END SAVE "T.LGO DIR "*.LGO DISK');
    assert(c.b.saved.includes('T.LGO')); assert(text(c).includes('T.LGO')); assert(text(c).includes('C'));
    await c.logo.run('ER ALL LOAD "T.LGO POTS');
    assert(text(c).includes('A'));
    await c.logo.run('SETDISK "D DISK'); assert(text(c).includes('D'));
    await c.logo.run('SETDISK "C RENAME "T.LGO "U.LGO DIR "*.LGO'); assert(text(c).includes('U.LGO'));
    await c.logo.run('DELETE "U.LGO DIR "*.LGO'); assert(text(c).includes('无匹配'));
  });
  await test('SAVEPIC / LOADPIC', async () => {
    const c = await run('SAVEPIC "pic LOADPIC "pic');
    assert(c.b.saved.includes('pic'));
  });

  console.log('— 多海龟 —');
  await test('TELL 多龟同时画', async () => {
    const c = await run('TELL [0 1] FD 100');
    assert.strictEqual(lines(c).length, 2);
    assert.strictEqual(c.logo.active.length, 2);
  });
  await test('ASK 指定海龟 / EACH 每只', async () => {
    const c = await run('TELL [0 1] ASK [1] [FD 50]');
    assert(near(c.logo.turtle(1).y, 50)); assert(near(c.logo.turtle(0).y, 0));
    const c2 = await run('TELL [0 1] EACH [FD 30]');
    assert(near(c2.logo.turtle(0).y, 30)); assert(near(c2.logo.turtle(1).y, 30));
  });

  console.log('— 语法与错误 —');
  await test('注释 ; 与续行 ~', async () => {
    const c = await run('FD 100 ; 注释\nRT ~\n90');
    assert(near(c.logo.first().h, 90));
  });
  await test('未知指令报错', async () => {
    const c = await run('FOO 1');
    assert(text(c).includes('我不知道怎样执行 FOO'));
  });
  await test('参数类型错误', async () => {
    const c = await run('FD "a');
    assert(text(c).includes('需要一个数'));
  });
  await test('条件非布尔报错', async () => {
    const c = await run('IF 1 [PR "x]');
    assert(text(c).includes('TRUE 或 FALSE'));
  });
  await test('参数个数错误', async () => {
    const c = await run('TO A :x FD :x END A');
    assert(text(c).includes('参数'));
  });
  await test('除零报错', async () => {
    const c = await run('PR 1 / 0');
    assert(text(c).includes('除数为 0'));
  });
  await test('停止标志中断执行', async () => {
    const c = fresh();
    const origPace = c.b.pace.bind(c.b);
    let n = 0;
    c.b.pace = async () => { if (++n === 3) c.logo.requestStop(); await origPace(); };
    await c.logo.run('REPEAT 100 [FD 10 RT 36]');
    assert(text(c).includes('已停止'));
    assert(lines(c).length < 100);
  });
  await test('词条例程：多边形 DBX', async () => {
    const c = await run('TO DBX :N :B REPEAT :N [FD :B RT 360 / :N] END DBX 6 50');
    assert.strictEqual(lines(c).length, 6);
    assert(near(c.logo.first().x, 0, 1e-6) && near(c.logo.first().y, 0, 1e-6));
  });
  await test('词条例程：空心/实心矩形过程', async () => {
    const c = await run('TO KXJX :A :B STAMPRECT :A :B END TO SXJX :A :B (STAMPRECT :A :B "TRUE) END KXJX 80 40 SXJX 30 30');
    const rects = c.b.ops.filter(o => o.op === 'rect');
    assert.strictEqual(rects.length, 2);
    assert.strictEqual(rects[0].fill, false); assert.strictEqual(rects[1].fill, true);
  });

  console.log('— i18n —');
  await test('setLang(en) 英文错误与停止消息', async () => {
    const c = fresh(); c.logo.setLang('en');
    await c.logo.run('FOO 1');
    assert(text(c).includes("I don't know how to FOO"));
    await c.logo.run('FD "a');
    assert(text(c).includes('needs a number'));
    await c.logo.run('FENCE FD 1000');
    assert(text(c).includes('fence'));
    await c.logo.run('PR 1 / 0');
    assert(text(c).includes('Division by zero'));
  });
  await test('setLang 切回中文仍正常', async () => {
    const c = fresh(); c.logo.setLang('en'); c.logo.setLang('zh');
    await c.logo.run('FOO 1');
    assert(text(c).includes('我不知道怎样执行 FOO'));
  });
  await test('英文帮助字段齐全', async () => {
    const c = fresh();
    const missing = c.logo.helpEntries.filter(e => !e.enDesc || !e.enSyn);
    assert.strictEqual(missing.length, 0, 'missing en help: ' + missing.map(e => e.name).join(','));
  });

  console.log('\n========================================');
  console.log(`通过 ${passed} / ${passed + failed}`);
  if (failed) { console.log('失败明细：'); for (const f of failures) console.log(' -', f.name, ':', f.e.stack.split('\n').slice(0, 3).join(' | ')); process.exit(1); }
  else console.log('全部通过 ✅');
})().catch(e => { console.error('测试框架异常:', e); process.exit(1); });