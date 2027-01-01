// Floor 5: Ariadne's thread. It leaves its ball and runs through a cabinet of laws. Two of those that it passes are no longer
// in force; the one where it ends is.
import { bez, clamp, ease, grow, keep, mix, part, random, round, trail, type Box, type Point } from "../kit";
import { box, disc, grad, halo, line, lit, rect, say, soft, type Pen } from "../pen";
import { GROUND, ROOM } from "../places";
import type { Room } from "./room";

/** The corner of the cabinet, the size of a drawer, and how many of them it has. */
export const CABINET = { x: 170, y: 198, w: 86, h: 74, columns: 5, rows: 7 };
type Drawer = readonly [column: number, row: number];
export const drawer = ([column, row]: Drawer): Box => ({
  x: CABINET.x + column * CABINET.w,
  y: CABINET.y + row * CABINET.h,
  w: CABINET.w,
  h: CABINET.h,
});
/** The ring on which one pulls it. */
const ring = (one: Drawer): Point => {
  const { x, y, w, h } = drawer(one);
  return [x + w / 2, y + h / 2 + 15];
};
export function front(o: Pen, one: Drawer) {
  const { x, y, w, h } = drawer(one);
  const r = random(one[0] * 7 + one[1] * 31 + 3);
  box(o, x + 2, y + 2, w - 4, h - 4, 3, "#3b200c");
  box(o, x + 3, y + 3, w - 6, h - 7, 3, grad(o, 0, y, 0, y + h, [0, "#dca560"], [0.5, "#bb8040"], [1, "#8d5a27"]));
  o.save();
  o.clip();
  for (let i = 0; i < 15; i++) {
    const yy = y + 4 + r() * (h - 8);
    o.strokeStyle = `rgba(74,38,10,${0.08 + r() * 0.2})`;
    o.lineWidth = 0.7 + r();
    o.beginPath();
    o.moveTo(x, yy);
    o.bezierCurveTo(x + w * 0.3, yy + r() * 6 - 3, x + w * 0.7, yy + r() * 6 - 3, x + w, yy + r() * 4 - 2);
    o.stroke();
  }
  o.restore();
  rect(o, x + 4, y + 3, w - 8, 1.8, "rgba(255,240,205,.8)");
  o.strokeStyle = "rgba(60,28,6,.5)";
  o.lineWidth = 1.4;
  o.strokeRect(x + 9.5, y + 9.5, w - 19, h - 20);
  o.strokeStyle = "rgba(255,235,190,.35)";
  o.lineWidth = 1;
  o.strokeRect(x + 11, y + 11, w - 19, h - 20);
  box(o, x + 20, y + 15, w - 40, 20, 2, "#6b3f1c");
  box(o, x + 21, y + 16, w - 42, 18, 2, "#e9b876");
  rect(o, x + 23.5, y + 18.5, w - 47, 13, "#fbf3df");
  rect(o, x + 27, y + 22, 20 + r() * 12, 2, "rgba(60,40,30,.6)");
  rect(o, x + 27, y + 26, 12 + r() * 16, 2, "rgba(60,40,30,.45)");
  const [cx, cy] = ring(one);
  disc(o, cx, cy - 8, 4.4, "#6b3f1c");
  disc(o, cx - 0.6, cy - 8.6, 3.2, "#ffe6b4");
  for (const [width, c, up] of [[4.4, "#4b2a12", 0], [2.6, "#e9b876", 0.4]] as const) { // prettier-ignore
    o.strokeStyle = c;
    o.lineWidth = width;
    o.beginPath();
    o.arc(cx, cy - up, 8.4, 0, 7);
    o.stroke();
  }
}

/** From the ball over the floor to the lowest drawer that it visits, and then from ring to ring. */
const BALL = { x: 88, y: 714, r: 62 };
const STOPS: readonly Drawer[] = [[0, 5], [1, 5], [1, 3], [0, 3], [0, 1], [2, 1], [2, 3], [3, 3], [3, 5], [4, 5], [4, 1]]; // prettier-ignore
const THREAD = trail([
  ...bez([BALL.x + 12, BALL.y - 20], [BALL.x + 30, 575], [BALL.x + 60, 696], ring(STOPS[0]), 24),
  ...round(STOPS.map(ring), 15),
]);
/** How long the thread is when it gets to the ring of a drawer. */
const reaches = (one: Drawer) => {
  const [x, y] = ring(one);
  let best = { s: 0, far: Infinity };
  for (let s = 0; s <= THREAD.L; s += 4) {
    const [a, b] = THREAD.at(s);
    const far = Math.hypot(a - x, b - y);
    if (far < best.far - 0.01) best = { s, far };
  }
  return best.s;
};
interface Law {
  at: Drawer;
  word: string;
  colour: string;
  /** how far its sheet comes out */
  h: number;
  s: number;
}
const law = (at: Drawer, word: string, colour: string, h: number): Law => ({ at, word, colour, h, s: reaches(at) });
const OLD = [law([1, 3], "OLD", "#9a4434", 92), law([3, 3], "OLD", "#9a4434", 92)];
const FOUND = law([4, 1], "IN FORCE", "#1f7a3d", 128);
/** When the thread has arrived, and when everything has come to rest. */
const [ARRIVES, RESTS] = [1.7, 2.3];

const LINES = [1, 0.94, 0.98, 0.6, 1, 0.9, 0.97, 0.8, 0.5];
function sheet(o: Pen, x: number, y: number, w: number, h: number) {
  rect(o, x, y, w, h, grad(o, x, y, x + w, y + h, [0, "#fffdf6"], [1, "#eadfc8"]));
  rect(o, x, y, w, 1.4, "#fff");
  rect(o, x + 10, y + 11, w * 0.52, 5, "rgba(40,30,26,.75)");
  LINES.forEach((long, i) => rect(o, x + 10, y + 25 + i * 9, (w - 20) * long, 2.4, "rgba(40,30,26,.34)"));
}
/** `k` is how far the stamp has come down onto the sheet. */
function stamp(o: Pen, x: number, y: number, w: number, { word, colour }: Law, k: number) {
  if (k <= 0) return;
  const long = word.length > 4;
  const W = long ? w - 4 : w * 0.66;
  o.save();
  o.translate(x, y);
  o.rotate(-0.16);
  o.scale(1.9 - 0.9 * k, 1.9 - 0.9 * k);
  o.globalAlpha *= k;
  box(o, -W / 2, -14, W, 28, 3, "rgba(255,253,246,.72)");
  o.strokeStyle = colour;
  o.lineWidth = 2.6;
  o.stroke();
  say(o, word, 0, long ? 6.8 : 7.5, long ? 18.6 : 21, colour, { w: 850, st: long ? "extra-condensed" : "normal", a: "center", s: long ? 0 : 1 });
  o.restore();
}
/** A drawer that somebody pulls out (`k`), with the sheet that comes up from it. */
function pulled(o: Pen, one: Law, k: number, stamped: number) {
  if (k <= 0) return;
  const d = drawer(one.at);
  const [px, py] = ring(one.at);
  const name = one.at.join(" ");
  const up = one.h * k;
  box(o, d.x + 3, d.y + 1, d.w - 6, 20, 2, "#1d0f06");
  o.save();
  o.beginPath();
  o.rect(d.x - 30, d.y - 300, d.w + 60, 312);
  o.clip();
  rect(o, d.x + 13, d.y + 16 - up, d.w - 14, one.h, `rgba(20,8,2,${0.35 * k})`);
  o.translate(d.x + 6, d.y + 10 - up);
  const [w, h] = [d.w - 12, one.h + 14];
  keep(o, `sheet ${name}`, { x: 0, y: 0, w, h }, (c) => sheet(c, 0, 0, w, h));
  stamp(o, w / 2, 50, w, one, stamped);
  o.restore();
  o.save();
  o.translate(px, py);
  o.scale(1 + 0.1 * k, 1 + 0.1 * k);
  o.translate(-px, -py);
  // it grows while it comes out, so it's painted once for the way and once more, as sharp as it can be, for the end
  const [on, loose] = k < 1 ? ["way", 0.2] : ["end"];
  keep(
    o,
    `drawer ${name} ${on}`,
    { x: d.x - 20, y: d.y - 20, w: d.w + 40, h: d.h + 50 },
    (c) => {
      soft(c, d.x + 4, d.y + 6, d.w - 8, d.h - 8, 0.6, 20);
      front(c, one.at);
    },
    loose as number | undefined,
  );
  o.restore();
}

/** What is wound onto the ball. It gets smaller and turns while the thread runs off. */
function windings(o: Pen) {
  const { r } = BALL;
  o.beginPath();
  o.arc(0, 0, r, 0, 7);
  o.clip();
  rect(o, -r, -r, 2 * r, 2 * r, "#7a4c08");
  const wind = (turn: number, from: number, to: number, n: number, bow: number) => {
    o.save();
    o.rotate(turn);
    for (let i = 0; i <= n; i++) {
      const e = mix(from, to, i / n);
      const points = Array.from({ length: 15 }, (_, k): Point => {
        const q = -1 + k / 7;
        return [q * r * 1.04, e * r + bow * r * (1 - q * q)];
      });
      line(o, points, r * 0.15, "#6b4204", "round");
      line(o, points, r * 0.116, "#dda428", "round");
      line(o, points.map(([x, y]) => [x - 0.6, y - 1.5] as const), r * 0.035, "#ffe895", "round"); // prettier-ignore
    }
    o.restore();
  };
  wind(0.5, -1.1, 1, 15, 0.16);
  wind(-0.85, -0.5, 0.2, 5, 0.26);
  wind(1.75, 0.02, 0.66, 5, -0.22);
  wind(0.1, -0.84, -0.42, 3, 0.12);
}
/** The light on it stays where it is. */
function roundness(o: Pen) {
  const { r } = BALL;
  const g = o.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.3, 0, 0, r);
  g.addColorStop(0, "rgba(255,250,210,.28)");
  g.addColorStop(0.5, "rgba(120,70,0,0)");
  g.addColorStop(1, "rgba(50,24,0,.72)");
  disc(o, 0, 0, r, g);
}
function ball(o: Pen, k: number) {
  const { x, y, r } = BALL;
  const size = 1 - 0.145 * k;
  o.fillStyle = "rgba(8,16,2,.45)";
  o.beginPath();
  o.ellipse(x + 8, GROUND - 2, r * size * 1.02, 9, 0, 0, 7);
  o.fill();
  o.save();
  o.translate(x + Math.sin(k * 3) * 3, y + r * (1 - size));
  o.scale(size, size);
  const around = { x: -r - 1, y: -r - 1, w: 2 * r + 2, h: 2 * r + 2 };
  o.save();
  o.rotate(-7 * k);
  keep(o, "windings", around, windings, 0.2);
  o.restore();
  keep(o, "roundness", around, roundness, 0.2);
  o.restore();
}

const AROUND = { x: BALL.x, y: CABINET.y, w: ROOM.w - BALL.x, h: ROOM.h - CABINET.y };
function thread(o: Pen, s: number) {
  const piece = (from: number, to: number) => THREAD.piece(Math.max(0, from - 1), to);
  const ends = (c: Pen, from: number, to: number, r: number, colour: string) => {
    for (const end of [0, THREAD.L]) if (from <= end && end <= to) disc(c, ...(THREAD.at(end).slice(0, 2) as [number, number]), r, colour);
  };
  o.save();
  o.globalAlpha = 0.42;
  o.translate(3, 7);
  grow(o, "shadow of the thread", AROUND, s, (c, from, to) => line(c, piece(from, to), 5, "#140800"));
  o.restore();
  grow(o, "thread", AROUND, s, (c, from, to) => {
    const points = piece(from, to);
    line(c, points, 6, "#6b4204");
    ends(c, from, to, 3, "#6b4204");
    line(c, points, 4.4, "#ffc93a");
    ends(c, from, to, 2.2, "#ffc93a");
    line(c, points.map(([x, y]) => [x - 0.7, y - 1] as const), 1.5, "#fff6cf"); // prettier-ignore
  });
}

export const retrieval: Room = {
  settles: RESTS,
  move(o, t, u) {
    const k = ease.inOut(clamp(t / ARRIVES));
    const s = THREAD.L * k;
    // every now and then somebody asks again, and a light runs along the thread
    const asks = u < 4 ? 1 : ((u - 4) % 7) / 2;
    const answer = part(t, ARRIVES + 0.05, 0.4) * (1 + 0.5 * Math.max(0, 1 - Math.abs(asks - 1.1) * 4) * +(u > 4));
    const { x, y } = drawer(FOUND.at);
    lit(o, () => halo(o, x + 43, y - 30, 210, "255,214,120", 0.5 * answer));
    const all = (c: Pen) => {
      for (const one of OLD) pulled(c, one, ease.out(clamp((s - one.s + 10) / 190)), clamp((s - one.s - 90) / 80));
      pulled(c, FOUND, part(t, ARRIVES - 0.1, 0.34, "out"), part(t, ARRIVES + 0.24, 0.16, "in"));
      ball(c, k);
    };
    if (t < RESTS) all(o);
    else keep(o, "what it found", { x: 0, y: 130, w: ROOM.w, h: ROOM.h - 130 }, all);
    thread(o, s);
    const at = k < 1 ? s : THREAD.L * ease.glide(clamp(asks));
    if (k === 1 && asks >= 1) return;
    const [a, b] = THREAD.at(at);
    lit(o, () => halo(o, a, b, 40, "255,220,120", 0.75));
    disc(o, a, b, 4, "#fff6cf");
  },
};
