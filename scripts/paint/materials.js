// What the tower is made of: marble, planks, columns, enamel signs, lamplight.
import { mix, random, poly } from "../../tower/kit";
import { rect, box, grad, halo, say, INK } from "../../tower/pen";
import { ROOM } from "../../tower/places";

/** What a person standing in a room calls the floor. */
export const ground = 778;
export const WALL = [
  null,
  { c: "#2b45b4", d: "#121d5c", l: "#4d6be0" },
  { c: "#a9465e", d: "#5d1a30", l: "#cf7186" },
  { c: "#36414e", d: "#141a21", l: "#566474" },
  { c: "#c6871b", d: "#70430a", l: "#e9b148" },
  { c: "#54742f", d: "#273c12", l: "#789c4b" },
  { c: "#1c6a84", d: "#0a3141", l: "#3494af" },
  { c: "#b5411f", d: "#661b0a", l: "#db6540" },
  { c: "#4b2735", d: "#1b0a13", l: "#6e3d50" },
];
/** Marble in warm light, with veins. */
export function marble(o, x, y, w, h, seed = 1, { c = "#e9dcc4", l = "#fff8e8", d = "#b39e7d", across = false } = {}) {
  const r = random(seed);
  o.save();
  o.beginPath();
  o.rect(x, y, w, h);
  o.clip();
  o.fillStyle = across ? grad(o, x, 0, x + w, 0, [0, l], [0.3, c], [1, d]) : grad(o, 0, y, 0, y + h, [0, l], [0.18, c], [1, d]);
  o.fillRect(x, y, w, h);
  for (let i = 0; i < (w * h) / 2600; i++) {
    const a = x + r() * w,
      b = y + r() * h,
      e = 20 + r() * 90;
    o.strokeStyle = r() < 0.55 ? `rgba(122,92,66,${0.05 + r() * 0.14})` : `rgba(255,255,250,${0.1 + r() * 0.24})`;
    o.lineWidth = 0.6 + r() * 1.3;
    o.beginPath();
    o.moveTo(a, b);
    o.bezierCurveTo(a + e * 0.3, b + (r() - 0.5) * 22, a + e * 0.6, b + (r() - 0.5) * 30, a + e, b + (r() - 0.5) * 24);
    o.stroke();
  }
  o.restore();
}
/** A Doric column. `lit` is the side from which the light comes: -1 left, 1 right. */
export function column(o, x, y0, y1, w = 76, lit = 1) {
  const cap = 46,
    top = y0 + cap,
    r0 = w * 0.42,
    r1 = w * 0.5;
  o.save();
  const shape = poly([
    [x - r0, top - 6],
    [x + r0, top - 6],
    [x + r0 + (r1 - r0) * 0.7, mix(top, y1, 0.55)],
    [x + r1, y1],
    [x - r1, y1],
    [x - r0 - (r1 - r0) * 0.7, mix(top, y1, 0.55)],
  ]);
  o.clip(shape);
  rect(o, x - r1, top - 8, 2 * r1, y1 - top + 8, "#d9c8aa");
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI,
      b = a + Math.PI / n,
      xa = x + Math.sin(a) * r1,
      xb = x + Math.sin(b) * r1;
    o.fillStyle = grad(
      o,
      xa,
      0,
      xb,
      0,
      ...(lit > 0
        ? [
            [0, "#fff6df"],
            [0.12, "#bda585"],
            [0.62, "#e4d3b4"],
            [1, "#fffaf0"],
          ]
        : [
            [0, "#fffaf0"],
            [0.38, "#e4d3b4"],
            [0.88, "#bda585"],
            [1, "#fff6df"],
          ]),
    );
    o.fillRect(xa, top - 8, xb - xa + 0.4, y1 - top + 8);
  }
  o.fillStyle =
    lit > 0
      ? grad(
          o,
          x - r1,
          0,
          x + r1,
          0,
          [0, "rgba(38,10,28,.82)"],
          [0.45, "rgba(60,20,34,.34)"],
          [0.8, "rgba(255,226,170,.0)"],
          [1, "rgba(90,40,30,.25)"],
        )
      : grad(
          o,
          x - r1,
          0,
          x + r1,
          0,
          [0, "rgba(90,40,30,.25)"],
          [0.2, "rgba(255,226,170,0)"],
          [0.55, "rgba(60,20,34,.34)"],
          [1, "rgba(38,10,28,.82)"],
        );
  o.fillRect(x - r1, top - 8, 2 * r1, y1 - top + 8);
  o.fillStyle = grad(o, 0, top - 8, 0, top + 60, [0, "rgba(20,4,12,.6)"], [1, "rgba(20,4,12,0)"]);
  o.fillRect(x - r1, top - 8, 2 * r1, 70);
  o.restore();
  // capital: a cushion and a slab
  const A = w * 0.74,
    tone = (c0, c1, c2) =>
      lit > 0
        ? grad(o, x - A, 0, x + A, 0, [0, c2], [0.6, c1], [0.86, c0], [1, c1])
        : grad(o, x - A, 0, x + A, 0, [0, c1], [0.14, c0], [0.4, c1], [1, c2]);
  o.fillStyle = tone("#fff4da", "#d3bf9e", "#6a4a48");
  o.beginPath();
  o.moveTo(x - r0, top - 6);
  o.bezierCurveTo(x - r0 - 6, top - 18, x - A + 6, y0 + 22, x - A + 3, y0 + 16);
  o.lineTo(x + A - 3, y0 + 16);
  o.bezierCurveTo(x + A - 6, y0 + 22, x + r0 + 6, top - 18, x + r0, top - 6);
  o.fill();
  for (const e of [0, 5]) rect(o, x - r0, top - 9 - e, 2 * r0, 1.6, "rgba(70,40,30,.45)");
  o.fillStyle = tone("#fffaf0", "#e0cfb0", "#7b5a55");
  o.fillRect(x - A, y0, 2 * A, 17);
  rect(o, x - A, y0, 2 * A, 1.6, "rgba(255,255,255,.7)");
  rect(o, x - A, y0 + 15.5, 2 * A, 1.6, "rgba(50,20,20,.5)");
  box(o, x - r1 - 3, y1 - 9, 2 * r1 + 6, 9, 2, "rgba(20,4,12,.35)");
}
/** A small enamel sign. */
export const plate = (o, t, x, y, w, size = 19, c = "#fbf3df", ink = INK) => {
  box(o, x, y + 2.5, w, size + 12, 3, "rgba(0,0,0,.42)");
  box(o, x, y, w, size + 12, 3, c);
  rect(o, x + 2, y + 1, w - 4, 1.4, "rgba(255,255,255,.8)");
  say(o, t, x + w / 2, y + size + 1.5, size, ink, { st: "extra-condensed", a: "center", w: 700 });
};
/** Planks. */
export function wood(o, x, y, w, h, seed) {
  const r = random(seed);
  o.save();
  o.beginPath();
  o.roundRect(x, y, w, h, 5);
  o.clip();
  o.fillStyle = grad(o, x, y, x, y + h, [0, "#d9a561"], [0.5, "#bd8342"], [1, "#8d5c28"]);
  o.fillRect(x, y, w, h);
  for (let i = 0; i < h / 3; i++) {
    const yy = y + r() * h;
    o.strokeStyle = `rgba(74,38,10,${0.07 + r() * 0.2})`;
    o.lineWidth = 0.7 + r() * 1.3;
    o.beginPath();
    o.moveTo(x, yy);
    o.bezierCurveTo(x + w * 0.3, yy + r() * 8 - 4, x + w * 0.7, yy + r() * 8 - 4, x + w, yy + r() * 5 - 2.5);
    o.stroke();
  }
  rect(o, x, y, w, 2, "rgba(255,240,205,.7)");
  rect(o, x, y + h - 2.4, w, 2.4, "rgba(40,18,4,.6)");
  o.restore();
}
/** The same way, with its corners rounded off. */
export const round = (pts, r = 16) => {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]],
      da = Math.hypot(a[0] - b[0], a[1] - b[1]),
      dc = Math.hypot(c[0] - b[0], c[1] - b[1]),
      q = Math.min(r, da / 2, dc / 2),
      p = [b[0] + ((a[0] - b[0]) / da) * q, b[1] + ((a[1] - b[1]) / da) * q],
      n = [b[0] + ((c[0] - b[0]) / dc) * q, b[1] + ((c[1] - b[1]) / dc) * q];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8,
        u = 1 - t;
      out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * n[0], u * u * p[1] + 2 * u * t * b[1] + t * t * n[1]]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
/** Light from a lamp, kept inside the room. */
export const light = (o, x, d = 132, k = 1, rx = 430, w = 636) => {
  o.save();
  o.beginPath();
  o.rect(0, 0, w, ROOM.h);
  o.clip();
  o.globalCompositeOperation = "overlay";
  halo(o, x, d + 200, rx * 1.2, "255,240,205", 0.9 * k, 1, 1.25);
  o.globalCompositeOperation = "screen";
  halo(o, x, d, 330, "255,222,160", 0.44 * k);
  o.fillStyle = grad(o, 0, d, 0, ROOM.h, [0, `rgba(255,232,186,${0.2 * k})`], [1, "rgba(255,232,186,0)"]);
  o.fill(
    poly([
      [x - 50, d],
      [x + 50, d],
      [x + 350, ROOM.h],
      [x - 350, ROOM.h],
    ]),
  );
  o.restore();
};
