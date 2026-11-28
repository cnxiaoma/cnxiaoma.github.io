/* examples.js — 内置示例（含百度百科词条例程）；name 中文 / en 英文 */
window.EXAMPLES = [
  { name: '正方形', en: 'Square', code: 'REPEAT 4 [FD 100 RT 90]' },
  { name: '长方形（词条 STAMPRECT）', en: 'Rectangle (STAMPRECT)', code: 'TO CFX :A :B\n  STAMPRECT :A :B\nEND\nCFX 180 100' },
  { name: '三角形', en: 'Triangle', code: 'REPEAT 3 [FD 130 RT 120]' },
  { name: '多边形（词条 DBX）', en: 'Polygon (DBX)', code: 'TO DBX :N :B\n  REPEAT :N [FD :B RT 360 / :N]\nEND\nDBX 6 70' },
  { name: '圆（词条 REPEAT 360）', en: 'Circle (REPEAT 360)', code: 'REPEAT 360 [FD 2 RT 1]' },
  { name: '五角星', en: 'Five-point star', code: 'REPEAT 5 [FD 160 RT 144]' },
  { name: '花朵', en: 'Flower', code: 'REPEAT 18 [REPEAT 4 [FD 80 RT 90] RT 20]' },
  { name: '螺旋（递归 + STOP）', en: 'Spiral (recursion + STOP)', code: 'TO LX :B\n  IF :B > 210 [STOP]\n  FD :B RT 91\n  LX :B + 2\nEND\nLX 2' },
  { name: '彩色螺旋（FOR + 笔色）', en: 'Color spiral (FOR + pen colors)', code: 'FOR "i 1 130 [SETPC REMAINDER :i 16 FD :i * 1.6 RT 91]' },
  { name: '嵌套正方形（递归）', en: 'Nested squares (recursion)', code: 'TO QX :B\n  IF :B < 6 [STOP]\n  REPEAT 4 [FD :B RT 90]\n  RT 10\n  QX :B * 0.88\nEND\nQX 190' },
  { name: '递归树', en: 'Recursive tree', code: 'TO TREE :L\n  IF :L < 6 [STOP]\n  FD :L LT 30\n  TREE :L * 0.7\n  RT 60\n  TREE :L * 0.7\n  LT 30 BK :L\nEND\nTREE 110' },
  { name: '印章：空心/实心（词条例程）', en: 'Stamps: outline / filled', code: 'TO KXTY :X :Y\n  STAMPOVAL :X :Y\nEND\nTO SXTY :X :Y\n  (STAMPOVAL :X :Y "TRUE)\nEND\nSETPC 4 SXTY 70 45\nSETPC 2 KXTY 120 80\nSETPC 1 (STAMPRECT 55 55 "TRUE)' },
  { name: '封闭区域填充 FILL', en: 'Flood fill (FILL)', code: 'SETPC 1 REPEAT 4 [FD 130 RT 90]\nPU SETXY 65 65\nSETPC 4 FILL' },
  { name: '多海龟 TELL / ASK / EACH', en: 'Multiple turtles TELL / ASK / EACH', code: 'TELL [0 1 2]\nASK [0] [SETPC 1]\nASK [1] [SETPC 4 RT 120]\nASK [2] [SETPC 2 RT 240]\nEACH [REPEAT 3 [FD 110 RT 120]]' },
  { name: '阶乘（递归 + OUTPUT）', en: 'Factorial (recursion + OUTPUT)', code: 'TO FACT :N\n  IF :N < 2 [OP 1]\n  OP :N * FACT :N - 1\nEND\nPR FACT 10' },
  { name: '字表处理演示', en: 'Words & lists demo', code: 'MAKE "s "HELLO\nPR FIRST :s\nPR BF :s\nPR COUNT :s\nSHOW LIST 1 2 3\nPR WORD "LOGO "语言\nSHOW SE [a b] [c d]\nPR ASCII "A  PR CHAR 66' },
  { name: '圆弧花瓣（词条 LHU / RY）', en: 'Arc petals (LHU / RY)', code: 'TO LHU :N :R\n  REPEAT :N [FD :R * PI / 180 LT 1]\nEND\nTO RY :N :R\n  REPEAT 2 [LHU :N :R LT 180 - :N]\nEND\nREPEAT 8 [RY 90 60 RT 45]' },
  { name: 'WHILE 循环画阶梯', en: 'Stairs with WHILE', code: 'MAKE "i 0\nWHILE [:i < 12] [FD 20 RT 90 FD 20 LT 90 MAKE "i :i + 1]' }
];