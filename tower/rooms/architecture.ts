// Floor 1: the workshop of Daedalus, who built the labyrinth and made wings. A pair of compasses draws the very tower
// that one rides in, and then the wings on the wall keep beating a little.
import { clamp, keep, mix, trail, type Point } from "../kit";
import { box, disc, grad, line, pipe, star, GOLD, STEEL, TAU, WOOD, type Pen } from "../pen";
import type { Room } from "./room";

/** The drawing board. */
export const BOARD = { x: 176, y: 432, w: 300, h: 318 };
const BLUE = "#2b45b4";

export function feather(o: Pen, x: number, y: number, turn: number, L: number, w: number, shade = 0) {
  o.save();
  o.translate(x, y);
  o.rotate(turn);
  const p = new Path2D(
    `M0 ${-w * 0.26} C${L * 0.22} ${-w * 0.6} ${L * 0.82} ${-w * 0.62} ${L} ${w * 0.04} C${L * 0.88} ${w * 0.5} ${L * 0.34} ${w * 0.52} 0 ${w * 0.26}Z`,
  );
  o.save();
  o.rotate(-turn);
  o.translate(3, 7);
  o.rotate(turn);
  o.fillStyle = "rgba(6,10,44,.26)";
  o.fill(p);
  o.restore();
  o.fillStyle = grad(o, 0, 0, L, 0, [0, "#b6935f"], [0.16, "#e6d0a6"], [0.55, "#fdf3dc"], [0.86, "#fffaf0"], [1, "#cdb283"]);
  o.fill(p);
  if (shade) {
    o.fillStyle = `rgba(60,40,50,${shade})`;
    o.fill(p);
  }
  o.save();
  o.clip(p);
  o.fillStyle = grad(o, 0, 0, 0, w * 0.5, [0, "rgba(110,76,48,0)"], [1, "rgba(110,76,48,.42)"]);
  o.fillRect(0, 0, L, w);
  o.strokeStyle = "rgba(120,84,52,.16)";
  o.lineWidth = 0.8;
  o.beginPath();
  for (let i = 8; i < L; i += 5)
    for (const d of [-1, 1]) {
      o.moveTo(i, 0);
      o.lineTo(i + 9, d * w * 0.5);
    }
  o.stroke();
  o.restore();
  o.strokeStyle = "rgba(98,64,36,.5)";
  o.lineWidth = 0.9;
  o.stroke(p);
  line(o, [[-2, 0], [L * 0.94, w * 0.02]], 1.7, "#8a5d31"); // prettier-ignore
  o.restore();
}

/** The bone of a wing, from the shoulder (0) to the tip (1). */
const bone = (s: number): Point => {
  const u = 1 - s;
  return [2 * u * s * 86 + s * s * 232, 2 * u * s * -116 + s * s * -84];
};
const ARM = Array.from({ length: 21 }, (_, i) => bone(i / 20));
/** A wing beats by turning its feathers a little. Each one is painted once; painting 80 of them anew for every picture would
 * be half of the work on this floor. */
function wing(o: Pen, flap: number) {
  const feathers = (row: string, j: number, s: number, [a, b]: Point, L: number, w: number, shade?: number) => {
    const rest = mix(a, b, s ** 1.25);
    o.save();
    o.translate(...bone(s));
    o.rotate(rest * (1 - flap * 0.05) + flap * 0.05);
    const box = { x: -12, y: -0.65 * w - 10, w: L + 24, h: 1.3 * w + 20 };
    keep(o, `${row} ${j}`, box, (c) => {
      c.rotate(-rest);
      feather(c, 0, 0, rest, L, w, shade);
    });
    o.restore();
  };
  for (let j = 15; j >= 0; j--) {
    const s = j / 15;
    const long = mix(98, 176, Math.sin(Math.min(1, s * 1.15) * TAU * 0.25)) * (j === 15 ? 0.9 : 1);
    feathers("long", j, s, [1.68, -0.02], long, 30, 0.1 * (1 - s));
  }
  for (let j = 12; j >= 0; j--) feathers("middle", j, j / 12.6, [1.62, 0.06], mix(56, 92, j / 12.6), 23);
  for (let j = 10; j >= 0; j--) feathers("short", j, j / 11, [1.56, 0.16], mix(28, 46, j / 11), 17);
  const along = (dx: number, dy: number, w: number, c: string) =>
    line(
      o,
      ARM.map(([x, y]) => [x + dx, y + dy] as const),
      w,
      c,
      "round",
    );
  along(2, 5, 11, "rgba(6,10,44,.4)");
  along(0, 0, 11, "#7b4b20");
  along(-0.6, -1.8, 5.5, "#d79d58");
  along(-0.8, -3.2, 1.6, "#ffe6b6");
  for (const s of [0, 0.3, 0.62, 0.97]) {
    const [x, y] = bone(s);
    disc(o, x, y, 8.5, "#4b2a12");
    disc(o, x, y, 7, "#d8a14f");
    disc(o, x - 2, y - 2.4, 2.6, "#fff0c4");
  }
}

const PLAN = { x: BOARD.x + BOARD.w / 2 + 6, y: BOARD.y + 50, floor: 27.5 };
/** The drawing on the board at progress `k`: this tower, its shaft, its eight floors and some of its rings. */
function plan(o: Pen, k: number) {
  const { x: cx, y: y0, floor: f } = PLAN;
  const pen = (points: readonly Point[], from: number, to: number, w = 1.8) => {
    const q = clamp((k - from) / (to - from));
    if (q <= 0) return;
    const way = trail(points);
    line(o, way.upto(way.L * q), w, BLUE, "round");
  };
  for (let i = 0; i < 8; i++) {
    const y = y0 + i * f;
    const a = i * 0.085;
    const l = cx - 52;
    const r = cx + 52;
    pen([[l, y], [r, y], [r, y + f], [l, y + f], [l, y]], a, a + 0.16, 1.9); // prettier-ignore
    for (const d of [-8.5, 8.5]) pen([[cx + d, y], [cx + d, y + f]], a + 0.05, a + 0.14, 1.5); // prettier-ignore
    const q = clamp((k - a - 0.1) / 0.12);
    if (q <= 0) continue;
    // the room of this floor is hatched
    o.save();
    o.globalAlpha = q;
    const L = i % 2 ? l : cx + 8.5;
    o.beginPath();
    o.rect(L, y, 43.5, f);
    o.clip();
    for (let x = L - f; x < L + 50; x += 6) line(o, [[x, y + f], [x + f, y]], 0.8, "rgba(43,69,180,.55)"); // prettier-ignore
    o.restore();
  }
  for (const [i, rx] of [[1, 92], [3, 112], [5, 120], [7, 98]]) { // prettier-ignore
    const q = clamp((k - 0.16 - i * 0.085) / 0.2);
    if (q <= 0) continue;
    o.strokeStyle = BLUE;
    o.lineWidth = 1.3;
    o.beginPath();
    o.ellipse(cx, y0 + i * f, rx, 13, 0, TAU / 2, TAU / 2 + TAU * q);
    o.stroke();
  }
  const low = y0 + 8 * f;
  pen([[cx - 70, y0], [cx - 76, y0], [cx - 76, low], [cx - 70, low]], 0.7, 0.9, 1); // prettier-ignore
  pen([[cx - 30, low], [cx, low + 30], [cx + 30, low]], 0.72, 0.88, 1.9); // prettier-ignore
  const q = clamp((k - 0.8) / 0.2);
  if (q <= 0) return;
  o.save();
  o.globalAlpha = q;
  star(o, cx, y0 - 17, 12 * q, { light: BLUE, mid: BLUE, dark: "#16267a" });
  o.restore();
}
/** The compasses stand with one foot in the floor that is being drawn and walk round it. */
function compasses(o: Pen, k: number, t: number) {
  const { x, y: y0, floor } = PLAN;
  const y = y0 + (Math.min(7, Math.floor(k * 8)) + 0.5) * floor;
  const a = t * 7.5;
  const px = x + Math.cos(a) * 78;
  const py = y + Math.sin(a) * 15;
  const hx = (x + px) / 2 + 6;
  const hy = (y + py) / 2 - 148;
  o.save();
  o.globalAlpha = 0.25;
  line(o, [[x + 20, y + 8], [hx + 34, hy + 40], [px + 20, py + 8]], 8, "#1a1030"); // prettier-ignore
  o.restore();
  for (const [ex, ey] of [[px, py], [x, y]]) { // prettier-ignore
    const mx = mix(hx, ex, 0.78);
    const my = mix(hy, ey, 0.78);
    pipe(o, hx, hy, mx, my, 9, GOLD);
    pipe(o, mx, my, ex, ey, 3.4, STEEL);
  }
  disc(o, hx, hy, 12, "#4b2a12");
  disc(o, hx, hy, 10, "#eab63a");
  disc(o, hx - 3, hy - 3, 3.5, "#fff6d2");
  pipe(o, hx, hy - 9, hx, hy - 31, 8, GOLD);
}

export const architecture: Room = {
  settles: 1.3,
  move(o, t, u) {
    const k = clamp((t + 0.25) / 1.45);
    const flap = Math.sin(u * 1.5);
    const y = 262 + flap * 2.4;
    for (const d of [-1, 1]) {
      o.save();
      o.translate(318 + d * 32, y);
      o.scale(d * 0.84, 0.84);
      o.rotate(-0.03 * flap);
      wing(o, flap);
      o.restore();
    }
    // the yoke that holds both wings, and its two loops
    for (const [w, c] of [[8, "#3a1a0c"], [5, "#a0602c"]] as const) // prettier-ignore
      for (const d of [-1, 1]) {
        o.strokeStyle = c;
        o.lineWidth = w;
        o.beginPath();
        o.ellipse(318 + d * 15, y + 24, 12, 27, d * 0.12, 0, 7);
        o.stroke();
      }
    pipe(o, 282, y, 354, y, 15, WOOD);
    box(o, 305, y - 11, 26, 22, 4, "#4b2a12");
    box(o, 307, y - 9, 22, 18, 3, "#d8a14f");
    star(o, 318, y, 8, { light: "#fff6d2", mid: "#8d5727", dark: "#5b3315" });
    for (const d of [-1, 1]) {
      disc(o, 318 + d * 33, y, 8.5, "#4b2a12");
      disc(o, 318 + d * 33, y, 7, "#d8a14f");
      disc(o, 316 + d * 33, y - 2.4, 2.6, "#fff0c4");
    }
    if (k < 1) {
      plan(o, k);
      compasses(o, k, t);
    } else
      keep(o, "drawing", { x: BOARD.x, y: BOARD.y, w: BOARD.w, h: BOARD.h + 20 }, (c) => {
        plan(c, 1);
        compasses(c, 0.99, 1.27);
      });
    // a plumb line
    o.save();
    o.translate(566, 0);
    o.rotate(Math.sin(u * 1.25) * 0.035);
    line(o, [[0, 0], [0, 604]], 1.8, "#e6d6b6"); // prettier-ignore
    o.fillStyle = grad(o, -16, 0, 16, 0, [0, "#5b3315"], [0.3, "#ffe3a8"], [0.55, "#c98a45"], [1, "#3f2210"]);
    o.beginPath();
    o.moveTo(-15, 612);
    o.lineTo(15, 612);
    o.quadraticCurveTo(15, 648, 0, 690);
    o.quadraticCurveTo(-15, 648, -15, 612);
    o.fill();
    box(o, -7, 600, 14, 13, 3, "#8d5727");
    o.restore();
  },
};
