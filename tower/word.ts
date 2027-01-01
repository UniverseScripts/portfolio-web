// Eight letters, eight planets, eight floors. The colours are body, dark side, bright side.
export const WORD = [
  { latin: "A", greek: "Α", name: "Architecture", c: "#2f4fd0", d: "#182a86", l: "#7f9bff" },
  { latin: "S", greek: "Σ", name: "Services", c: "#d9607c", d: "#8a2946", l: "#ffb0bd" },
  { latin: "T", greek: "Τ", name: "Traffic", c: "#4b5868", d: "#232b36", l: "#93a4b5" },
  { latin: "E", greek: "Ε", name: "Evidence", c: "#e0a024", d: "#945a0a", l: "#ffe08a" },
  { latin: "R", greek: "Ρ", name: "Retrieval", c: "#6a8f3b", d: "#39541b", l: "#b4d47a" },
  { latin: "I", greek: "Ι", name: "Inference", c: "#2784a0", d: "#0f4a60", l: "#86d3e2" },
  { latin: "O", greek: "Ο", name: "Operations", c: "#d3502c", d: "#84260f", l: "#ffa37c" },
  { latin: "S", greek: "Σ", name: "Say hello", c: "#eadcb8", d: "#a58a58", l: "#fffaf0" },
] as const;

/** The sheet with the planets: one column for each letter, and rows for the bare balls and the two alphabets. */
export const SHEET = { cell: 224, ball: 96, rows: { ball: 0, greek: 1, latin: 2 } } as const;
