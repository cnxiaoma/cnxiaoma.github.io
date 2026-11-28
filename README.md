# PC Logo 网页版 🐢

纯前端实现的 PC Logo（Logo 小海龟）编程语言环境：输入指令控制海龟在画布上作画。
**零依赖、零构建** —— 直接用浏览器打开 `index.html` 即可运行（Chrome / Edge / Firefox / Safari）。

实现范围：百度百科「pc logo」词条（https://baike.baidu.com/item/pc%20logo/1683433）
「基本语句」与「PC LOGO 4.0 常用命令一览表」中的**全部指令**（含简写），另加少量明确标注的扩展。
逐条清单与语义约定见《任务计划说明书.md》，运行时点「❓ 帮助」可查看分组指令表。

## 界面

- **画布**：800×600，原点居中，Y 向上，0° 朝上、顺时针为正；三层画布（背景/绘图/海龟）。
- **程序编辑区**：写 `TO … END` 过程与语句，`Ctrl+Enter` 或「▶ 运行」执行，`Tab` 缩进。
- **命令/输出区**：单行指令回车执行，`↑/↓` 翻历史；`PRINT/TYPE/SHOW` 输出于此。
- **工具栏**：运行 / 停止 / 速度（瞬间·快·中·慢）/ 示例 / 清屏 / 初始化 / 导出图片 / 帮助。
- **屏幕模式**：`SS` 图文混合、`FS` 全图形、`TS`/`ND` 全文字。

## 快速上手

```logo
REPEAT 4 [FD 100 RT 90]          ; 正方形

TO DBX :N :B                     ; 词条多边形例程
  REPEAT :N [FD :B RT 360 / :N]
END
DBX 6 70

TO FACT :N                       ; 递归 + 返回值
  IF :N < 2 [OP 1]
  OP :N * FACT :N - 1
END
PR FACT 10                       ; → 3628800

TELL [0 1 2]                     ; 多海龟
ASK [1] [RT 120] ASK [2] [RT 240]
EACH [REPEAT 3 [FD 110 RT 120]]
```

语法要点：`:变量` 取值；`"字` 引用字；`[ … ]` 表（可作命令组/数据）；`( … )` 变参调用或分组
（如 `(PR [A S] [1 2])`、`(STAMPRECT 50 100 "TRUE)`）；中缀运算符 `+ - * / ^ < > = <= >= <> AND OR`；
`;` 注释；`~` 续行。顶层语句产生的未用值会自动打印（如 `XCOR`）。

## 指令覆盖（分组速查）

| 组 | 指令 |
|---|---|
| 海龟绘图 | DRAW CLEAN CS HOME FD BK RT LT PU PD PE ST HT SETPC SETBG SETW SETX SETY SETXY SETH XCOR YCOR GETXY HEADING FILL DOT STAMPOVAL STAMPRECT TT PP |
| 屏幕状态 | SS FS TS ND CT WRAP WINDOW(WI) FENCE(FE) SETPATTERN BGPATTERN BG DOTCOLOR SF TF |
| 控制流 | REPEAT(RP) WHILE IF…THEN…ELSE TEST IFT IFF FOR STOP TOPLEVEL OP PAUSE CO RUN GO WAIT BYE (DOS) EXIT FM |
| 过程工作区 | TO…END DEFINE EDIT POTS PO POPS PO ALL ER ER ALL |
| 变量数值 | MAKE TRUE FALSE PI PRECISION SUM PRODUCT QUOTIENT REMAINDER INT ROUND SQRT ABS RANDOM EXP LOG SIN COS LSH AND OR |
| 字表处理 | FIRST LAST BF BL EMPTY? COUNT ITEM WORD SE FPUT LPUT LIST ASCII CHAR NUMBER? WORD? LIST? KEY? READ RC RL RQ |
| 输出打印 | PR TYPE SHOW SETCURSOR PS SETPRINTER PF |
| 文件管理 | SAVE LOAD SAVEPIC LOADPIC DIR DISK SETDISK DELETE RENAME |
| 多海龟 | TELL ASK EACH |
| 扩展 | IFELSE PX LABEL DIFFERENCE NOT EQUALP NOTEQUALP LESSP GREATERP THING LOCAL ARCTAN POS TOWARDS |

词条语义要点：`WAIT 1` = 0.01 秒；`RANDOM n` 取 1..n；`LSH 160 3` = 20（a÷2^b）；SIN/COS 角度制；
颜色 0–15 经典色（SETPC 9 淡蓝、SETBG 15 白）；`STAMPRECT/STAMPOVAL` 以海龟为中心，第三参 `"TRUE` 填充。

## 网页适配说明

- **文件**：SAVE/LOAD/DIR/DELETE/RENAME 等使用虚拟磁盘（localStorage，盘符默认 C）；
  SAVE 同时下载 `.lgo`，LOAD 虚拟盘无此文件时弹本地选择；SAVEPIC 存 PNG（词条为 PCX，网页统一 PNG）并下载。
- **输入**：READ/RC/RL/RQ 弹输入框；KEY? 查询输入缓冲。
- **暂停/退出**：PAUSE 显示「继续」横幅（CO 或按钮恢复）；BYE 显示结束遮罩可重开。
- **打印/DOS**：PS 调浏览器打印（打印样式只输出画布）；SETPRINTER/(DOS)/EXIT 为信息提示。
- **词条存疑项**：`RESULT:` 为概念说明不实现；`FM` 词条未给用法，实现为保留提示指令。

## 开发与测试

```bash
node test-core.js        # 71 项核心单元测试（语言核心与渲染分离，mock 后端）
```

文件结构：`logo-core.js` 语言核心（词法/语法/异步求值/海龟状态机/内置指令表）；
`logo-app.js` Canvas 后端 + UI + 虚拟文件；`examples.js` 内置示例；`style.css` 样式。