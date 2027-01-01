// Small strokes that every picture of the tower is made of. `o` is always the canvas that they go to.
import { poly, type Point } from "./kit";

export type Pen = CanvasRenderingContext2D;
export type Metal = readonly [light: string, middle: string, dark: string];

export const TAU = Math.PI * 2;
export const INK = "#1a1216";
export const BRONZE: Metal = ["#ffe9b8", "#c98a45", "#5b3315"];
export const STEEL: Metal = ["#f3f5f6", "#a9b2b9", "#4f5860"];
export const GOLD: Metal = ["#fff2bd", "#eab63a", "#8a5f0c"];
export const WOOD: Metal = ["#e8bd80", "#b9803f", "#69401a"];

type Paint = string | CanvasGradient | CanvasPattern;

export const rect = (o: Pen, x: number, y: number, w: number, h: number, c: Paint) => {
  o.fillStyle = c;
  o.fillRect(x, y, w, h);
};
export const box = (o: Pen, x: number, y: number, w: number, h: number, r: number, c: Paint) => {
  o.fillStyle = c;
  o.beginPath();
  o.roundRect(x, y, w, h, r);
  o.fill();
};
export const disc = (o: Pen, x: number, y: number, r: number, c: Paint) => {
  o.fillStyle = c;
  o.beginPath();
  o.arc(x, y, r, 0, 7);
  o.fill();
};
export const line = (o: Pen, points: readonly Point[], w: number, c: Paint, cap: CanvasLineCap = "butt") => {
  o.strokeStyle = c;
  o.lineWidth = w;
  o.lineCap = cap;
  o.lineJoin = "round";
  o.beginPath();
  points.forEach(([x, y], i) => (i ? o.lineTo(x, y) : o.moveTo(x, y)));
  o.stroke();
};

/** A gradient along a line, with stops as [place, colour]. */
export const grad = (
  o: Pen,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  ...stops: readonly (readonly [number, string])[]
) => {
  const g = o.createLinearGradient(x0, y0, x1, y1);
  for (const [at, c] of stops) g.addColorStop(at, c);
  return g;
};

const FADE = [
  [0, 1],
  [0.12, 0.8],
  [0.28, 0.5],
  [0.5, 0.22],
  [0.75, 0.06],
  [1, 0],
] as const;
/** Light round a point that dies away. `c` is "r,g,b", `k` its strength. */
export const halo = (o: Pen, x: number, y: number, r: number, c: string, k: number, sx = 1, sy = 1) => {
  if (k <= 0 || r <= 0) return;
  o.save();
  o.translate(x, y);
  o.scale(sx, sy);
  const g = o.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const [at, v] of FADE) g.addColorStop(at, `rgba(${c},${v * k})`);
  o.fillStyle = g;
  o.fillRect(-r, -r, 2 * r, 2 * r);
  o.restore();
};
/** What `paint` draws is added as light. */
export const lit = (o: Pen, paint: () => void) => {
  o.save();
  o.globalCompositeOperation = "lighter";
  paint();
  o.restore();
};

let family = "Archivo";
/** The page's typeface has another name in the built site than in the painter, so whoever draws says which. */
export const setFamily = (name: string) => (family = name);
export interface Writing {
  /** weight */ w?: number;
  /** width, as a CSS keyword */ st?: string;
  a?: CanvasTextAlign;
  /** space between letters */ s?: number;
  /** another typeface */ f?: string;
}
export const say = (
  o: Pen,
  text: string,
  x: number,
  y: number,
  size: number,
  c: Paint,
  { w = 700, st = "normal", a = "left", s = 0, f = family }: Writing = {},
) => {
  o.font = `${w} ${st} ${size}px ${f}`;
  o.textAlign = a;
  o.textBaseline = "alphabetic";
  o.letterSpacing = `${s}px`;
  o.fillStyle = c;
  o.fillText(text, x, y);
  o.letterSpacing = "0px";
};

/** A small enamel sign. */
export const plate = (o: Pen, text: string, x: number, y: number, w: number, size = 19) => {
  box(o, x, y + 2.5, w, size + 12, 3, "rgba(0,0,0,.42)");
  box(o, x, y, w, size + 12, 3, "#fbf3df");
  rect(o, x + 2, y + 1, w - 4, 1.4, "rgba(255,255,255,.8)");
  say(o, text, x + w / 2, y + size + 1.5, size, INK, { st: "extra-condensed", a: "center", w: 700 });
};

/** A round bar between two places. */
export const pipe = (o: Pen, x0: number, y0: number, x1: number, y1: number, w: number, [a, b, c]: Metal = STEEL) => {
  o.save();
  o.translate(x0, y0);
  o.rotate(Math.atan2(y1 - y0, x1 - x0));
  o.fillStyle = grad(o, 0, -w / 2, 0, w / 2, [0, b], [0.24, a], [0.55, b], [1, c]);
  o.fillRect(0, -w / 2, Math.hypot(x1 - x0, y1 - y0), w);
  o.restore();
};
/** The soft shadow of a box. (A canvas blur doesn't exist in every browser.) */
export const soft = (o: Pen, x: number, y: number, w: number, h: number, k = 0.45, d = 18) => {
  for (let i = 0; i < 7; i++) {
    const e = (i / 6) * d;
    box(o, x - e * 0.5 + d * 0.25, y - e * 0.3 + d * 0.5, w + e, h + e * 0.7, 6 + e * 0.5, `rgba(0,0,0,${k / 7})`);
  }
};
/** The same shadow under any shape: `paint` fills a path in the current colour. */
export const softly = (o: Pen, paint: (o: Pen) => void, k = 0.45, d = 18) => {
  for (let i = 0; i < 7; i++) {
    const e = (i / 6) * d;
    o.save();
    o.translate(d * 0.25, d * 0.5 + e * 0.2);
    o.fillStyle = `rgba(0,0,0,${k / 7})`;
    o.strokeStyle = `rgba(0,0,0,${k / 7})`;
    o.lineWidth = e;
    o.lineJoin = "round";
    paint(o);
    o.restore();
  }
};

export interface StarLook {
  turn?: number;
  light?: string;
  mid?: string;
  dark?: string;
  inner?: number;
  short?: number;
}
/** An eight-pointed star, cut like a stone: every ray has a light and a dark half. */
export function star(
  o: Pen,
  x: number,
  y: number,
  r: number,
  { turn = 0, light = "#fff6d2", mid = "#ffd23c", dark = "#d88a10", inner = 0.36, short = 0.62 }: StarLook = {},
) {
  const q = r * inner * 0.72;
  const at = (a: number, d: number): Point => [Math.cos(a) * d, Math.sin(a) * d];
  o.save();
  o.translate(x, y);
  o.rotate(turn);
  for (const odd of [1, 0])
    for (let i = odd; i < 8; i += 2) {
      const a = (i * TAU) / 8 - TAU / 4;
      const tip = at(a, odd ? r * short : r);
      o.fillStyle = odd ? mid : light;
      o.fill(poly([[0, 0], at(a - TAU / 16, q), tip]));
      o.fillStyle = odd ? dark : mid;
      o.fill(poly([[0, 0], at(a + TAU / 16, q), tip]));
    }
  o.restore();
}

const KEY: readonly Point[] = [
  [0, 4],
  [0, 0],
  [4, 0],
  [4, 3],
  [2, 3],
  [2, 2],
  [3, 2],
  [3, 1],
  [1, 1],
  [1, 4],
];
/** The Greek key as one line that never ends. `u` is its grid. */
export function key(x: number, y: number, cells: number, u: number): Point[] {
  const p: Point[] = [];
  for (let i = 0; i < cells; i++) for (const [a, b] of KEY) p.push([x + (i * 5 + a) * u, y + b * u]);
  p.push([x + cells * 5 * u, y + 4 * u]);
  return p;
}
