/* Eight classroom drawings. Definitions load at boot.
   Each run is relative motion so the screen can center it. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ExamplesKit = api;
})(typeof globalThis !== "undefined" ? globalThis : null, function () {
  const EXAMPLES = [
    {
      name: "SQUARE",
      slot: "1 SQUARE",
      define: `
TO SQUARE :SIZE
  REPEAT 4 [ FD :SIZE RT 90 ]
END`,
      run: "SQUARE 100",
    },
    {
      name: "STAR",
      slot: "2 STAR",
      define: `
TO STAR :SIZE
  REPEAT 5 [ FD :SIZE RT 144 ]
END`,
      run: "STAR 96",
    },
    {
      name: "SPIRAL",
      slot: "3 SPIRAL",
      define: `
TO SPIRAL :N
  REPEAT :N [ FD REPCOUNT RT 91 ]
END`,
      run: "SPIRAL 72",
    },
    {
      name: "FLOWER",
      slot: "4 FLOWER",
      define: `
TO PETAL :R
  REPEAT 70 [ FD :R * 0.0175 RT 2 ]
  RT 40
  REPEAT 70 [ FD :R * 0.0175 RT 2 ]
  RT 40
END
TO FLOWER :R
  REPEAT 8 [ PETAL :R RT 45 ]
END`,
      run: "FLOWER 48",
    },
    {
      name: "TREE",
      slot: "5 TREE",
      define: `
TO TREE :S
  IF :S < 5 [ STOP ]
  FD :S
  LT 24
  TREE :S * 0.7
  RT 48
  TREE :S * 0.7
  LT 24
  BK :S
END`,
      run: "TREE 42",
    },
    {
      name: "SNOW",
      slot: "6 SNOW",
      define: `
TO KOCH :S :L
  IF :L = 0 [ FD :S STOP ]
  KOCH :S / 3 :L - 1
  LT 60
  KOCH :S / 3 :L - 1
  RT 120
  KOCH :S / 3 :L - 1
  LT 60
  KOCH :S / 3 :L - 1
END
TO SNOW :S
  SETH 90
  REPEAT 3 [ KOCH :S 3 RT 120 ]
END`,
      run: "SNOW 104",
    },
    {
      name: "HOUSE",
      slot: "7 HOUSE",
      define: `
TO BOX :W :H
  REPEAT 2 [ FD :H RT 90 FD :W RT 90 ]
END
TO HOUSE
  BOX 56 40
  PU RT 90 FD 20 LT 90 PD
  FD 22 RT 90 FD 16 RT 90 FD 22
  PU RT 90 FD 36 RT 90 FD 40 PD
  RT 45 FD 40 RT 90 FD 40
END`,
      run: "HOUSE",
    },
    {
      name: "ROSE",
      slot: "8 ROSE",
      define: `
TO ROSE :S
  REPEAT 18 [ REPEAT 4 [ FD :S RT 90 ] RT 20 ]
END`,
      run: "ROSE 42",
    },
  ];

  function librarySource() {
    return EXAMPLES.map((e) => e.define.trim()).join("\n");
  }

  return { EXAMPLES, librarySource };
});
