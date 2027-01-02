// The old Cretan labyrinth with eight walls, seen from above: one way from the door to the middle, without any junction.
import { mix, type Point } from "./kit";
import { TAU } from "./pen";

interface Size {
  /** how wide the way is */
  path: number;
  /** the radius of the round place in the middle */
  hall: number;
  /** how far the way goes into it, 1 would be its very middle */
  into?: number;
  door?: "top" | "bottom";
}
interface Arc {
  from: Point;
  to: Point;
  radius: number;
  large: boolean;
  clockwise: boolean;
}
export interface Labyrinth {
  /** from the door to the middle, seen from the middle */
  way: readonly Point[];
  /** the radius of the whole */
  rim: number;
  /** The same way in circular arcs, for still artwork at any size. */
  arcs: readonly Arc[];
}
export function labyrinth({ path, hall, into = 0.45, door = "top" }: Size): Labyrinth {
  /** the middle of ring `k`, counted from outside */
  const radius = (k: number) => hall + (8 - k) * path;
  const way: Point[] = [];
  const arcs: Arc[] = [];
  const up = door === "top" ? -1 : 1;
  const put = (x: number, y: number) => {
    const last = way[way.length - 1];
    if (!last || Math.hypot(up * x - last[0], up * y - last[1]) > 0.8) way.push([up * x, up * y]);
  };
  const polar = (r: number, a: number): Point => [r * Math.sin(a), r * Math.cos(a)];
  const open = (r: number) => Math.asin((2 * path) / r);
  const side = { A: -open(radius(1.5)), B: -open(radius(5.5)), C: open(radius(2.5)), D: open(radius(6.5)) };
  const around = (k: number, from: number, to: number) => {
    const end = from < to ? to - TAU : to + TAU;
    const start = way.at(-1)!;
    for (let i = 0; i <= 420; i++) put(...polar(radius(k), mix(from, end, i / 420)));
    arcs.push({ from: start, to: way.at(-1)!, radius: radius(k), large: true, clockwise: end < from });
  };
  const turn = (at: keyof typeof side, a: number, b: number, begin = 0) => {
    const th = side[at];
    const rho = Math.abs(radius(a) - radius(b)) / 2;
    const [cx, cy] = polar((radius(a) + radius(b)) / 2, th);
    const out = [Math.sin(th), Math.cos(th)];
    const d = th > 0 ? 1 : -1;
    const along = [-Math.cos(th) * d, Math.sin(th) * d];
    const sign = radius(a) > radius(b) ? 1 : -1;
    const first = Math.round(begin * 60);
    let start = way.at(-1)!;
    for (let i = first; i <= 60; i++) {
      const q = (i / 60) * Math.PI;
      const [c, s] = [Math.cos(q) * rho * sign, Math.sin(q) * rho];
      put(cx + out[0] * c + along[0] * s, cy + out[1] * c + along[1] * s);
      if (i === first) start = way.at(-1)!;
    }
    arcs.push({ from: start, to: way.at(-1)!, radius: rho, large: false, clockwise: d * sign > 0 });
  };
  const [cx, cy] = polar(radius(1.5), side.A);
  const [sin, cos] = [Math.sin(side.A), Math.cos(side.A)];
  for (let s = (26 / 22) * path; s >= 0; s -= path / 11) put(cx + cos * 1.5 * path + sin * s, cy - sin * 1.5 * path + cos * s);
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
  for (let i = 1; i <= 30; i++) put(...polar(hall * (1 - (into * i) / 30), side.D + (((into / 0.45) * 0.5) * i) / 30)); // prettier-ignore
  return { way, arcs, rim: radius(0.5) };
}
