# LOGO //e

Bring Apple Logo back as a single full-screen phosphor session.

## Picture

### One screen

WHEN the page loads
THE SYSTEM SHALL fit the chassis, the glass, and the key legend in the viewport without a document scrollbar

WHEN the window is resized
THE SYSTEM SHALL scale the 320×240 tube inside the glass and SHALL NOT add a second view or a scrollable region

### Boot

WHEN the page loads and the URL does not ask to skip
THE SYSTEM SHALL show a 40-column boot screen, including the line `APPLE ][`, then enter the split workspace

WHEN the user presses a key or clicks during boot
THE SYSTEM SHALL enter the workspace immediately

### Phosphor Apple //e

WHEN the workspace is showing
THE SYSTEM SHALL draw turtle graphics above a 40-column bitmap text area on a green-phosphor field

WHEN a menu slot is selected or hovered
THE SYSTEM SHALL show that slot in inverse video (bright cell, dark glyph)

WHEN the chassis is painted
THE SYSTEM SHALL use a beige plastic shell, an inset glass, scanlines, a vignette, and a power lamp

## Language

### Commands

WHEN the user enters a Logo line at the `?` prompt
THE SYSTEM SHALL run FORWARD, BACK, RIGHT, LEFT, PENUP, PENDOWN, REPEAT, MAKE, TO/END, IF, and IFELSE, including the short names FD, BK, RT, LT, PU, PD, CS, and PR

WHEN the pen is down and the turtle moves
THE SYSTEM SHALL update the glass while the line is being drawn, not only after the program finishes

WHEN a name is unknown
THE SYSTEM SHALL report `I DON'T KNOW HOW TO` that name and leave the prompt usable

### Procedures and examples

WHEN the workspace opens
THE SYSTEM SHALL define SQUARE, STAR, SPIRAL, FLOWER, TREE, SNOW, HOUSE, and ROSE

WHEN the user chooses an example from the menu, a function key F1–F8, or Enter on an empty line
THE SYSTEM SHALL clear, center that drawing in the graphics window, and run it

WHEN the user types `PO` and a procedure name
THE SYSTEM SHALL print that procedure in the text area

### Speed and stop

WHEN a program is running
THE SYSTEM SHALL honor F9 and F10 to slow down and speed up, and Ctrl-G or Esc to stop

WHEN the user stops a program
THE SYSTEM SHALL print `STOPPED!` and accept another line

## Proof

WHEN `js/logo.js` or an example changes
THE SYSTEM SHALL still pass `node test/logo.test.js`, including closed shapes and example bounding boxes that fit the 168-pixel graphics window
