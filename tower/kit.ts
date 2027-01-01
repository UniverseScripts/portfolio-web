// Numbers, time and cameras for pictures that are drawn by code. Whatever moves gets its progress as a number, so
// that a still picture, a scroll position and a test all come from the same drawing.
import type { Pen } from "./pen";

export type Point = readonly [x: number, y: number];

// ---------------------------------------------------------------- numbers and time

export const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const ease = {
  linear: (k: number) => k,
  in: (k: number) => k ** 3, // leaving
  out: (k: number) => 1 - (1 - k) ** 3, // arriving
  brake: (k: number) => 1 - (1 - k) ** 5, // something heavy that comes to a stop
  inOut: (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2), // from one place to another
  glide: (k: number) => k * k * (3 - 2 * k), // cameras, and whatever the visitor's finger drives
};
export type Ease = keyof typeof ease;

/** How far a part is that starts at `start` and takes `length`: 0 before, 1 after. */
export const part = (t: number, start: number, length: number, how: Ease = "linear") =>
  ease[how](clamp((t - start) / length));

export type Key = readonly [time: number, value: number, how?: Ease];
/** The value at time `t` of a track of keys. The third entry of a key is the ease of the way to it. */
export function track(t: number, keys: readonly Key[]) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [end, to, how = "glide"] = keys[i];
    const [start, from] = keys[i - 1];
    if (t < end) return mix(from, to, ease[how]((t - start) / (end - start)));
  }
  return keys[keys.length - 1][1];
}

/** Random numbers that are the same every time. */
export function random(seed: number) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// ---------------------------------------------------------------- cameras

/** `x`, `y`: the place in the world that sits in the upper left corner of the window. `z`: pixels per unit. */
export interface Camera {
  x: number;
  y: number;
  z: number;
}
/** From one camera to another the way a real zoom moves: by equal factors, around one fixed point. */
export function fly(a: Camera, b: Camera, k: number): Camera {
  const far = Math.abs(Math.log(b.z / a.z)) > 1e-3;
  const z = a.z * (b.z / a.z) ** k;
  const m = far ? (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z) : k;
  return { x: mix(a.x, b.x, m), y: mix(a.y, b.y, m), z };
}

// ---------------------------------------------------------------- shapes

export const poly = (points: readonly Point[]) => {
  const p = new Path2D();
  points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};

/** A way that one can walk along: give it points, ask for a place. `L` is its length. */
export function trail(points: readonly Point[]) {
  const d = [0];
  for (let i = 1; i < points.length; i++)
    d.push(d[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const L = d[d.length - 1];
  const at = (way: number): [x: number, y: number, turn: number] => {
    const s = clamp(way, 0, L);
    let a = 0;
    let b = d.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (d[m] <= s) a = m;
      else b = m;
    }
    const k = (s - d[a]) / (d[b] - d[a] || 1);
    const [p, q] = [points[a], points[b]];
    return [mix(p[0], q[0], k), mix(p[1], q[1], k), Math.atan2(q[1] - p[1], q[0] - p[0])];
  };
  const upto = (s: number): Point[] => {
    const out: Point[] = [];
    for (let i = 0; i < points.length && d[i] < s; i++) out.push(points[i]);
    const [x, y] = at(s);
    out.push([x, y]);
    return out;
  };
  /** The part of the way between two places on it. */
  const piece = (from: number, to: number): Point[] => {
    const [a, b] = [at(from), at(to)];
    return [[a[0], a[1]], ...points.filter((_, i) => d[i] > from && d[i] < to), [b[0], b[1]]];
  };
  return { L, at, upto, piece };
}
/** The same way with its corners rounded off. */
export const round = (points: readonly Point[], r = 16): Point[] => {
  const out: Point[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const da = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const dc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const q = Math.min(r, da / 2, dc / 2);
    const p = [mix(b[0], a[0], q / da), mix(b[1], a[1], q / da)];
    const n = [mix(b[0], c[0], q / dc), mix(b[1], c[1], q / dc)];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const u = 1 - t;
      const at = (j: 0 | 1) => u * u * p[j] + 2 * u * t * b[j] + t * t * n[j];
      out.push([at(0), at(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
};
export const bez = (a: Point, b: Point, c: Point, d: Point, n = 30): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    const at = (k: 0 | 1) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
    return [at(0), at(1)] as const;
  });

// ---------------------------------------------------------------- pictures that are drawn once and used often

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Sprite extends Box {
  c: HTMLCanvasElement;
}
/** `box` is the part of the world that it shows, `scale` its sharpness in dots per unit. */
export function sprite(box: Box, scale: number, paint: (o: Pen) => void): Sprite {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(box.w * scale));
  c.height = Math.max(1, Math.ceil(box.h * scale));
  const o = c.getContext("2d")!;
  o.scale(scale, scale);
  o.translate(-box.x, -box.y);
  paint(o);
  return { c, x: box.x, y: box.y, w: c.width / scale, h: c.height / scale };
}

const kept = new Map<string, { scale: number; s: Sprite }>();
/** Draws something that never changes. It is painted once, as sharp as it is needed here, and from then on only copied.
 * Something that grows or shrinks on its way may be stretched by the part `loose` before it is painted anew. */
export function keep(o: Pen, name: string, { x, y, w, h }: Box, paint: (o: Pen) => void, loose = 1e-4) {
  const { a, b } = o.getTransform();
  const scale = Math.hypot(a, b);
  let k = kept.get(name);
  if (!k || Math.abs(k.scale / scale - 1) > loose) {
    // its edges lie on whole dots, so the copy is as sharp as the original
    const [left, top] = [Math.floor(x * scale) / scale, Math.floor(y * scale) / scale];
    k = { scale, s: sprite({ x: left, y: top, w: x + w - left, h: y + h - top }, scale, paint) };
    kept.set(name, k);
  }
  o.drawImage(k.s.c, k.s.x, k.s.y, k.s.w, k.s.h);
}

const grown = new Map<string, { scale: number; s: Sprite; o: Pen; done: number }>();
/** Draws something that only gets longer, like a thread: `paint` adds the piece that is new since the last drawing. A long
 * curve that is drawn anew every time takes longer than everything else in its room. */
export function grow(o: Pen, name: string, box: Box, to: number, paint: (o: Pen, from: number, to: number) => void) {
  const { a, b } = o.getTransform();
  const scale = Math.hypot(a, b);
  let g = grown.get(name);
  if (!g || Math.abs(g.scale / scale - 1) > 1e-4 || to < g.done) {
    const s = sprite(box, scale, () => {});
    g = { scale, s, o: s.c.getContext("2d")!, done: 0 };
    grown.set(name, g);
  }
  if (to > g.done) {
    paint(g.o, g.done, to);
    g.done = to;
  }
  o.drawImage(g.s.c, g.s.x, g.s.y, g.s.w, g.s.h);
}
