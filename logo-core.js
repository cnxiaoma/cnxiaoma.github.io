/* logo-core.js — PC Logo 语言核心（环境无关）
 * 值模型: number | string(字) | Array<token>(表)
 * 后端接口注入（浏览器 Canvas / Node mock），核心只产生绘图原语与状态。
 */
(function (global) {
'use strict';

const PALETTE = ['#000000','#0000AA','#00AA00','#00AAAA','#AA0000','#AA00AA','#AA5500','#AAAAAA',
                 '#555555','#5555FF','#55FF55','#55FFFF','#FF5555','#FF55FF','#FFFF55','#FFFFFF'];
const COLOR_NAMES = ['黑','蓝','绿','青','红','品红','棕','浅灰','深灰','淡蓝','淡绿','淡青','淡红','淡品红','黄','白'];

/* ---------------- i18n 消息目录 ---------------- */
let CURRENT_LANG = 'zh';
const MSG = {
  zh: {
    strayBracket: '多余的 ]', missingBracket: '缺少 ]', missingInput: '缺少输入（指令需要参数）',
    toName: 'TO 后面需要过程名', cannotParse: '无法理解 {0}', missingParen: '缺少 )',
    parenCall: '( ) 变参调用须以过程名开头', colorRange: '颜色代码须在 0–15 之间',
    rgbRange: 'RGB 分量须为 0–255', colorForm: '颜色须为 0–15 或 [r g b]',
    fence: '海龟撞到了围栏（FENCE 模式不能越界）', noValue: '{0} 没有值', here: '这里',
    needNum: '{0} 需要一个数，得到 {1}', needWord: '{0} 需要一个字，得到 {1}', needList: '{0} 需要一个表，得到 {1}',
    condBool: '条件须为 TRUE 或 FALSE，得到 {0}', compareTypes: '比较需要两个数或两个字', divZero: '除数为 0',
    unknownOp: '未知运算符 {0}', procArity: '{0} 需要 {1} 个参数，给了 {2} 个',
    builtinArity: '{0} 参数个数不对（需要 {1} 个）', unknownCmd: '我不知道怎样执行 {0}',
    deepRecursion: '递归太深（超过 800 层）', stopped: '已停止。', errorPrefix: '错误：',
    emptyCond: '空表不能作条件', repeatNeg: 'REPEAT 次数不能为负', whileLimit: 'WHILE 循环超过上限',
    forStep: 'FOR 步长不能为 0', forLimit: 'FOR 循环超过上限', needXY: '{0} 需要 [x y]',
    patternRange: '图案号须 0–11', turtleId: '海龟代号须 0–15', tellEmpty: 'TELL 至少一只海龟',
    defineForm: 'DEFINE 需要 [[参数表][命令表]]', paramWord: '参数须为字', noProc: '没有过程 {0}',
    erasedAll: '已删除全部过程。', randomMin: 'RANDOM 需要 ≥1', sqrtNeg: '负数不能开平方', logPos: 'LOG 需要正数',
    emptyFirstLast: '空字没有首/尾', firstLastType: 'FIRST/LAST 需要字或表', bfType: 'BF 需要字或表',
    blType: 'BL 需要字或表', emptyType: 'EMPTY? 需要字或表', countType: 'COUNT 需要字或表',
    itemRange: 'ITEM 下标越界', itemType: 'ITEM 需要字或表', wordList: 'WORD 的参数不能是表',
    fputWord: 'FPUT 到字时元素须为字', fputType: 'FPUT 需要字或表', lputWord: 'LPUT 到字时元素须为字',
    lputType: 'LPUT 需要字或表', asciiEmpty: 'ASCII 需要非空字', runType: 'RUN 需要表或字',
    goParams: '{0} 需要参数，GO 只能调用无参过程', noOutput: '命令没有输出值，不能打印',
    fmReserved: 'FM：保留指令（百科词条未给出用法说明）。', readPrompt: 'READ：输入一串字符',
    rlPrompt: 'RL：输入一个表', rqPrompt: 'RQ：输入一个字', setcursorXY: 'SETCURSOR 需要 [列 行]',
    noFile: '找不到文件 {0}', noPic: '找不到图形 {0}', noProcParen: '（没有过程 {0}）', noProcs: '（无过程）',
    sfLine: '屏幕：{0}×{1}  模式={2}  背景={3}  图案={4}  边界={5}',
    tfLine: '海龟{0}：({1}, {2})  方向={3}  笔={4}  色={5}  宽={6}  显={7}',
    penDown: '落笔', penUp: '抬笔', penErase: '笔擦', penReverse: '反笔', yes: '是', no: '否',
    unknownNode: '未知节点', emptyListFirstLast: '空表没有首/尾'
  },
  en: {
    strayBracket: 'Unexpected ]', missingBracket: 'Missing ]', missingInput: 'Missing input (command needs an argument)',
    toName: 'TO needs a procedure name', cannotParse: "I don't understand {0}", missingParen: 'Missing )',
    parenCall: '( ) variadic call must start with a procedure name', colorRange: 'Color code must be 0-15',
    rgbRange: 'RGB components must be 0-255', colorForm: 'Color must be 0-15 or [r g b]',
    fence: 'Turtle hit the fence (FENCE mode forbids crossing)', noValue: '{0} has no value', here: 'here',
    needNum: '{0} needs a number, got {1}', needWord: '{0} needs a word, got {1}', needList: '{0} needs a list, got {1}',
    condBool: 'Condition must be TRUE or FALSE, got {0}', compareTypes: 'Comparison needs two numbers or two words', divZero: 'Division by zero',
    unknownOp: 'Unknown operator {0}', procArity: '{0} needs {1} input(s), got {2}',
    builtinArity: '{0}: wrong number of inputs (needs {1})', unknownCmd: "I don't know how to {0}",
    deepRecursion: 'Recursion too deep (over 800 levels)', stopped: 'Stopped.', errorPrefix: 'Error: ',
    emptyCond: 'Empty list cannot be a condition', repeatNeg: 'REPEAT count cannot be negative', whileLimit: 'WHILE loop exceeded limit',
    forStep: 'FOR step cannot be 0', forLimit: 'FOR loop exceeded limit', needXY: '{0} needs [x y]',
    patternRange: 'Pattern number must be 0-11', turtleId: 'Turtle id must be 0-15', tellEmpty: 'TELL needs at least one turtle',
    defineForm: 'DEFINE needs [[params][body]]', paramWord: 'Parameter names must be words', noProc: 'No procedure {0}',
    erasedAll: 'All procedures erased.', randomMin: 'RANDOM needs >= 1', sqrtNeg: 'Cannot take square root of a negative', logPos: 'LOG needs a positive number',
    emptyFirstLast: 'Empty word has no first/last', firstLastType: 'FIRST/LAST needs a word or list', bfType: 'BF needs a word or list',
    blType: 'BL needs a word or list', emptyType: 'EMPTY? needs a word or list', countType: 'COUNT needs a word or list',
    itemRange: 'ITEM index out of range', itemType: 'ITEM needs a word or list', wordList: 'WORD inputs cannot be lists',
    fputWord: 'FPUT onto a word needs a word element', fputType: 'FPUT needs a word or list', lputWord: 'LPUT onto a word needs a word element',
    lputType: 'LPUT needs a word or list', asciiEmpty: 'ASCII needs a non-empty word', runType: 'RUN needs a list or word',
    goParams: '{0} needs inputs; GO only calls procedures without inputs', noOutput: 'Command has no output value to print',
    fmReserved: 'FM: reserved command (no usage documented in the reference).', readPrompt: 'READ: type a line of text',
    rlPrompt: 'RL: type a list', rqPrompt: 'RQ: type a word', setcursorXY: 'SETCURSOR needs [col row]',
    noFile: 'File not found: {0}', noPic: 'Picture not found: {0}', noProcParen: '(no procedure {0})', noProcs: '(no procedures)',
    sfLine: 'Screen: {0}x{1}  mode={2}  bg={3}  pattern={4}  boundary={5}',
    tfLine: 'Turtle {0}: ({1}, {2})  heading={3}  pen={4}  color={5}  width={6}  visible={7}',
    penDown: 'down', penUp: 'up', penErase: 'erase', penReverse: 'reverse', yes: 'yes', no: 'no',
    unknownNode: 'Unknown node', emptyListFirstLast: 'Empty list has no first/last'
  }
};
function T(key, ...args) {
  let s = (MSG[CURRENT_LANG] && MSG[CURRENT_LANG][key]) || MSG.zh[key] || key;
  args.forEach((a, i) => { s = s.split('{' + i + '}').join(String(a)); });
  return s;
}
const GROUP_EN = { '海龟绘图': 'Turtle graphics', '屏幕状态': 'Screen & state', '控制流': 'Control flow', '过程工作区': 'Procedures & workspace', '变量数值': 'Variables & math', '字表处理': 'Words & lists', '输出打印': 'Output & printing', '文件管理': 'File management', '多海龟': 'Multiple turtles' };

/* 指令英文帮助 [syntax, description] */
const EN_HELP = {
  FORWARD: ['FD steps', 'Move forward along heading'], BACK: ['BK steps', 'Move backward'],
  RIGHT: ['RT degrees', 'Turn right (clockwise, degrees)'], LEFT: ['LT degrees', 'Turn left (counterclockwise)'],
  PENUP: ['PU', 'Pen up (move without drawing)'], PENDOWN: ['PD', 'Pen down (draw while moving)'],
  PENERASE: ['PE', 'Eraser pen (erase along path; PD restores)'], PENREVERSE: ['PX', 'Reverse (xor) pen (extension)'],
  PENPAINT: ['PP', 'Enter painting state (restore pen)'], SHOWTURTLE: ['ST', 'Show turtle'], HIDETURTLE: ['HT', 'Hide turtle'],
  HOME: ['HOME', 'Return to (0,0), heading 0'], CLEARSCREEN: ['CS', 'Clear screen, turtle home (colors kept)'],
  CLEAN: ['CLEAN', 'Clear drawing only (turtle stays)'], DRAW: ['DRAW', 'Initialize: clear, reset turtle/colors'],
  SETPC: ['SETPC color', 'Set pen color (0-15 or [r g b])'], SETBG: ['SETBG color', 'Set background color'],
  SETWIDTH: ['SETW width', 'Set pen width'], SETX: ['SETX x', 'Move to x coordinate'], SETY: ['SETY y', 'Move to y coordinate'],
  SETXY: ['SETXY x y', 'Move to (x,y)'], SETHEADING: ['SETH degrees', 'Set heading (0 = up, clockwise)'],
  XCOR: ['XCOR', 'Output turtle X'], YCOR: ['YCOR', 'Output turtle Y'], GETXY: ['GETXY', 'Output position list [x y]'],
  HEADING: ['HEADING', 'Output heading'], FILL: ['FILL', 'Flood-fill enclosed area at turtle with pen color'],
  DOT: ['DOT [x y]', 'Draw a dot at (x,y)'], STAMPOVAL: ['STAMPOVAL rx ry ["TRUE]', 'Stamp ellipse centered on turtle; TRUE fills'],
  STAMPRECT: ['STAMPRECT w h ["TRUE]', 'Stamp rectangle centered on turtle; TRUE fills'], TT: ['TT word-or-list', 'Draw text at turtle position'],
  SPLITSCREEN: ['SS', 'Mixed graphics + text screen'], FULLSCREEN: ['FS', 'Full graphics screen'],
  TEXTSCREEN: ['TS', 'Full text screen'], NODRAW: ['ND', 'Full text screen and clear drawing'],
  CLEARTEXT: ['CT', 'Clear text area'], WRAP: ['WRAP', 'Wrap: crossing edges re-enters opposite side'],
  WINDOW: ['WINDOW', 'Window: turtle may leave the canvas'], FENCE: ['FENCE', 'Fence: crossing edges is an error'],
  SETPATTERN: ['SETPATTERN 0-11', 'Set background pattern'], BGPATTERN: ['BGPATTERN', 'Output background pattern number'],
  BACKGROUND: ['BG', 'Output background color code'], DOTCOLOR: ['DOTCOLOR [x y]', 'Output color code at screen point'],
  SF: ['SF', 'Screen state info'], TF: ['TF', 'Turtle state info'],
  REPEAT: ['REPEAT n [commands]', 'Repeat commands n times'], WHILE: ['WHILE [cond] [commands]', 'Loop while condition true'],
  IF: ['IF cond [then] ([ELSE] [else])', 'Conditional (THEN/ELSE supported)'], IFELSE: ['IFELSE cond [then] [else]', 'Conditional (extension)'],
  TEST: ['TEST cond', 'Test condition for IFT/IFF'], IFTRUE: ['IFT [commands]', 'Run if last TEST true'],
  IFFALSE: ['IFF [commands]', 'Run if last TEST false'], FOR: ['FOR "var start end [body] (step)', 'Counting loop'],
  STOP: ['STOP', 'Stop current procedure'], TOPLEVEL: ['TOPLEVEL', 'Stop everything, return to top level'],
  OUTPUT: ['OP value', 'Return value from procedure'], PAUSE: ['PAUSE', 'Pause execution (CO resumes)'],
  CONTINUE: ['CO', 'Resume paused execution'], RUN: ['RUN list-or-word', 'Execute commands in list/word'],
  GO: ['GO name', 'Run a no-input procedure'], WAIT: ['WAIT n', 'Wait n x 0.01 seconds'],
  BYE: ['BYE', 'Exit LOGO'], DOS: ['(DOS)', 'Shell out to DOS (web: notice)'], EXIT: ['EXIT', 'Return from DOS (web: notice)'],
  FM: ['FM', 'Reserved command (undocumented in reference)'],
  DEFINE: ['DEFINE "name [[params][body]]', 'Define procedure from lists'], POTS: ['POTS', 'List procedure names'],
  PRINTOUT: ['PO name/list/ALL', 'Print procedure source'], POPS: ['POPS', 'Print all procedure sources'],
  POALL: ['PO ALL', 'Print all procedures and variables'], ERASE: ['ER name/list/ALL', 'Erase procedures'],
  EDIT: ['EDIT (name/list/ALL)', 'Load procedure source into editor'],
  MAKE: ['MAKE "name value', 'Assign variable'], LOCAL: ['LOCAL "name', 'Declare local variable (extension)'],
  THING: ['THING "name', 'Read variable value (extension)'], TRUE: ['TRUE', 'Boolean true'], FALSE: ['FALSE', 'Boolean false'],
  ALL: ['ALL', 'All (for ER / PO / EDIT)'], PI: ['PI', 'Pi constant'], PRECISION: ['PRECISION n', 'Decimal places for printing numbers'],
  SUM: ['SUM a b ...', 'Sum'], DIFFERENCE: ['DIFFERENCE a b', 'Difference (extension)'], PRODUCT: ['PRODUCT a b ...', 'Product'],
  QUOTIENT: ['QUOTIENT a b', 'Integer quotient'], REMAINDER: ['REMAINDER a b', 'Remainder'],
  INT: ['INT x', 'Truncate to integer'], ROUND: ['ROUND x', 'Round to nearest integer'], SQRT: ['SQRT x', 'Square root'],
  ABS: ['ABS x', 'Absolute value'], RANDOM: ['RANDOM n', 'Random integer 1..n'], EXP: ['EXP x', 'e^x'],
  LOG: ['LOG x', 'Natural logarithm'], SIN: ['SIN degrees', 'Sine (degrees)'], COS: ['COS degrees', 'Cosine (degrees)'],
  ARCTAN: ['ARCTAN x', 'Arctangent in degrees (extension)'], LSH: ['LSH a b', 'Shift: b>=0 a/2^b truncated, b<0 a*2^-b (per reference)'],
  AND: ['AND a b ...', 'Logical and'], OR: ['OR a b ...', 'Logical or'], NOT: ['NOT a', 'Logical not (extension)'],
  EQUALP: ['EQUALP a b', 'Equal? (extension)'], NOTEQUALP: ['NOTEQUALP a b', 'Not equal? (extension)'],
  LESSP: ['LESSP a b', 'Less than? (extension)'], GREATERP: ['GREATERP a b', 'Greater than? (extension)'],
  FIRST: ['FIRST word/list', 'First element'], LAST: ['LAST word/list', 'Last element'],
  BUTFIRST: ['BF word/list', 'All but first'], BUTLAST: ['BL word/list', 'All but last'],
  EMPTYP: ['EMPTY? word/list', 'Is empty?'], COUNT: ['COUNT word/list', 'Length'],
  ITEM: ['ITEM k word/list', 'k-th element (1-based)'], WORD: ['WORD a b ...', 'Concatenate words'],
  SENTENCE: ['SE a b ...', 'Join words/lists (lists flattened one level)'], FPUT: ['FPUT item word/list', 'Prepend'],
  LPUT: ['LPUT item word/list', 'Append'], LIST: ['LIST a b ...', 'Make a list'],
  ASCII: ['ASCII "char', 'ASCII code of first character'], CHAR: ['CHAR n', 'Character for ASCII code'],
  NUMBERP: ['NUMBER? x', 'Is a number?'], WORDP: ['WORD? x', 'Is a word?'], LISTP: ['LIST? x', 'Is a list?'],
  KEYP: ['KEY?', 'Is keyboard input pending?'], READ: ['READ', 'Read a line of text (word)'],
  READCHAR: ['RC', 'Read one character'], READLIST: ['RL', 'Read a list'], READQUOTE: ['RQ', 'Read a word'],
  POS: ['POS', 'Output position [x y] (extension)'], TOWARDS: ['TOWARDS [x y]', 'Heading towards a point (extension)'],
  PRINT: ['PR value ...', 'Print with newline'], TYPE: ['TYPE value ...', 'Print without newline'],
  SHOW: ['SHOW value', 'Print value (lists keep brackets)'], SETCURSOR: ['SETCURSOR [col row]', 'Set text cursor position'],
  PRINTSCREEN: ['PS ("TRUE)', 'Print screen graphics'], SETPRINTER: ['SETPRINTER code', 'Activate printer (web: notice)'],
  PF: ['PF "filename', 'Print file contents'],
  SAVE: ['SAVE "name.LGO', 'Save workspace (virtual disk + download)'], LOAD: ['LOAD "name.LGO', 'Load program (virtual disk or local)'],
  SAVEPIC: ['SAVEPIC "name', 'Save picture as PNG (+ download)'], LOADPIC: ['LOADPIC "name', 'Load picture onto canvas'],
  DIRECTORY: ['DIR ("pattern)', 'List virtual disk files'], DISK: ['DISK', 'Show current disk'],
  SETDISK: ['SETDISK "letter', 'Set current disk'], DELETE: ['DELETE "filename', 'Delete file'],
  RENAME: ['RENAME "old "new', 'Rename file'],
  TELL: ['TELL [ids]', 'Activate turtles'], ASK: ['ASK [ids] [commands]', 'Run commands on given turtles'],
  EACH: ['EACH [commands]', 'Run commands on each active turtle']
};

class LogoError extends Error {}
class OutputSignal { constructor(v){ this.value = v; } }
class StopSignal {}
class ToplevelSignal {}

const isNum = v => typeof v === 'number';
const isWord = v => typeof v === 'string';
const isList = v => Array.isArray(v);
const NUM_RE = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
const isNumericStr = s => NUM_RE.test(s);

/* ---------------- 词法 ---------------- */
function tokenize(src) {
  const toks = []; let i = 0; const n = src.length;
  const isSpace = c => c === ' ' || c === '\t' || c === '\r';
  const isDelim = c => isSpace(c) || c === '\n' || '[]();"~'.includes(c);
  const OPS = ['+','-','*','/','^','<','>','='];
  while (i < n) {
    const c = src[i];
    if (isSpace(c)) { i++; continue; }
    if (c === '\n') { i++; if (toks.length && toks[toks.length-1].t !== 'nl') toks.push({t:'nl'}); continue; }
    if (c === ';') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '~') { let j = i + 1; while (j < n && isSpace(src[j])) j++; if (src[j] === '\n') { i = j + 1; } else { i++; } continue; }
    if (c === '[') { const r = readList(src, i + 1); toks.push({t:'list', v:r.toks}); i = r.end; continue; }
    if (c === ']') throw new LogoError(T('strayBracket'));
    if (c === '(') { toks.push({t:'lp'}); i++; continue; }
    if (c === ')') { toks.push({t:'rp'}); i++; continue; }
    if (c === '"') { i++; let s = ''; while (i < n && !isDelim(src[i])) s += src[i++]; if (src[i] === '"') i++; toks.push({t:'quote', v:s}); continue; }
    if (c === ':') { i++; let s = ''; while (i < n && !isDelim(src[i]) && !OPS.includes(src[i])) s += src[i++]; toks.push({t:'var', v:s.toUpperCase(), raw:':' + s}); continue; }
    // 带符号数字字面量：- / + 前为空白且后紧跟数字 → 负数/正数（如 LSH 5 -2）
    if ((c === '-' || c === '+') && (/[0-9]/.test(src[i+1] || '') || (src[i+1] === '.' && /[0-9]/.test(src[i+2] || ''))) && (i === 0 || /\s/.test(src[i-1]))) {
      let s = c; i++; while (i < n && /[0-9.]/.test(src[i])) s += src[i++];
      toks.push({t:'num', v:parseFloat(s)}); continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i+1] || ''))) {
      let s = ''; while (i < n && /[0-9.]/.test(src[i])) s += src[i++];
      if (src[i] === 'e' || src[i] === 'E') { let j = i + 1, e = 'e'; if (src[j] === '+' || src[j] === '-') e += src[j++]; if (/[0-9]/.test(src[j] || '')) { while (j < n && /[0-9]/.test(src[j])) e += src[j++]; s += e; i = j; } }
      toks.push({t:'num', v:parseFloat(s)}); continue;
    }
    const two = src.substr(i, 2);
    if (two === '<=' || two === '>=' || two === '<>') { toks.push({t:'op', v:two}); i += 2; continue; }
    if (OPS.includes(c)) { toks.push({t:'op', v:c}); i++; continue; }
    let s = ''; while (i < n && !isDelim(src[i]) && !OPS.includes(src[i])) s += src[i++];
    if (!s) { i++; continue; }
    toks.push({t:'word', v:s});
  }
  return toks;
}

// 表内元素：仅按空白/方括号切分，运算符不拆分（符合 Logo 表语义）
function readList(src, i) {
  const toks = []; const n = src.length;
  const ws = c => c === ' ' || c === '\t' || c === '\r' || c === '\n';
  while (i < n) {
    const c = src[i];
    if (ws(c)) { i++; continue; }
    if (c === ';') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === ']') return { toks, end: i + 1 };
    if (c === '[') { const r = readList(src, i + 1); toks.push({t:'list', v:r.toks}); i = r.end; continue; }
    if (c === '"') { i++; let s = ''; while (i < n && !ws(src[i]) && src[i] !== '[' && src[i] !== ']') s += src[i++]; toks.push({t:'quote', v:s}); continue; }
    if (c === ':') { i++; let s = ''; while (i < n && !ws(src[i]) && src[i] !== '[' && src[i] !== ']') s += src[i++]; toks.push({t:'var', v:s.toUpperCase(), raw:':' + s}); continue; }
    let s = ''; while (i < n && !ws(src[i]) && src[i] !== '[' && src[i] !== ']') s += src[i++];
    if (isNumericStr(s)) toks.push({t:'num', v:parseFloat(s)}); else toks.push({t:'word', v:s});
  }
  throw new LogoError(T('missingBracket'));
}

function tokenToValue(tk) {
  switch (tk.t) {
    case 'num': return tk.v;
    case 'word': case 'quote': return tk.v;
    case 'var': return tk.raw || (':' + tk.v);
    case 'list': return tk.v;
    default: return String(tk.v);
  }
}
function valueToToken(v) {
  if (isNum(v)) return {t:'num', v};
  if (isList(v)) return {t:'list', v};
  if (isNumericStr(v)) return {t:'num', v:parseFloat(v)};
  return {t:'word', v:String(v)};
}
// 表作为代码执行时，独立的运算符字（+ - < … AND OR）须还原为运算符 token
const OP_WORDS = new Set(['+','-','*','/','^','<','>','=','<=','>=','<>','AND','OR']);
function asCodeTokens(toks) {
  return toks.map(t => {
    if (t.t === 'word' && OP_WORDS.has(t.v.toUpperCase())) {
      const u = t.v.toUpperCase();
      return { t: 'op', v: (u === 'AND' || u === 'OR') ? u : t.v };
    }
    return t;
  });
}

function tokenToSource(tk) {
  switch (tk.t) {
    case 'num': return String(tk.v);
    case 'word': return tk.v;
    case 'quote': return '"' + tk.v;
    case 'var': return tk.raw || (':' + tk.v);
    case 'list': return '[' + tk.v.map(tokenToSource).join(' ') + ']';
    case 'op': return tk.v;
    case 'lp': return '(';
    case 'rp': return ')';
    case 'nl': return '\n';
    default: return '';
  }
}

/* ---------------- 语法 ---------------- */
const PREC = { 'OR':1, 'AND':2, '=':3, '<>':3, '<':3, '>':3, '<=':3, '>=':3, '+':4, '-':4, '*':5, '/':5, '^':6 };

class Parser {
  constructor(toks, logo) { this.toks = toks; this.i = 0; this.logo = logo; }
  peek(k = 0) { return this.toks[this.i + k]; }
  atEnd() { return this.i >= this.toks.length; }
  skipNl() { while (this.peek() && this.peek().t === 'nl') this.i++; }
  isWord(tk, w) { return tk && tk.t === 'word' && tk.v.toUpperCase() === w; }

  parseLine() {
    const stmts = []; this.skipNl();
    while (!this.atEnd()) {
      const tk = this.peek();
      if (tk.t === 'nl') { this.i++; break; }
      if (this.isWord(tk, 'END')) break;
      if (this.isWord(tk, 'TO')) { stmts.push(this.parseDef()); continue; }
      stmts.push({k:'expr', e:this.parseExpr(0)});
    }
    return stmts;
  }

  parseDef() {
    this.i++; // TO
    const nameTk = this.peek();
    if (!nameTk || (nameTk.t !== 'word' && nameTk.t !== 'quote')) throw new LogoError(T('toName'));
    const name = String(nameTk.v).toUpperCase(); this.i++;
    const params = [];
    while (this.peek() && this.peek().t === 'var') { params.push(this.peek().v); this.i++; }
    this.skipNl();
    // 先注册骨架，使体内递归调用能取得正确元数
    this.logo.procs[name] = { name, params, body: [], bodyStmts: [], src: '' };
    const body = [];
    while (!this.atEnd()) {
      const start = this.i;
      this.parseLine(); // 按元数驱动找到语句边界，停在 nl 或 END
      for (let k = start; k < this.i; k++) body.push(this.toks[k]);
      if (this.isWord(this.peek(), 'END')) { this.i++; break; }
      if (this.atEnd()) break;
    }
    this.skipNl();
    const src = 'TO ' + name + params.map(p => ' :' + p.toLowerCase()).join('') + '\n' +
                body.map(tokenToSource).join(' ').replace(/\s*\n\s*/g, '\n').trim() + '\nEND';
    this.logo.defineProc(name, params, body, src);
    return {k:'def', name};
  }

  parseExpr(minPrec) {
    let left = this.parsePrefix();
    for (;;) {
      const tk = this.peek();
      if (!tk || tk.t !== 'op') break;
      const prec = PREC[tk.v];
      if (prec === undefined || prec < minPrec) break;
      this.i++;
      const right = this.parseExpr(tk.v === '^' ? prec : prec + 1);
      left = {k:'infix', op:tk.v, l:left, r:right};
    }
    return left;
  }

  parsePrefix() {
    const tk = this.peek();
    if (!tk || tk.t === 'nl') throw new LogoError(T('missingInput'));
    if (tk.t === 'op' && (tk.v === '-' || tk.v === '+')) { this.i++; return {k:'unary', op:tk.v, e:this.parseExpr(7)}; }
    if (tk.t === 'num') { this.i++; return {k:'num', v:tk.v}; }
    if (tk.t === 'quote') { this.i++; return {k:'word', v:tk.v}; }
    if (tk.t === 'var') { this.i++; return {k:'var', name:tk.v}; }
    if (tk.t === 'list') { this.i++; return {k:'list', v:tk.v}; }
    if (tk.t === 'lp') return this.parseParen();
    if (tk.t === 'word') {
      if (isNumericStr(tk.v)) { this.i++; return {k:'num', v:parseFloat(tk.v)}; }
      const name = tk.v.toUpperCase(); this.i++;
      if (name === 'IF') return this.parseIf();
      const arity = this.logo.arityOf(name);
      const args = [];
      for (let a = 0; a < arity; a++) args.push(this.parseExpr(0));
      return {k:'call', name, args};
    }
    throw new LogoError(T('cannotParse', tokenToSource(tk)));
  }

  parseIf() {
    const cond = this.parseExpr(0);
    if (this.isWord(this.peek(), 'THEN')) this.i++;
    const then = this.parseExpr(0);
    let els = null;
    if (this.isWord(this.peek(), 'ELSE')) { this.i++; els = this.parseExpr(0); }
    return {k:'call', name:'IF', args: els ? [cond, then, els] : [cond, then]};
  }

  parseParen() {
    this.i++; this.skipNl();
    const tk = this.peek();
    if (tk && tk.t === 'word' && !isNumericStr(tk.v)) {
      const name = tk.v.toUpperCase(); this.i++;
      const args = []; this.skipNl();
      while (this.peek() && this.peek().t !== 'rp') { args.push(this.parseExpr(0)); this.skipNl(); }
      if (!this.peek()) throw new LogoError(T('missingParen'));
      this.i++;
      return {k:'call', name, args, variadic:true};
    }
    const e = this.parseExpr(0); this.skipNl();
    if (this.peek() && this.peek().t === 'rp') { this.i++; return {k:'group', e}; }
    throw new LogoError(T('parenCall'));
  }
}

/* ---------------- 核心 ---------------- */
class Logo {
  constructor(backend) {
    this.backend = backend;
    this.W = backend.width; this.H = backend.height;
    this.procs = {};            // name -> {name,params,body,bodyStmts,src}
    this.globals = new Map();
    this.precision = 2;
    this.boundary = 'wrap';     // wrap | window | fence
    this.bgCode = 15; this.bgRGB = PALETTE[15]; this.pattern = 0;
    this.screenMode = 'ss';
    this.testResult = null;
    this.stopRequested = false;
    this.turtles = new Map();
    this.active = [0];
    this.turtles.set(0, this.makeTurtle(0));
    this.builtins = {};
    this.helpEntries = [];
    this.registerBuiltins();
  }

  /* ---- 海龟状态 ---- */
  makeTurtle(id) { return {id, x:0, y:0, h:0, pen:'down', colorCode:0, color:PALETTE[0], width:1, visible:true}; }
  turtle(id) { if (!this.turtles.has(id)) this.turtles.set(id, this.makeTurtle(id)); return this.turtles.get(id); }
  activeTurtles() { return this.active.map(id => this.turtle(id)); }
  first() { return this.turtle(this.active[0] !== undefined ? this.active[0] : 0); }
  setLang(l) { CURRENT_LANG = (l === 'en' ? 'en' : 'zh'); this.lang = CURRENT_LANG; }
  requestStop() { this.stopRequested = true; }
  checkStop() { if (this.stopRequested) { this.stopRequested = false; throw new StopSignal(); } }
  async pace() { this.checkStop(); await this.backend.pace(); }

  resolveColor(v) {
    if (isNum(v)) {
      const c = Math.round(v);
      if (c < 0 || c > 15) throw new LogoError(T('colorRange'));
      return {code:c, rgb:PALETTE[c]};
    }
    if (isList(v) && v.length === 3) {
      const rgb = v.map(t => { const n = tokenToValue(t); if (!isNum(n) || n < 0 || n > 255) throw new LogoError(T('rgbRange')); return Math.round(n); });
      return {code:-1, rgb:`rgb(${rgb[0]},${rgb[1]},${rgb[2]})`};
    }
    throw new LogoError(T('colorForm'));
  }

  style(t) { return {color:t.color, width:t.width, mode:t.pen}; }

  drawSegs(segs, t) {
    if (t.pen === 'up') return;
    for (const s of segs) {
      if (Math.abs(s[0]-s[2]) < 1e-9 && Math.abs(s[1]-s[3]) < 1e-9) continue;
      this.backend.line(s[0], s[1], s[2], s[3], this.style(t));
    }
  }

  // 从当前位移动 (dx,dy)，按边界模式处理；返回是否撞栏
  moveBy(t, dx, dy) {
    const draw = t.pen !== 'up';
    const W = this.W, H = this.H;
    if (this.boundary === 'window') {
      const nx = t.x + dx, ny = t.y + dy;
      if (draw) this.drawSegs([[t.x, t.y, nx, ny]], t);
      t.x = nx; t.y = ny; return;
    }
    if (this.boundary === 'fence') {
      const nx = t.x + dx, ny = t.y + dy;
      const hx = W/2, hy = H/2;
      if (nx < -hx || nx > hx || ny < -hy || ny > hy) {
        let tt = 1;
        if (dx > 1e-9) tt = Math.min(tt, (hx - t.x)/dx); else if (dx < -1e-9) tt = Math.min(tt, (-hx - t.x)/dx);
        if (dy > 1e-9) tt = Math.min(tt, (hy - t.y)/dy); else if (dy < -1e-9) tt = Math.min(tt, (-hy - t.y)/dy);
        tt = Math.max(0, tt);
        const ex = t.x + dx*tt, ey = t.y + dy*tt;
        if (draw) this.drawSegs([[t.x, t.y, ex, ey]], t);
        t.x = ex; t.y = ey;
        throw new LogoError(T('fence'));
      }
      if (draw) this.drawSegs([[t.x, t.y, nx, ny]], t);
      t.x = nx; t.y = ny; return;
    }
    // wrap：环绕，按边界交点切分线段
    let ux = ((t.x + W/2) % W + W) % W, vy = ((t.y + H/2) % H + H) % H;
    let rx = dx, ry = dy; const segs = [];
    for (let iter = 0; iter < 2000 && (Math.abs(rx) > 1e-9 || Math.abs(ry) > 1e-9); iter++) {
      let tx = Infinity, ty = Infinity;
      if (rx > 1e-9) tx = (W - ux)/rx; else if (rx < -1e-9) tx = -ux/rx;
      if (ry > 1e-9) ty = (H - vy)/ry; else if (ry < -1e-9) ty = -vy/ry;
      const tmin = Math.max(0, Math.min(tx, ty, 1));
      const ex = ux + rx*tmin, ey = vy + ry*tmin;
      segs.push([ux - W/2, vy - H/2, ex - W/2, ey - H/2]);
      const srx = Math.sign(rx), sry = Math.sign(ry);
      rx -= rx*tmin; ry -= ry*tmin;
      ux = ex; vy = ey;
      if (tmin >= 1 - 1e-12) break;
      const eps = 1e-7;
      if (isFinite(tx) && Math.abs(tx - tmin) < eps) ux = srx > 0 ? 0 : W;
      if (isFinite(ty) && Math.abs(ty - tmin) < eps) vy = sry > 0 ? 0 : H;
    }
    if (draw) this.drawSegs(segs, t);
    t.x = ((ux % W) + W) % W - W/2;
    t.y = ((vy % H) + H) % H - H/2;
  }

  moveTo(t, nx, ny) {
    if (this.boundary === 'wrap') {
      const W = this.W, H = this.H;
      const tx = ((nx + W/2) % W + W) % W - W/2;
      const ty = ((ny + H/2) % H + H) % H - H/2;
      this.moveBy(t, tx - t.x, ty - t.y);
    } else {
      this.moveBy(t, nx - t.x, ny - t.y);
    }
  }

  async eachActive(fn) { for (const t of this.activeTurtles()) fn(t); await this.pace(); }

  /* ---- 变量 ---- */
  lookupVar(name, env) {
    let e = env;
    while (e) { if (e.locals && e.locals.has(name)) return e.locals.get(name); e = e.parent; }
    if (this.globals.has(name)) return this.globals.get(name);
    return undefined;
  }
  setVar(name, val, env) {
    let e = env;
    while (e) { if (e.locals && e.locals.has(name)) { e.locals.set(name, val); return; } e = e.parent; }
    this.globals.set(name, val);
  }

  /* ---- 过程 ---- */
  defineProc(name, params, bodyTokens, src) {
    const bodyStmts = [];
    const p = new Parser(asCodeTokens(bodyTokens), this);
    while (!p.atEnd()) { const line = p.parseLine(); if (line.length) bodyStmts.push(...line); else if (!p.atEnd()) p.i++; }
    this.procs[name] = {name, params, body:bodyTokens, bodyStmts, src};
  }
  arityOf(name) {
    const bi = this.builtins[name]; if (bi) return bi.arity;
    const pr = this.procs[name]; if (pr) return pr.params.length;
    return 0;
  }
  workspaceSource() { return Object.values(this.procs).map(p => p.src).join('\n\n'); }

  /* ---- 求值 ---- */
  async evalNode(node, env, ctx) {
    this.checkStop();
    switch (node.k) {
      case 'num': return node.v;
      case 'word': return node.v;
      case 'list': return node.v;
      case 'group': return this.evalNode(node.e, env, ctx);
      case 'var': { const v = this.lookupVar(node.name, env); if (v === undefined) throw new LogoError(T('noValue', node.name)); return v; }
      case 'unary': { const v = await this.evalNode(node.e, env, ctx); this.needNum(v, node.op); return node.op === '-' ? -v : v; }
      case 'infix': return this.evalInfix(node, env, ctx);
      case 'call': return this.evalCall(node, env, ctx);
    }
    throw new LogoError(T('unknownNode'));
  }

  async evalInfix(node, env, ctx) {
    const l = await this.evalNode(node.l, env, ctx);
    const r = await this.evalNode(node.r, env, ctx);
    const op = node.op;
    if (op === 'AND' || op === 'OR') {
      const a = this.truthy(l), b = this.truthy(r);
      return this.bool(op === 'AND' ? (a && b) : (a || b));
    }
    if (op === '=' || op === '<>') {
      const eq = this.equal(l, r);
      return this.bool(op === '=' ? eq : !eq);
    }
    if (op === '<' || op === '>' || op === '<=' || op === '>=') {
      let cmp;
      if (isNum(l) && isNum(r)) cmp = l - r;
      else if (isWord(l) && isWord(r)) cmp = l.toUpperCase() < r.toUpperCase() ? -1 : l.toUpperCase() > r.toUpperCase() ? 1 : 0;
      else throw new LogoError(T('compareTypes'));
      return this.bool(op === '<' ? cmp < 0 : op === '>' ? cmp > 0 : op === '<=' ? cmp <= 0 : cmp >= 0);
    }
    this.needNum(l, op); this.needNum(r, op);
    switch (op) {
      case '+': return l + r;
      case '-': return l - r;
      case '*': return l * r;
      case '/': if (r === 0) throw new LogoError(T('divZero')); return l / r;
      case '^': return Math.pow(l, r);
    }
    throw new LogoError(T('unknownOp', op));
  }

  async evalCall(node, env, ctx) {
    const name = node.name;
    const proc = this.procs[name];
    if (proc) {
      if (node.args.length !== proc.params.length)
        throw new LogoError(T('procArity', name, proc.params.length, node.args.length));
      const vals = [];
      for (const a of node.args) vals.push(await this.evalNode(a, env, ctx));
      return this.callProc(proc, vals, ctx);
    }
    const bi = this.builtins[name];
    if (bi) {
      const n = node.args.length;
      if (n < bi.min || n > bi.max)
        throw new LogoError(T('builtinArity', name, bi.min + (bi.max === Infinity ? '+' : bi.max === bi.min ? '' : '–' + bi.max)));
      const vals = [];
      for (const a of node.args) vals.push(await this.evalNode(a, env, ctx));
      return await bi.fn(vals, this, ctx, env);
    }
    throw new LogoError(T('unknownCmd', name));
  }

  async callProc(proc, vals, ctx) {
    if (ctx.depth >= 800) throw new LogoError(T('deepRecursion'));
    const env = {locals:new Map(), parent:null};
    proc.params.forEach((p, i) => env.locals.set(p, vals[i]));
    const nctx = {depth:ctx.depth + 1, topLevel:false, proc:proc.name};
    try {
      await this.execStmts(proc.bodyStmts, env, nctx);
      return undefined;
    } catch (e) {
      if (e instanceof OutputSignal) return e.value;
      if (e instanceof StopSignal) return undefined;
      throw e;
    }
  }

  async execStmts(stmts, env, ctx) {
    for (const s of stmts) {
      this.checkStop();
      if (s.k === 'def') continue;
      const v = await this.evalNode(s.e, env, ctx);
      if (v !== undefined && ctx.topLevel) this.backend.output(this.showValue(v) + '\n', 'value');
    }
  }

  async execList(listTokens, env, ctx) {
    const p = new Parser(asCodeTokens(listTokens), this);
    const stmts = [];
    while (!p.atEnd()) { const line = p.parseLine(); if (line.length) stmts.push(...line); else if (!p.atEnd()) p.i++; }
    await this.execStmts(stmts, env, {depth:ctx.depth, topLevel:false, proc:ctx.proc});
  }

  async listExprValue(listTokens, env, ctx) {
    const p = new Parser(asCodeTokens(listTokens), this);
    p.skipNl();
    if (p.atEnd()) throw new LogoError(T('emptyCond'));
    const e = p.parseExpr(0);
    return this.evalNode(e, env, {depth:ctx.depth, topLevel:false, proc:ctx.proc});
  }

  async run(src) {
    const toks = tokenize(src);
    // 第一遍：注册全部 TO…END（支持前向引用）
    const p1 = new Parser(toks, this);
    while (!p1.atEnd()) {
      const tk = p1.peek();
      if (tk.t === 'nl') { p1.i++; continue; }
      if (p1.isWord(tk, 'TO')) { p1.parseDef(); continue; }
      p1.i++;
    }
    // 第二遍：执行
    const p2 = new Parser(toks, this);
    const env = {locals:new Map(), parent:null};
    const ctx = {depth:0, topLevel:true, proc:null};
    try {
      while (!p2.atEnd()) {
        this.checkStop();
        const stmts = p2.parseLine();
        if (stmts.length) await this.execStmts(stmts, env, ctx);
        else if (!p2.atEnd()) p2.i++;
      }
    } catch (e) {
      if (e instanceof StopSignal) { this.backend.output(T('stopped') + '\n', 'warn'); return; }
      if (e instanceof ToplevelSignal) { return; }
      if (e instanceof OutputSignal) { this.backend.output(this.showValue(e.value) + '\n', 'value'); return; }
      if (e instanceof LogoError) { this.backend.output(T('errorPrefix') + e.message + '\n', 'error'); return; }
      throw e;
    }
  }

  /* ---- 值工具 ---- */
  needNum(v, what) { if (!isNum(v)) throw new LogoError(T('needNum', what || T('here'), this.showValue(v))); }
  needWord(v, what) { if (!isWord(v)) throw new LogoError(T('needWord', what || T('here'), this.showValue(v))); }
  needList(v, what) { if (!isList(v)) throw new LogoError(T('needList', what || T('here'), this.showValue(v))); }
  truthy(v) {
    if (v === true || (isWord(v) && v.toUpperCase() === 'TRUE')) return true;
    if (v === false || (isWord(v) && v.toUpperCase() === 'FALSE')) return false;
    throw new LogoError(T('condBool', this.showValue(v)));
  }
  bool(b) { return b ? 'TRUE' : 'FALSE'; }
  equal(a, b) {
    if (isNum(a) && isNum(b)) return a === b;
    if (isWord(a) && isWord(b)) return a.toUpperCase() === b.toUpperCase();
    if (isList(a) && isList(b)) return this.showValue(a) === this.showValue(b);
    return false;
  }
  formatNumber(v) {
    if (!isNum(v)) return String(v);
    if (Number.isInteger(v)) return String(v === 0 ? 0 : v);
    if (this.precision >= 0) return String(parseFloat(v.toFixed(Math.min(15, this.precision))));
    return String(v);
  }
  // 扁平显示（PR 用，表去括号）
  flatValue(v) {
    if (v === undefined) throw new LogoError(T('noOutput'));
    if (isNum(v)) return this.formatNumber(v);
    if (isWord(v)) return v;
    return v.map(t => this.flatValue(tokenToValue(t))).join(' ');
  }
  // 完整显示（SHOW 用，表带括号）
  showValue(v) {
    if (isNum(v)) return this.formatNumber(v);
    if (isWord(v)) return v;
    return '[' + v.map(t => { const x = tokenToValue(t); return isList(x) ? this.showValue(x) : this.flatValue(x); }).join(' ') + ']';
  }

  /* ---- 内置指令注册 ---- */
  B(name, aliases, arity, min, max, group, syntax, desc, fn) {
    const en = EN_HELP[name];
    const entry = {name, aliases, arity, min, max, group, syntax, desc, fn, enSyn: en ? en[0] : syntax, enDesc: en ? en[1] : desc};
    this.builtins[name] = entry;
    for (const a of aliases) this.builtins[a] = entry;
    this.helpEntries.push(entry);
  }

  registerBuiltins() {
    const L = (logo) => logo;
    const num1 = (f) => async (a, logo) => { logo.needNum(a[0], this.name); return f(a[0]); };

    /* A. 海龟绘图 */
    this.B('FORWARD', ['FD'], 1, 1, 1, '海龟绘图', 'FD 步数', '前进（沿当前方向）',
      async (a, logo) => { logo.needNum(a[0], 'FD'); await logo.eachActive(t => { const r = t.h*Math.PI/180; logo.moveBy(t, a[0]*Math.sin(r), a[0]*Math.cos(r)); }); });
    this.B('BACK', ['BK'], 1, 1, 1, '海龟绘图', 'BK 步数', '后退',
      async (a, logo) => { logo.needNum(a[0], 'BK'); await logo.eachActive(t => { const r = t.h*Math.PI/180; logo.moveBy(t, -a[0]*Math.sin(r), -a[0]*Math.cos(r)); }); });
    this.B('RIGHT', ['RT'], 1, 1, 1, '海龟绘图', 'RT 角度', '右转（顺时针，度）',
      async (a, logo) => { logo.needNum(a[0], 'RT'); await logo.eachActive(t => { t.h = ((t.h + a[0]) % 360 + 360) % 360; }); });
    this.B('LEFT', ['LT'], 1, 1, 1, '海龟绘图', 'LT 角度', '左转（逆时针，度）',
      async (a, logo) => { logo.needNum(a[0], 'LT'); await logo.eachActive(t => { t.h = ((t.h - a[0]) % 360 + 360) % 360; }); });
    this.B('PENUP', ['PU'], 0, 0, 0, '海龟绘图', 'PU', '抬笔（移动不留痕迹）',
      async (a, logo) => { await logo.eachActive(t => { t.pen = 'up'; }); });
    this.B('PENDOWN', ['PD'], 0, 0, 0, '海龟绘图', 'PD', '落笔（移动留痕迹）',
      async (a, logo) => { await logo.eachActive(t => { t.pen = 'down'; }); });
    this.B('PENERASE', ['PE'], 0, 0, 0, '海龟绘图', 'PE', '笔擦（走过处擦除，PD 恢复）',
      async (a, logo) => { await logo.eachActive(t => { t.pen = 'erase'; }); });
    this.B('PENREVERSE', ['PX'], 0, 0, 0, '海龟绘图', 'PX', '反笔（异或绘图，扩展）',
      async (a, logo) => { await logo.eachActive(t => { t.pen = 'reverse'; }); });
    this.B('PENPAINT', ['PP'], 0, 0, 0, '海龟绘图', 'PP', '进入绘图状态（恢复画笔）',
      async (a, logo) => { await logo.eachActive(t => { t.pen = 'down'; }); });
    this.B('SHOWTURTLE', ['ST'], 0, 0, 0, '海龟绘图', 'ST', '显示海龟',
      async (a, logo) => { await logo.eachActive(t => { t.visible = true; }); });
    this.B('HIDETURTLE', ['HT'], 0, 0, 0, '海龟绘图', 'HT', '隐藏海龟',
      async (a, logo) => { await logo.eachActive(t => { t.visible = false; }); });
    this.B('HOME', [], 0, 0, 0, '海龟绘图', 'HOME', '回原点 (0,0)，方向归 0',
      async (a, logo) => { await logo.eachActive(t => { logo.moveTo(t, 0, 0); t.h = 0; }); });
    this.B('CLEARSCREEN', ['CS'], 0, 0, 0, '海龟绘图', 'CS', '清屏，海龟回原点（笔色/底色不变）',
      async (a, logo) => { logo.backend.clearDraw(); for (const t of logo.turtles.values()) { t.x = 0; t.y = 0; t.h = 0; t.pen = 'down'; } await logo.pace(); });
    this.B('CLEAN', [], 0, 0, 0, '海龟绘图', 'CLEAN', '清图（海龟位置/角度/笔色不变）',
      async (a, logo) => { logo.backend.clearDraw(); await logo.pace(); });
    this.B('DRAW', [], 0, 0, 0, '海龟绘图', 'DRAW', '初始化：清屏、海龟/笔色/底色恢复初始',
      async (a, logo) => {
        logo.backend.clearDraw();
        logo.bgCode = 15; logo.bgRGB = PALETTE[15]; logo.pattern = 0;
        logo.backend.setBackground(logo.bgRGB, 0);
        logo.boundary = 'wrap';
        logo.turtles.clear(); logo.turtles.set(0, logo.makeTurtle(0)); logo.active = [0];
        await logo.pace();
      });
    this.B('SETPC', [], 1, 1, 1, '海龟绘图', 'SETPC 颜色', '设笔色（0–15 或 [r g b]）',
      async (a, logo) => { const c = logo.resolveColor(a[0]); await logo.eachActive(t => { t.colorCode = c.code; t.color = c.rgb; }); });
    this.B('SETBG', [], 1, 1, 1, '海龟绘图', 'SETBG 颜色', '设背景色（0–15 或 [r g b]）',
      async (a, logo) => { const c = logo.resolveColor(a[0]); logo.bgCode = c.code; logo.bgRGB = c.rgb; logo.backend.setBackground(c.rgb, logo.pattern); await logo.pace(); });
    this.B('SETWIDTH', ['SETW'], 1, 1, 1, '海龟绘图', 'SETW 宽度', '设笔粗（点）',
      async (a, logo) => { logo.needNum(a[0], 'SETW'); const w = Math.max(1, a[0]); await logo.eachActive(t => { t.width = w; }); });
    this.B('SETX', [], 1, 1, 1, '海龟绘图', 'SETX x', '横向定位到 x',
      async (a, logo) => { logo.needNum(a[0], 'SETX'); await logo.eachActive(t => logo.moveTo(t, a[0], t.y)); });
    this.B('SETY', [], 1, 1, 1, '海龟绘图', 'SETY y', '纵向定位到 y',
      async (a, logo) => { logo.needNum(a[0], 'SETY'); await logo.eachActive(t => logo.moveTo(t, t.x, a[0])); });
    this.B('SETXY', [], 2, 2, 2, '海龟绘图', 'SETXY x y', '定位到 (x,y)',
      async (a, logo) => { logo.needNum(a[0], 'SETXY'); logo.needNum(a[1], 'SETXY'); await logo.eachActive(t => logo.moveTo(t, a[0], a[1])); });
    this.B('SETHEADING', ['SETH', 'SETHEAD'], 1, 1, 1, '海龟绘图', 'SETH 角度', '设定方向（0 朝上，顺时针）',
      async (a, logo) => { logo.needNum(a[0], 'SETH'); await logo.eachActive(t => { t.h = ((a[0] % 360) + 360) % 360; }); });
    this.B('XCOR', [], 0, 0, 0, '海龟绘图', 'XCOR', '输出海龟 X 坐标', async (a, logo) => logo.first().x);
    this.B('YCOR', [], 0, 0, 0, '海龟绘图', 'YCOR', '输出海龟 Y 坐标', async (a, logo) => logo.first().y);
    this.B('GETXY', [], 0, 0, 0, '海龟绘图', 'GETXY', '输出海龟坐标表 [x y]',
      async (a, logo) => { const t = logo.first(); return [valueToToken(t.x), valueToToken(t.y)]; });
    this.B('HEADING', [], 0, 0, 0, '海龟绘图', 'HEADING', '输出海龟方向角', async (a, logo) => logo.first().h);
    this.B('FILL', [], 0, 0, 0, '海龟绘图', 'FILL', '用当前笔色填充海龟所在封闭区域',
      async (a, logo) => { await logo.eachActive(t => logo.backend.fill(t.x, t.y, t.color)); });
    this.B('DOT', [], 1, 1, 1, '海龟绘图', 'DOT [x y]', '在坐标处画点',
      async (a, logo) => { logo.needList(a[0], 'DOT'); const p = a[0].map(tokenToValue); if (p.length !== 2) throw new LogoError(T('needXY', 'DOT')); logo.needNum(p[0], 'DOT'); logo.needNum(p[1], 'DOT'); await logo.eachActive(t => logo.backend.dot(p[0], p[1], {color:t.color, width:t.width})); });
    this.B('STAMPOVAL', [], 2, 2, 3, '海龟绘图', 'STAMPOVAL 横半径 纵半径 ["TRUE]', '以海龟为中心画椭圆；第三参 TRUE 填充',
      async (a, logo) => { logo.needNum(a[0], 'STAMPOVAL'); logo.needNum(a[1], 'STAMPOVAL'); const fill = a.length > 2 && isWord(a[2]) && a[2].toUpperCase() === 'TRUE'; await logo.eachActive(t => logo.backend.oval(t.x, t.y, Math.abs(a[0]), Math.abs(a[1]), {color:t.color, width:t.width, fill})); });
    this.B('STAMPRECT', [], 2, 2, 3, '海龟绘图', 'STAMPRECT 宽 高 ["TRUE]', '以海龟为中心画矩形；第三参 TRUE 填充',
      async (a, logo) => { logo.needNum(a[0], 'STAMPRECT'); logo.needNum(a[1], 'STAMPRECT'); const fill = a.length > 2 && isWord(a[2]) && a[2].toUpperCase() === 'TRUE'; await logo.eachActive(t => logo.backend.rect(t.x, t.y, Math.abs(a[0]), Math.abs(a[1]), {color:t.color, width:t.width, fill})); });
    this.B('TT', ['LABEL'], 1, 1, 1, '海龟绘图', 'TT 字或表', '在画图区海龟位置显示文字',
      async (a, logo) => { const s = logo.flatValue(a[0]); const size = 12 + 4*(logo.first().width - 1); await logo.eachActive(t => logo.backend.text(t.x, t.y, s, {color:t.color, size})); });

    /* B. 屏幕与状态 */
    this.B('SPLITSCREEN', ['SS'], 0, 0, 0, '屏幕状态', 'SS', '图文混合屏', async (a, logo) => { logo.screenMode = 'ss'; logo.backend.setScreenMode('ss'); });
    this.B('FULLSCREEN', ['FS'], 0, 0, 0, '屏幕状态', 'FS', '全图形屏', async (a, logo) => { logo.screenMode = 'fs'; logo.backend.setScreenMode('fs'); });
    this.B('TEXTSCREEN', ['TS'], 0, 0, 0, '屏幕状态', 'TS', '全文字屏', async (a, logo) => { logo.screenMode = 'ts'; logo.backend.setScreenMode('ts'); });
    this.B('NODRAW', ['ND'], 0, 0, 0, '屏幕状态', 'ND', '全文字屏并清图', async (a, logo) => { logo.screenMode = 'ts'; logo.backend.setScreenMode('ts'); logo.backend.clearDraw(); });
    this.B('CLEARTEXT', ['CT'], 0, 0, 0, '屏幕状态', 'CT', '清除文字区', async (a, logo) => { logo.backend.clearText(); });
    this.B('WRAP', [], 0, 0, 0, '屏幕状态', 'WRAP', '环绕：越界从对边绕回', async (a, logo) => { logo.boundary = 'wrap'; });
    this.B('WINDOW', ['WI'], 0, 0, 0, '屏幕状态', 'WINDOW', '穿透：海龟可超出绘图区', async (a, logo) => { logo.boundary = 'window'; });
    this.B('FENCE', ['FE'], 0, 0, 0, '屏幕状态', 'FENCE', '围栏：越界报错', async (a, logo) => { logo.boundary = 'fence'; });
    this.B('SETPATTERN', [], 1, 1, 1, '屏幕状态', 'SETPATTERN 0–11', '设置背景图案',
      async (a, logo) => { logo.needNum(a[0], 'SETPATTERN'); const n = Math.round(a[0]); if (n < 0 || n > 11) throw new LogoError(T('patternRange')); logo.pattern = n; logo.backend.setBackground(logo.bgRGB, n); await logo.pace(); });
    this.B('BGPATTERN', [], 0, 0, 0, '屏幕状态', 'BGPATTERN', '输出背景图案号', async (a, logo) => logo.pattern);
    this.B('BACKGROUND', ['BG'], 0, 0, 0, '屏幕状态', 'BG', '输出背景色代码', async (a, logo) => logo.bgCode);
    this.B('DOTCOLOR', [], 1, 1, 1, '屏幕状态', 'DOTCOLOR [x y]', '输出屏幕某点颜色代码',
      async (a, logo) => { logo.needList(a[0], 'DOTCOLOR'); const p = a[0].map(tokenToValue); if (p.length !== 2) throw new LogoError(T('needXY', 'DOTCOLOR')); const px = logo.backend.readPixel(p[0], p[1]); let best = 0, bd = Infinity; for (let c = 0; c < 16; c++) { const m = /^#(..)(..)(..)$/.exec(PALETTE[c]); const r = parseInt(m[1],16), g = parseInt(m[2],16), b = parseInt(m[3],16); const d = (r-px.r)**2 + (g-px.g)**2 + (b-px.b)**2; if (d < bd) { bd = d; best = c; } } return best; });
    this.B('SF', [], 0, 0, 0, '屏幕状态', 'SF', '屏幕状态信息',
      async (a, logo) => { logo.backend.output(T('sfLine', logo.W, logo.H, logo.screenMode.toUpperCase(), logo.bgCode, logo.pattern, logo.boundary.toUpperCase()) + '\n', 'info'); });
    this.B('TF', [], 0, 0, 0, '屏幕状态', 'TF', '海龟状态信息',
      async (a, logo) => { for (const t of logo.activeTurtles()) logo.backend.output(T('tfLine', t.id, logo.formatNumber(t.x), logo.formatNumber(t.y), logo.formatNumber(t.h), T('pen' + t.pen[0].toUpperCase() + t.pen.slice(1)), t.colorCode, t.width, t.visible ? T('yes') : T('no')) + '\n', 'info'); });

    /* C. 控制流 */
    this.B('REPEAT', ['RP'], 2, 2, 2, '控制流', 'REPEAT 次数 [命令组]', '重复执行',
      async (a, logo, ctx, env) => { logo.needNum(a[0], 'REPEAT'); logo.needList(a[1], 'REPEAT'); const n = Math.floor(a[0]); if (n < 0) throw new LogoError(T('repeatNeg')); for (let i = 0; i < n; i++) { logo.checkStop(); await logo.execList(a[1], env, ctx); } });
    this.B('WHILE', [], 2, 2, 2, '控制流', 'WHILE [条件] [命令组]', '当条件为真时循环',
      async (a, logo, ctx, env) => { logo.needList(a[0], 'WHILE'); logo.needList(a[1], 'WHILE'); let guard = 0; while (logo.truthy(await logo.listExprValue(a[0], env, ctx))) { logo.checkStop(); await logo.execList(a[1], env, ctx); if (++guard > 1000000) throw new LogoError(T('whileLimit')); } });
    this.B('IF', [], 2, 2, 3, '控制流', 'IF 条件 [真] ([ELSE] [假])', '条件执行（支持 THEN/ELSE）',
      async (a, logo, ctx, env) => { logo.needList(a[1], 'IF'); if (logo.truthy(a[0])) await logo.execList(a[1], env, ctx); else if (a[2] !== undefined) { logo.needList(a[2], 'IF'); await logo.execList(a[2], env, ctx); } });
    this.B('IFELSE', [], 3, 3, 3, '控制流', 'IFELSE 条件 [真] [假]', '条件执行（扩展）',
      async (a, logo, ctx, env) => { logo.needList(a[1], 'IFELSE'); logo.needList(a[2], 'IFELSE'); if (logo.truthy(a[0])) await logo.execList(a[1], env, ctx); else await logo.execList(a[2], env, ctx); });
    this.B('TEST', [], 1, 1, 1, '控制流', 'TEST 条件', '测试条件，供 IFT/IFF 使用',
      async (a, logo) => { logo.testResult = logo.truthy(a[0]); });
    this.B('IFTRUE', ['IFT'], 1, 1, 1, '控制流', 'IFT [命令组]', '测试为真时执行',
      async (a, logo, ctx, env) => { logo.needList(a[0], 'IFT'); if (logo.testResult === true) await logo.execList(a[0], env, ctx); });
    this.B('IFFALSE', ['IFF'], 1, 1, 1, '控制流', 'IFF [命令组]', '测试为假时执行',
      async (a, logo, ctx, env) => { logo.needList(a[0], 'IFF'); if (logo.testResult === false) await logo.execList(a[0], env, ctx); });
    this.B('FOR', [], 4, 4, 5, '控制流', 'FOR "变量 初值 终值 [循环体] (步长)', '计数循环',
      async (a, logo, ctx, env) => {
        logo.needWord(a[0], 'FOR'); logo.needNum(a[1], 'FOR'); logo.needNum(a[2], 'FOR'); logo.needList(a[3], 'FOR');
        const name = a[0].toUpperCase(); const start = a[1], end = a[2]; const step = a.length > 4 ? a[4] : 1;
        logo.needNum(step, 'FOR'); if (step === 0) throw new LogoError(T('forStep'));
        let guard = 0;
        for (let i = start; step > 0 ? i <= end : i >= end; i += step) {
          logo.checkStop(); logo.setVar(name, i, env); await logo.execList(a[3], env, ctx);
          if (++guard > 1000000) throw new LogoError(T('forLimit'));
        }
      });
    this.B('STOP', [], 0, 0, 0, '控制流', 'STOP', '停止当前过程', async () => { throw new StopSignal(); });
    this.B('TOPLEVEL', [], 0, 0, 0, '控制流', 'TOPLEVEL', '停止全部执行，回顶层', async () => { throw new ToplevelSignal(); });
    this.B('OUTPUT', ['OP'], 1, 1, 1, '控制流', 'OP 值', '结束过程并返回值', async (a) => { throw new OutputSignal(a[0]); });
    this.B('PAUSE', [], 0, 0, 0, '控制流', 'PAUSE', '暂停执行（CO 或按钮继续）', async (a, logo) => { await logo.backend.pause(); });
    this.B('CONTINUE', ['CO'], 0, 0, 0, '控制流', 'CO', '继续被暂停的执行', async (a, logo) => { logo.backend.resume(); });
    this.B('RUN', [], 1, 1, 1, '控制流', 'RUN 表或字', '运行表/字中的命令',
      async (a, logo, ctx, env) => { if (isList(a[0])) await logo.execList(a[0], env, ctx); else if (isWord(a[0])) await logo.run(a[0]); else throw new LogoError(T('runType')); });
    this.B('GO', [], 1, 1, 1, '控制流', 'GO 过程名', '转到并执行过程',
      async (a, logo, ctx) => { logo.needWord(a[0], 'GO'); const name = a[0].toUpperCase(); const pr = logo.procs[name]; if (!pr) throw new LogoError(T('noProc', name)); if (pr.params.length) throw new LogoError(T('goParams', name)); return logo.callProc(pr, [], ctx); });
    this.B('WAIT', [], 1, 1, 1, '控制流', 'WAIT n', '等待 n×0.01 秒',
      async (a, logo) => { logo.needNum(a[0], 'WAIT'); await logo.backend.wait(Math.max(0, a[0]) * 10); });
    this.B('BYE', [], 0, 0, 0, '控制流', 'BYE', '退出 LOGO', async (a, logo) => { logo.backend.bye(); throw new ToplevelSignal(); });
    this.B('DOS', [], 0, 0, 0, '控制流', '(DOS)', '暂退到 DOS（网页版提示）', async (a, logo) => { logo.backend.dosStub(); });
    this.B('EXIT', [], 0, 0, 0, '控制流', 'EXIT', '由 DOS 返回（网页版提示）', async (a, logo) => { logo.backend.exitStub(); });
    this.B('FM', [], 0, 0, 0, '控制流', 'FM', '保留指令（词条未给出说明）', async (a, logo) => { logo.backend.output(T('fmReserved') + '\n', 'info'); });

    /* D. 过程与工作区 */
    this.B('DEFINE', [], 2, 2, 2, '过程工作区', 'DEFINE "名 [[参数][体]]', '用表定义过程',
      async (a, logo) => {
        logo.needWord(a[0], 'DEFINE'); logo.needList(a[1], 'DEFINE');
        const parts = a[1].map(tokenToValue);
        if (parts.length !== 2 || !isList(parts[0]) || !isList(parts[1])) throw new LogoError(T('defineForm'));
        const params = parts[0].map(t => { const w = tokenToValue(t); if (!isWord(w)) throw new LogoError(T('paramWord')); return w.replace(/^:/, '').toUpperCase(); });
        const name = a[0].toUpperCase();
        const src = 'TO ' + name + params.map(p => ' :' + p.toLowerCase()).join('') + '\n' + parts[1].map(tokenToSource).join(' ') + '\nEND';
        logo.defineProc(name, params, parts[1], src);
      });
    this.B('POTS', [], 0, 0, 0, '过程工作区', 'POTS', '显示所有过程名',
      async (a, logo) => { const names = Object.keys(logo.procs); logo.backend.output(names.length ? names.join('\n') + '\n' : T('noProcs') + '\n', 'info'); });
    this.B('PRINTOUT', ['PO'], 1, 1, 1, '过程工作区', 'PO 名/名表/ALL', '显示过程内容',
      async (a, logo) => { logo.poHelper(a[0], false); });
    this.B('POPS', [], 0, 0, 0, '过程工作区', 'POPS', '显示所有过程内容',
      async (a, logo) => { logo.poHelper('ALL', false); });
    this.B('POALL', [], 0, 0, 0, '过程工作区', 'PO ALL', '显示所有过程和变量',
      async (a, logo) => { logo.poHelper('ALL', true); });
    this.B('ERASE', ['ER'], 1, 1, 1, '过程工作区', 'ER 名/名表/ALL', '删除过程',
      async (a, logo) => {
        if (isWord(a[0]) && a[0].toUpperCase() === 'ALL') { logo.procs = {}; logo.backend.output(T('erasedAll') + '\n', 'info'); return; }
        const names = isList(a[0]) ? a[0].map(t => String(tokenToValue(t)).toUpperCase()) : [String(a[0]).toUpperCase()];
        for (const nm of names) { if (logo.procs[nm]) delete logo.procs[nm]; else logo.backend.output(T('noProc', nm) + '\n', 'warn'); }
      });
    this.B('EDIT', [], 0, 0, 1, '过程工作区', 'EDIT (名/名表/ALL)', '把过程源码载入编辑区',
      async (a, logo) => {
        let src;
        if (a.length === 0 || (isWord(a[0]) && a[0].toUpperCase() === 'ALL')) src = logo.workspaceSource();
        else if (isList(a[0])) src = a[0].map(t => { const nm = String(tokenToValue(t)).toUpperCase(); return logo.procs[nm] ? logo.procs[nm].src : ''; }).filter(Boolean).join('\n\n');
        else { const nm = String(a[0]).toUpperCase(); src = logo.procs[nm] ? logo.procs[nm].src : ''; if (!src) logo.backend.output(T('noProc', nm) + '\n', 'warn'); }
        logo.backend.editSource(src);
      });

    /* E. 变量与数值 */
    this.B('MAKE', [], 2, 2, 2, '变量数值', 'MAKE "名 值', '赋值',
      async (a, logo, ctx, env) => { logo.needWord(a[0], 'MAKE'); logo.setVar(a[0].toUpperCase(), a[1], env); });
    this.B('LOCAL', [], 1, 1, 1, '变量数值', 'LOCAL "名', '声明局部变量（扩展）',
      async (a, logo, ctx, env) => { logo.needWord(a[0], 'LOCAL'); if (env && env.locals) env.locals.set(a[0].toUpperCase(), undefined); });
    this.B('THING', [], 1, 1, 1, '变量数值', 'THING "名', '取变量值（扩展）',
      async (a, logo, ctx, env) => { logo.needWord(a[0], 'THING'); const v = logo.lookupVar(a[0].toUpperCase(), env); if (v === undefined) throw new LogoError(a[0] + ' 没有值'); return v; });
    this.B('TRUE', [], 0, 0, 0, '变量数值', 'TRUE', '真', async () => 'TRUE');
    this.B('FALSE', [], 0, 0, 0, '变量数值', 'FALSE', '假', async () => 'FALSE');
    this.B('ALL', [], 0, 0, 0, '过程工作区', 'ALL', '全部（用于 ER / PO / EDIT）', async () => 'ALL');
    this.B('PI', [], 0, 0, 0, '变量数值', 'PI', '圆周率', async () => Math.PI);
    this.B('PRECISION', [], 1, 1, 1, '变量数值', 'PRECISION n', '数字显示精度（小数位）',
      async (a, logo) => { logo.needNum(a[0], 'PRECISION'); logo.precision = Math.max(0, Math.min(15, Math.round(a[0]))); });
    this.B('SUM', [], 2, 2, Infinity, '变量数值', 'SUM a b …', '求和',
      async (a, logo) => { let s = 0; for (const v of a) { logo.needNum(v, 'SUM'); s += v; } return s; });
    this.B('DIFFERENCE', [], 2, 2, 2, '变量数值', 'DIFFERENCE a b', '求差（扩展）',
      async (a, logo) => { logo.needNum(a[0], 'DIFFERENCE'); logo.needNum(a[1], 'DIFFERENCE'); return a[0] - a[1]; });
    this.B('PRODUCT', [], 2, 2, Infinity, '变量数值', 'PRODUCT a b …', '求积',
      async (a, logo) => { let s = 1; for (const v of a) { logo.needNum(v, 'PRODUCT'); s *= v; } return s; });
    this.B('QUOTIENT', [], 2, 2, 2, '变量数值', 'QUOTIENT a b', '求商（整数部分）',
      async (a, logo) => { logo.needNum(a[0], 'QUOTIENT'); logo.needNum(a[1], 'QUOTIENT'); if (a[1] === 0) throw new LogoError(T('divZero')); return Math.trunc(a[0] / a[1]); });
    this.B('REMAINDER', [], 2, 2, 2, '变量数值', 'REMAINDER a b', '求余数',
      async (a, logo) => { logo.needNum(a[0], 'REMAINDER'); logo.needNum(a[1], 'REMAINDER'); if (a[1] === 0) throw new LogoError(T('divZero')); return a[0] - Math.trunc(a[0] / a[1]) * a[1]; });
    this.B('INT', [], 1, 1, 1, '变量数值', 'INT x', '取整（截去小数）', async (a, logo) => { logo.needNum(a[0], 'INT'); return Math.trunc(a[0]); });
    this.B('ROUND', [], 1, 1, 1, '变量数值', 'ROUND x', '四舍五入', async (a, logo) => { logo.needNum(a[0], 'ROUND'); return Math.round(a[0]); });
    this.B('SQRT', [], 1, 1, 1, '变量数值', 'SQRT x', '平方根', async (a, logo) => { logo.needNum(a[0], 'SQRT'); if (a[0] < 0) throw new LogoError(T('sqrtNeg')); return Math.sqrt(a[0]); });
    this.B('ABS', [], 1, 1, 1, '变量数值', 'ABS x', '绝对值', async (a, logo) => { logo.needNum(a[0], 'ABS'); return Math.abs(a[0]); });
    this.B('RANDOM', [], 1, 1, 1, '变量数值', 'RANDOM n', '1 到 n 的随机整数',
      async (a, logo) => { logo.needNum(a[0], 'RANDOM'); const n = Math.floor(a[0]); if (n < 1) throw new LogoError(T('randomMin')); return 1 + Math.floor(Math.random() * n); });
    this.B('EXP', [], 1, 1, 1, '变量数值', 'EXP x', '自然指数 e^x', async (a, logo) => { logo.needNum(a[0], 'EXP'); return Math.exp(a[0]); });
    this.B('LOG', [], 1, 1, 1, '变量数值', 'LOG x', '自然对数', async (a, logo) => { logo.needNum(a[0], 'LOG'); if (a[0] <= 0) throw new LogoError(T('logPos')); return Math.log(a[0]); });
    this.B('SIN', [], 1, 1, 1, '变量数值', 'SIN 角度', '正弦（角度制）', async (a, logo) => { logo.needNum(a[0], 'SIN'); return Math.sin(a[0] * Math.PI / 180); });
    this.B('COS', [], 1, 1, 1, '变量数值', 'COS 角度', '余弦（角度制）', async (a, logo) => { logo.needNum(a[0], 'COS'); return Math.cos(a[0] * Math.PI / 180); });
    this.B('ARCTAN', [], 1, 1, 1, '变量数值', 'ARCTAN x', '反正切（角度制，扩展）', async (a, logo) => { logo.needNum(a[0], 'ARCTAN'); return Math.atan(a[0]) * 180 / Math.PI; });
    this.B('LSH', [], 2, 2, 2, '变量数值', 'LSH a b', '移位：b≥0 为 a÷2^b 取整，b<0 为 a×2^(-b)（按词条）',
      async (a, logo) => { logo.needNum(a[0], 'LSH'); logo.needNum(a[1], 'LSH'); const b = Math.trunc(a[1]); return b >= 0 ? Math.trunc(a[0] / Math.pow(2, b)) : Math.trunc(a[0] * Math.pow(2, -b)); });
    this.B('AND', [], 2, 2, Infinity, '变量数值', 'AND a b …', '逻辑与',
      async (a, logo) => { let r = true; for (const v of a) r = logo.truthy(v) && r; return logo.bool(r); });
    this.B('OR', [], 2, 2, Infinity, '变量数值', 'OR a b …', '逻辑或',
      async (a, logo) => { let r = false; for (const v of a) r = logo.truthy(v) || r; return logo.bool(r); });
    this.B('NOT', [], 1, 1, 1, '变量数值', 'NOT a', '逻辑非（扩展）', async (a, logo) => logo.bool(!logo.truthy(a[0])));
    this.B('EQUALP', [], 2, 2, 2, '变量数值', 'EQUALP a b', '相等？（扩展）', async (a, logo) => logo.bool(logo.equal(a[0], a[1])));
    this.B('NOTEQUALP', [], 2, 2, 2, '变量数值', 'NOTEQUALP a b', '不等？（扩展）', async (a, logo) => logo.bool(!logo.equal(a[0], a[1])));
    this.B('LESSP', [], 2, 2, 2, '变量数值', 'LESSP a b', '小于？（扩展）', async (a, logo) => { logo.needNum(a[0], 'LESSP'); logo.needNum(a[1], 'LESSP'); return logo.bool(a[0] < a[1]); });
    this.B('GREATERP', [], 2, 2, 2, '变量数值', 'GREATERP a b', '大于？（扩展）', async (a, logo) => { logo.needNum(a[0], 'GREATERP'); logo.needNum(a[1], 'GREATERP'); return logo.bool(a[0] > a[1]); });

    /* F. 字表处理与输入 */
    const firstLast = (a, logo, which) => {
      const v = a[0];
      if (isWord(v)) { if (!v.length) throw new LogoError(T('emptyFirstLast')); return which === 'first' ? v[0] : v[v.length-1]; }
      if (isList(v)) { if (!v.length) throw new LogoError(T('emptyListFirstLast')); return tokenToValue(which === 'first' ? v[0] : v[v.length-1]); }
      throw new LogoError(T('firstLastType'));
    };
    this.B('FIRST', [], 1, 1, 1, '字表处理', 'FIRST 字/表', '取首', async (a, logo) => firstLast(a, logo, 'first'));
    this.B('LAST', [], 1, 1, 1, '字表处理', 'LAST 字/表', '取尾', async (a, logo) => firstLast(a, logo, 'last'));
    this.B('BUTFIRST', ['BF'], 1, 1, 1, '字表处理', 'BF 字/表', '去首',
      async (a, logo) => { const v = a[0]; if (isWord(v)) return v.slice(1); if (isList(v)) return v.slice(1); throw new LogoError(T('bfType')); });
    this.B('BUTLAST', ['BL'], 1, 1, 1, '字表处理', 'BL 字/表', '去尾',
      async (a, logo) => { const v = a[0]; if (isWord(v)) return v.slice(0, -1); if (isList(v)) return v.slice(0, -1); throw new LogoError(T('blType')); });
    this.B('EMPTYP', ['EMPTY?'], 1, 1, 1, '字表处理', 'EMPTY? 字/表', '是否为空',
      async (a, logo) => { const v = a[0]; if (isWord(v)) return logo.bool(v.length === 0); if (isList(v)) return logo.bool(v.length === 0); throw new LogoError(T('emptyType')); });
    this.B('COUNT', [], 1, 1, 1, '字表处理', 'COUNT 字/表', '测长',
      async (a, logo) => { const v = a[0]; if (isWord(v) || isList(v)) return v.length; throw new LogoError(T('countType')); });
    this.B('ITEM', [], 2, 2, 2, '字表处理', 'ITEM k 字/表', '取第 k 个元素（1 起）',
      async (a, logo) => { logo.needNum(a[0], 'ITEM'); const k = Math.floor(a[0]); const v = a[1]; if (isWord(v)) { if (k < 1 || k > v.length) throw new LogoError(T('itemRange')); return v[k-1]; } if (isList(v)) { if (k < 1 || k > v.length) throw new LogoError(T('itemRange')); return tokenToValue(v[k-1]); } throw new LogoError(T('itemType')); });
    this.B('WORD', [], 2, 2, Infinity, '字表处理', 'WORD a b …', '连接字',
      async (a, logo) => { let s = ''; for (const v of a) { if (isList(v)) throw new LogoError(T('wordList')); s += logo.flatValue(v); } return s; });
    this.B('SENTENCE', ['SE'], 2, 2, Infinity, '字表处理', 'SE a b …', '连接字与表（表展开一层）',
      async (a, logo) => { const out = []; for (const v of a) { if (isList(v)) out.push(...v); else out.push(valueToToken(v)); } return out; });
    this.B('FPUT', [], 2, 2, 2, '字表处理', 'FPUT 元素 字/表', '连接到首',
      async (a, logo) => { const v = a[1]; if (isWord(v)) { if (isList(a[0])) throw new LogoError(T('fputWord')); return logo.flatValue(a[0]) + v; } if (isList(v)) return [valueToToken(a[0]), ...v]; throw new LogoError(T('fputType')); });
    this.B('LPUT', [], 2, 2, 2, '字表处理', 'LPUT 元素 字/表', '连接到尾',
      async (a, logo) => { const v = a[1]; if (isWord(v)) { if (isList(a[0])) throw new LogoError(T('lputWord')); return v + logo.flatValue(a[0]); } if (isList(v)) return [...v, valueToToken(a[0])]; throw new LogoError(T('lputType')); });
    this.B('LIST', [], 2, 2, Infinity, '字表处理', 'LIST a b …', '组成表',
      async (a) => a.map(valueToToken));
    this.B('ASCII', [], 1, 1, 1, '字表处理', 'ASCII "字符', '输出字符的 ASCII 码',
      async (a, logo) => { logo.needWord(a[0], 'ASCII'); if (!a[0].length) throw new LogoError(T('asciiEmpty')); return a[0].charCodeAt(0); });
    this.B('CHAR', [], 1, 1, 1, '字表处理', 'CHAR n', '输出 ASCII 码对应字符',
      async (a, logo) => { logo.needNum(a[0], 'CHAR'); return String.fromCharCode(Math.round(a[0])); });
    this.B('NUMBERP', ['NUMBER?'], 1, 1, 1, '字表处理', 'NUMBER? x', '是否是数', async (a, logo) => logo.bool(isNum(a[0])));
    this.B('WORDP', ['WORD?'], 1, 1, 1, '字表处理', 'WORD? x', '是否是字', async (a, logo) => logo.bool(isWord(a[0])));
    this.B('LISTP', ['LIST?'], 1, 1, 1, '字表处理', 'LIST? x', '是否是表', async (a, logo) => logo.bool(isList(a[0])));
    this.B('KEYP', ['KEY?'], 0, 0, 0, '字表处理', 'KEY?', '是否有键盘输入', async (a, logo) => logo.bool(logo.backend.keyPressed()));
    this.B('READ', [], 0, 0, 0, '字表处理', 'READ', '从键盘接受一串字符（字）', async (a, logo) => await logo.backend.inputLine(T('readPrompt')));
    this.B('READCHAR', ['RC'], 0, 0, 0, '字表处理', 'RC', '接受一个字符', async (a, logo) => await logo.backend.inputChar());
    this.B('READLIST', ['RL'], 0, 0, 0, '字表处理', 'RL', '接受一个表',
      async (a, logo) => { const line = await logo.backend.inputLine(T('rlPrompt')); const r = readList('[' + line + ']', 1); return r.toks; });
    this.B('READQUOTE', ['RQ'], 0, 0, 0, '字表处理', 'RQ', '接受一个字', async (a, logo) => await logo.backend.inputLine(T('rqPrompt')));
    this.B('POS', [], 0, 0, 0, '字表处理', 'POS', '输出坐标表 [x y]（扩展）', async (a, logo) => { const t = logo.first(); return [valueToToken(t.x), valueToToken(t.y)]; });
    this.B('TOWARDS', [], 1, 1, 1, '字表处理', 'TOWARDS [x y]', '朝向某点的角度（扩展）',
      async (a, logo) => { logo.needList(a[0], 'TOWARDS'); const p = a[0].map(tokenToValue); if (p.length !== 2) throw new LogoError(T('needXY', 'TOWARDS')); const t = logo.first(); const ang = Math.atan2(p[0] - t.x, p[1] - t.y) * 180 / Math.PI; return ((ang % 360) + 360) % 360; });

    /* G. 输出与打印 */
    this.B('PRINT', ['PR'], 1, 0, Infinity, '输出打印', 'PR 值 …', '换行打印',
      async (a, logo) => { logo.backend.output(a.map(v => logo.flatValue(v)).join(' ') + '\n', 'print'); });
    this.B('TYPE', [], 1, 0, Infinity, '输出打印', 'TYPE 值 …', '同行打印（不换行）',
      async (a, logo) => { logo.backend.output(a.map(v => logo.flatValue(v)).join(' '), 'print'); });
    this.B('SHOW', [], 1, 1, 1, '输出打印', 'SHOW 值', '屏幕输出（表带括号）',
      async (a, logo) => { logo.backend.output(logo.showValue(a[0]) + '\n', 'print'); });
    this.B('SETCURSOR', [], 1, 1, 1, '输出打印', 'SETCURSOR [列 行]', '设置文字区光标位置',
      async (a, logo) => { logo.needList(a[0], 'SETCURSOR'); const p = a[0].map(tokenToValue); if (p.length !== 2) throw new LogoError(T('setcursorXY')); logo.needNum(p[0], 'SETCURSOR'); logo.needNum(p[1], 'SETCURSOR'); logo.backend.setCursor(Math.max(0, Math.floor(p[0])), Math.max(0, Math.floor(p[1]))); });
    this.B('PRINTSCREEN', ['PS'], 0, 0, 1, '输出打印', 'PS ("TRUE)', '打印屏幕图形',
      async (a, logo) => { logo.backend.printScreen(a.length > 0 && isWord(a[0]) && a[0].toUpperCase() === 'TRUE'); });
    this.B('SETPRINTER', [], 1, 1, 1, '输出打印', 'SETPRINTER 代码', '激活打印机（网页版提示）', async (a, logo) => { logo.backend.setPrinterStub(); });
    this.B('PF', [], 1, 1, 1, '输出打印', 'PF "文件名', '打印文件内容',
      async (a, logo) => { logo.needWord(a[0], 'PF'); const content = await logo.backend.readFile(a[0]); if (content === null) throw new LogoError(T('noFile', a[0])); logo.backend.output(content + '\n', 'print'); });

    /* H. 文件管理 */
    this.B('SAVE', [], 1, 1, 1, '文件管理', 'SAVE "名.LGO', '把工作区过程存盘（并下载）',
      async (a, logo) => { logo.needWord(a[0], 'SAVE'); await logo.backend.saveFile(a[0], logo.workspaceSource()); });
    this.B('LOAD', [], 1, 1, 1, '文件管理', 'LOAD "名.LGO', '读程序文件（虚拟盘或本地）',
      async (a, logo) => { logo.needWord(a[0], 'LOAD'); const content = await logo.backend.loadFile(a[0]); if (content === null) throw new LogoError(T('noFile', a[0])); await logo.run(content); });
    this.B('SAVEPIC', [], 1, 1, 1, '文件管理', 'SAVEPIC "名', '图形存盘为 PNG（并下载）',
      async (a, logo) => { logo.needWord(a[0], 'SAVEPIC'); const url = logo.backend.capture(); await logo.backend.savePic(a[0], url); });
    this.B('LOADPIC', [], 1, 1, 1, '文件管理', 'LOADPIC "名', '读图形文件到画布',
      async (a, logo) => { logo.needWord(a[0], 'LOADPIC'); const url = await logo.backend.loadPic(a[0]); if (url === null) throw new LogoError(T('noPic', a[0])); await logo.backend.drawPicture(url); await logo.pace(); });
    this.B('DIRECTORY', ['DIR'], 0, 0, 1, '文件管理', 'DIR ("通配符)', '列磁盘文件目录',
      async (a, logo) => { const pat = a.length ? String(a[0]) : '*'; const files = logo.backend.dirList(pat); logo.backend.output(files.length ? files.join('\n') + '\n' : '（无匹配文件）\n', 'info'); });
    this.B('DISK', [], 0, 0, 0, '文件管理', 'DISK', '显示当前盘', async (a, logo) => { logo.backend.output(logo.backend.disk() + '\n', 'info'); });
    this.B('SETDISK', [], 1, 1, 1, '文件管理', 'SETDISK "盘符', '设置当前盘',
      async (a, logo) => { logo.needWord(a[0], 'SETDISK'); logo.backend.setDisk(a[0].toUpperCase()); });
    this.B('DELETE', [], 1, 1, 1, '文件管理', 'DELETE "文件名', '删除文件',
      async (a, logo) => { logo.needWord(a[0], 'DELETE'); logo.backend.deleteFile(a[0]); });
    this.B('RENAME', ['REN'], 2, 2, 2, '文件管理', 'RENAME "旧 "新', '文件改名',
      async (a, logo) => { logo.needWord(a[0], 'RENAME'); logo.needWord(a[1], 'RENAME'); logo.backend.renameFile(a[0], a[1]); });

    /* I. 多海龟 */
    this.B('TELL', [], 1, 1, 1, '多海龟', 'TELL [海龟代号表]', '激活指定海龟',
      async (a, logo) => { logo.needList(a[0], 'TELL'); const ids = a[0].map(t => { const v = tokenToValue(t); logo.needNum(v, 'TELL'); const id = Math.floor(v); if (id < 0 || id > 15) throw new LogoError(T('turtleId')); return id; }); if (!ids.length) throw new LogoError(T('tellEmpty')); for (const id of ids) logo.turtle(id); logo.active = ids; await logo.pace(); });
    this.B('ASK', [], 2, 2, 2, '多海龟', 'ASK [代号表] [命令组]', '让指定海龟执行命令',
      async (a, logo, ctx, env) => { logo.needList(a[0], 'ASK'); logo.needList(a[1], 'ASK'); const ids = a[0].map(t => { const v = tokenToValue(t); logo.needNum(v, 'ASK'); const id = Math.floor(v); if (id < 0 || id > 15) throw new LogoError(T('turtleId')); return id; }); const save = logo.active; for (const id of ids) logo.turtle(id); logo.active = ids; try { await logo.execList(a[1], env, ctx); } finally { logo.active = save; } await logo.pace(); });
    this.B('EACH', [], 1, 1, 1, '多海龟', 'EACH [命令组]', '每只活动海龟都执行命令',
      async (a, logo, ctx, env) => { logo.needList(a[0], 'EACH'); const save = logo.active.slice(); for (const id of save) { logo.active = [id]; await logo.execList(a[0], env, ctx); } logo.active = save; await logo.pace(); });
  }

  poHelper(arg, withVars) {
    let names;
    if (isWord(arg) && arg.toUpperCase() === 'ALL') names = Object.keys(this.procs);
    else if (isList(arg)) names = arg.map(t => String(tokenToValue(t)).toUpperCase());
    else names = [String(arg).toUpperCase()];
    const out = [];
    for (const nm of names) { if (this.procs[nm]) out.push(this.procs[nm].src); else out.push(T('noProcParen', nm)); }
    if (withVars) { for (const [k, v] of this.globals) out.push('MAKE "' + k.toLowerCase() + ' ' + this.showValue(v)); }
    this.backend.output((out.length ? out.join('\n\n') : T('noProcs')) + '\n', 'info');
  }
}

const api = { Logo, LogoError, OutputSignal, StopSignal, ToplevelSignal, tokenize, readList, tokenToValue, valueToToken, PALETTE, COLOR_NAMES, GROUP_EN, T, VERSION: '1.1' };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else global.LogoCore = api;
})(typeof window !== 'undefined' ? window : globalThis);