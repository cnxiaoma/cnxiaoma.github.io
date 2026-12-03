/* Original 8x8 chunky glyphs for the 40-column CRT.
   Bit 7 is the leftmost pixel. The low bit stays clear so cells have a gap. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FontKit = api;
})(typeof globalThis !== "undefined" ? globalThis : null, function () {
  const HEX = {
    " ": "0000000000000000",
    "A": "7CC6C6FEC6C6C600",
    "B": "FCC6C6FCC6C6FC00",
    "C": "7CC6C0C0C0C67C00",
    "D": "F8C6C6C6C6C6F800",
    "E": "FEC0C0FCC0C0FE00",
    "F": "FEC0C0FCC0C0C000",
    "G": "7CC6C0CEC6C67C00",
    "H": "C6C6C6FEC6C6C600",
    "I": "7C10101010107C00",
    "J": "06060606C6C67C00",
    "K": "C6CCD8F0D8CCC600",
    "L": "C0C0C0C0C0C0FE00",
    "M": "C6EEFED6C6C6C600",
    "N": "C6E6F6DECEC6C600",
    "O": "7CC6C6C6C6C67C00",
    "P": "FCC6C6FCC0C0C000",
    "Q": "7CC6C6C6D6CE7A06",
    "R": "FCC6C6FCD8CCC600",
    "S": "7CC6C07C06C67C00",
    "T": "FE10101010101000",
    "U": "C6C6C6C6C6C67C00",
    "V": "C6C6C6C644281000",
    "W": "C6C6C6D6FEEEC600",
    "X": "C66C3810386CC600",
    "Y": "C66C381010101000",
    "Z": "FE060C183060FE00",
    "0": "7CCED6E6C6C67C00",
    "1": "1030101010103800",
    "2": "7CC6060C1830FE00",
    "3": "7CC6063C06C67C00",
    "4": "0C1C2C4CFE0C0C00",
    "5": "FEC0FC0606C67C00",
    "6": "7CC0C0FCC6C67C00",
    "7": "FE060C1830303000",
    "8": "7CC6C67CC6C67C00",
    "9": "7CC6C67E06067C00",
    ".": "0000000000003030",
    ",": "0000000000303060",
    "?": "7CC6060C10001000",
    "!": "1010101010001000",
    "-": "000000FE00000000",
    "+": "101010FE10101000",
    "*": "00C66C386CC60000",
    "/": "060C183060C00000",
    ":": "0030300000303000",
    ";": "0030300030306000",
    "<": "0C18306030180C00",
    ">": "6030180C18306000",
    "=": "0000FE00FE000000",
    '"': "6C6C240000000000",
    "'": "1010200000000000",
    "(": "0C18303030180C00",
    ")": "6030181818306000",
    "[": "3C30303030303C00",
    "]": "7818181818187800",
    "_": "000000000000FE00",
    "#": "6CFE6C6CFE6C0000",
    "%": "C60C183060C60000",
  };

  const FONT = {};
  Object.keys(HEX).forEach((ch) => {
    const hex = HEX[ch];
    const rows = [];
    for (let i = 0; i < 8; i++) rows.push(parseInt(hex.substr(i * 2, 2), 16));
    FONT[ch] = rows;
  });

  const INK = [190, 255, 176, 255];
  const INV_BG = [198, 255, 186, 255];
  const INV_INK = [6, 22, 8, 255];

  function glyph(ch) {
    const u = String(ch || " ").toUpperCase();
    return FONT[u] || FONT["?"];
  }

  function plot(buf, W, x, y, rgb, H) {
    if (x < 0 || y < 0 || x >= W || (H && y >= H)) return;
    const i = (y * W + x) * 4;
    if (i < 0 || i + 3 >= buf.length) return;
    buf[i] = rgb[0];
    buf[i + 1] = rgb[1];
    buf[i + 2] = rgb[2];
    buf[i + 3] = 255;
  }

  function blitChar(buf, W, x, y, ch, inv, H) {
    const g = glyph(ch);
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const on = (g[row] >> (7 - col)) & 1;
        if (inv) plot(buf, W, x + col, y + row, on ? INV_INK : INV_BG, H);
        else if (on) plot(buf, W, x + col, y + row, INK, H);
      }
    }
  }

  function blitString(buf, W, x, y, text, scale, H) {
    const s = String(text).toUpperCase();
    const sc = scale || 1;
    for (let i = 0; i < s.length; i++) {
      const g = glyph(s[i]);
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          if (!((g[row] >> (7 - col)) & 1)) continue;
          for (let sy = 0; sy < sc; sy++) {
            for (let sx = 0; sx < sc; sx++) {
              plot(buf, W, x + i * 8 * sc + col * sc + sx, y + row * sc + sy, INK, H);
            }
          }
        }
      }
    }
  }

  return { FONT, INK, INV_BG, INV_INK, blitChar, blitString, glyph };
});
