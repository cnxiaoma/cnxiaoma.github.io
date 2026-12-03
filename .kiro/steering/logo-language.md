---
inclusion: fileMatch
fileMatchPattern: ["js/logo.js", "js/examples.js", "test/**/*.js"]
---

# Logo machine

Words are uppercased. `;` comments run to end of line. Newlines do not end a command.

Statement arguments are full infix expressions, so `FD :S * 0.7` works. Arguments of a reporter nested inside an expression (`SIN`, `SUM`, a user procedure that `OP`s) are primaries, so the caller writes parentheses when a product is the argument.

`STOP` inside a procedure ends that procedure. `STOP` at top level ends the run. `OP` / `OUTPUT` is only legal inside a procedure. A procedure that outputs into a statement slot errors with `YOU DON'T SAY WHAT TO DO WITH`.

Errors stay in the Apple Logo voice, uppercase, no period: `I DON'T KNOW HOW TO ZORCH`, `FD NEEDS MORE INPUTS`, `FD DOESN'T LIKE TRUE AS INPUT`.

`FD` and `BK` yield once per pixel when the pen is down, and teleport in one step when it is up. Do not batch a whole line into a single yield or the turtle will pop into place.

`CS` clears and homes without drawing a line home. `HOME` draws if the pen is down. `REPEAT` counts from 1 in `REPCOUNT`. `RANDOM n` returns an integer in `0 .. n-1`.

User procedures are registered by a top-level scan of `TO` before the body is parsed, so recursion and later mutual calls see the right arity. Do not let a program override a primitive.

Example drawings must stay within x ±155 and y ±78 after centering (graphics are 320×168). Assert that in `test/logo.test.js`. If a new picture is larger, shrink the Logo sizes. Do not grow the virtual screen to fit one picture.
