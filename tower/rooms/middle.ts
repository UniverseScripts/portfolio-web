// Floor 8: the middle of the labyrinth. A golden thread walks the whole way in, and there stands the one who lives in the
// middle: Asterios, "the starry one". The way is the old Cretan one with eight walls: it has no junctions.
import { clamp, ease, grow, mix, part, trail, type Point } from "../kit";
import { disc, halo, line, lit, star, TAU, type Pen } from "../pen";
import { MIDDLE } from "../places";
import type { Room } from "./room";

/** How wide the way is, and how big the round place in the middle. */
export const PATH = 22;
export const HALL = 147;
/** The middle of ring `k`, counted from outside. */
const radius = (k: number) => HALL + (8 - k) * PATH;
/** The bronze rim. */
export const RIM = radius(0.5);

/** The way from the door to the middle, seen from the middle. */
export const WAY: readonly Point[] = (() => {
  const way: Point[] = [];
  const put = (x: number, y: number) => {
    const last = way[way.length - 1];
    if (!last || Math.hypot(-x - last[0], -y - last[1]) > 0.8) way.push([-x, -y]);
  };
  const polar = (r: number, a: number): Point => [r * Math.sin(a), r * Math.cos(a)];
  const open = (r: number) => Math.asin((2 * PATH) / r);
  const side = { A: -open(radius(1.5)), B: -open(radius(5.5)), C: open(radius(2.5)), D: open(radius(6.5)) };
  const around = (k: number, from: number, to: number) => {
    const end = from < to ? to - TAU : to + TAU;
    for (let i = 0; i <= 420; i++) put(...polar(radius(k), mix(from, end, i / 420)));
  };
  const turn = (at: keyof typeof side, a: number, b: number, begin = 0) => {
    const th = side[at];
    const rho = Math.abs(radius(a) - radius(b)) / 2;
    const [cx, cy] = polar((radius(a) + radius(b)) / 2, th);
    const out = [Math.sin(th), Math.cos(th)];
    const d = th > 0 ? 1 : -1;
    const along = [-Math.cos(th) * d, Math.sin(th) * d];
    const sign = radius(a) > radius(b) ? 1 : -1;
    for (let i = Math.round(begin * 60); i <= 60; i++) {
      const q = (i / 60) * Math.PI;
      const [c, s] = [Math.cos(q) * rho * sign, Math.sin(q) * rho];
      put(cx + out[0] * c + along[0] * s, cy + out[1] * c + along[1] * s);
    }
  };
  const [cx, cy] = polar(radius(1.5), side.A);
  const [sin, cos] = [Math.sin(side.A), Math.cos(side.A)];
  for (let s = 26; s >= 0; s -= 2) put(cx + cos * 1.5 * PATH + sin * s, cy - sin * 1.5 * PATH + cos * s);
  turn("A", 0, 3, 0.5);
  around(3, side.A, side.C);
  turn("C", 3, 2);
  around(2, side.C, side.A);
  turn("A", 2, 1);
  around(1, side.A, side.C);
  turn("C", 1, 4);
  around(4, side.C, side.B);
  turn("B", 4, 7);
  around(7, side.B, side.D);
  turn("D", 7, 6);
  around(6, side.D, side.B);
  turn("B", 6, 5);
  around(5, side.B, side.D);
  turn("D", 5, 8);
  for (let i = 1; i <= 30; i++) put(...polar(HALL * (1 - (0.45 * i) / 30), side.D + (0.5 * i) / 30));
  return way;
})();
const THREAD = trail(WAY);
const AROUND = { x: -MIDDLE.r, y: -MIDDLE.r, w: 2 * MIDDLE.r, h: 2 * MIDDLE.r };
/** When the thread is in the middle. */
const ARRIVES = 2;
const ASLEEP = { light: "#b98a5e", mid: "#8d5f3c", dark: "#5b3315", turn: 0.5 };

export const middle: Room = {
  settles: ARRIVES + 0.5,
  move(o: Pen, t, u) {
    const s = THREAD.L * ease.inOut(clamp(t / ARRIVES));
    const on = part(t, ARRIVES - 0.1, 0.5, "out");
    o.save();
    o.translate(MIDDLE.r, MIDDLE.r);
    const piece = (from: number, to: number) => THREAD.piece(Math.max(0, from - 1), to);
    lit(o, () => {
      o.globalAlpha = 0.16;
      grow(o, "shine of the way", AROUND, s, (c, from, to) => line(c, piece(from, to), 11, "#ffaa28"));
    });
    grow(o, "way", AROUND, s, (c, from, to) => {
      const points = piece(from, to);
      line(c, points, 5.4, "#7a4a04");
      line(c, points, 4, "#ffc93a");
      line(c, points.map(([x, y]) => [x - 0.6, y - 0.9] as const), 1.3, "#fff6cf"); // prettier-ignore
    });
    // the end of the thread, and later a light that now and then walks in the same way
    const walks = on < 1 ? s / THREAD.L : ((u - 6) % 12) / 5;
    if (walks > 0 && walks < 1) {
      const [x, y] = THREAD.at(THREAD.L * walks);
      lit(o, () => halo(o, x, y, 46, "255,226,140", 1));
      disc(o, x, y, on < 1 ? 5.5 : 3.6, "#fffbe6");
    }
    lit(o, () => {
      halo(o, 0, 0, MIDDLE.r - 6, "255,170,80", 0.5 * on);
      halo(o, 0, 0, 190, "255,226,150", 0.7 * on);
    });
    star(o, 0, 0, mix(70, 134, on) * (1 + 0.012 * Math.sin(u * 2.4)), on > 0.02 ? { turn: (1 - on) * 0.5 } : ASLEEP);
    o.restore();
  },
};
