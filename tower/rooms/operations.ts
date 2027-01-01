// Floor 7: Talos, the bronze guard of Crete. He walks past five doors, one for every project whose checks Yoshio set up. A
// door opens when he has been there. His lamps are gold: they say that he comes by, not what he has found.
import { ease, keep, clamp, poly, random, track, type Box } from "../kit";
import { box, disc, grad, halo, line, lit, pipe, rect, say, star, BRONZE, INK, TAU, type Pen } from "../pen";
import { GROUND, ROOM } from "../places";
import type { Room } from "./room";

export const DOORS = ["Pyrium", "Alodi", "Diola", "Weat", "shiftlock"];
export const bay = (i: number): Box => ({ x: 28 + i * 118, y: 462, w: 102, h: 316 });
/** The rail on which he runs, and the height of his eyes. */
export const RAIL = 128;
const EYES = 288;
/** When he gets to a door. */
const passes = (i: number) => 0.3 + 0.4 * i;
/** First he passes all of them, and from then on he walks slowly to and fro. */
const START = 4;
const walk = (t: number) =>
  t < START
    ? track(t, [
        [0, -70],
        [1.8, 470, "linear"],
        [2.4, 505, "out"],
      ])
    : 318 + 187 * Math.cos((TAU * (t - START)) / 30);
const lean = (t: number) =>
  t < START
    ? track(t, [
        [0, 0.05],
        [1.5, 0.05],
        [1.95, -0.07, "inOut"],
        [2.4, 0, "inOut"],
      ])
    : -0.012 * Math.sin((TAU * (t - START)) / 30);

function helmet(o: Pen) {
  // the crest, from ear to ear
  for (let i = 0; i <= 46; i++) {
    const a = -Math.PI * 0.97 + (i / 46) * Math.PI * 0.94;
    const [x, y] = [Math.cos(a), Math.sin(a)];
    const r = 128 - 6 * Math.abs(Math.sin(i * 1.7)) - 14 * Math.abs(x) ** 3;
    line(o, [[x * 82, y * 82 - 16], [x * r, y * r - 16]], 9.6, (i >> 2) % 3 === 1 ? "#f6ead0" : "#14324a"); // prettier-ignore
    line(o, [[x * 84, y * 84 - 16], [x * (r - 5), y * (r - 5) - 16]], 1.6, "rgba(255,255,255,.22)"); // prettier-ignore
  }
  for (const [w, c, r, open] of [[13, "#4b2a12", 82, 0.03], [8.5, "#eab876", 82, 0.03], [1.6, "rgba(255,246,214,.8)", 84, 0.1]] as const) { // prettier-ignore
    o.strokeStyle = c;
    o.lineWidth = w;
    o.beginPath();
    o.arc(0, -16, r, -Math.PI * (1 - open), -Math.PI * open);
    o.stroke();
  }
  const shell = new Path2D(
    "M0 -96 C46 -96 78 -66 79 -18 C80 14 74 34 72 54 C70 78 62 92 50 104 C40 114 26 121 17 124 L10 44 L-10 44 L-17 124 C-26 121 -40 114 -50 104 C-62 92 -70 78 -72 54 C-74 34 -80 14 -79 -18 C-78 -66 -46 -96 0 -96 Z",
  );
  o.fillStyle = "#1a0a04";
  o.fill(new Path2D("M-62 -24 L62 -24 L60 40 L30 112 L-30 112 L-60 40 Z"));
  const eyes = [-1, 1].map((d) => {
    const p = new Path2D();
    p.moveTo(d * 10, -5);
    p.bezierCurveTo(d * 17, -25, d * 45, -27, d * 58, -7);
    p.bezierCurveTo(d * 47, 12, d * 22, 15, d * 10, 3);
    p.closePath();
    return p;
  });
  eyes.forEach((eye, i) => {
    o.fillStyle = "#fff0b4";
    o.fill(eye);
    o.save();
    o.clip(eye);
    halo(o, i ? 33 : -33, -6, 44, "255,255,255", 1);
    o.restore();
  });
  const face = new Path2D(shell);
  for (const eye of eyes) face.addPath(eye);
  o.fillStyle = grad(o, -80, 0, 80, 0, [0, "#4b2a12"], [0.14, "#b0743a"], [0.34, "#ffe3ac"], [0.5, "#d2924a"], [0.76, "#9c6230"], [1, "#3a1e0d"]);
  o.fill(face, "evenodd");
  o.save();
  o.clip(face, "evenodd");
  rect(o, -90, -100, 180, 230, grad(o, 0, -96, 0, 124, [0, "rgba(255,244,214,.42)"], [0.3, "rgba(255,244,214,0)"], [0.7, "rgba(40,12,0,.1)"], [1, "rgba(40,12,0,.55)"])); // prettier-ignore
  o.strokeStyle = "rgba(70,34,8,.55)";
  o.lineWidth = 2;
  for (const d of [-1, 1]) {
    o.beginPath();
    o.moveTo(d * 6, -38);
    o.bezierCurveTo(d * 24, -50, d * 56, -46, d * 70, -20);
    o.moveTo(d * 64, 20);
    o.bezierCurveTo(d * 62, 62, d * 52, 86, d * 24, 104);
    o.stroke();
  }
  const r = random(9);
  for (let i = 0; i < 90; i++) disc(o, -80 + r() * 160, -96 + r() * 220, 1 + r() * 5, `rgba(${r() < 0.5 ? "60,26,4" : "255,236,190"},${r() * 0.16})`);
  o.restore();
  o.strokeStyle = "#4b2a12";
  o.lineWidth = 2.4;
  o.stroke(face);
  o.strokeStyle = "rgba(255,236,190,.85)";
  o.lineWidth = 2;
  for (const eye of eyes) o.stroke(eye);
  const nose = poly([[-8, -26], [8, -26], [11, 30], [0, 52], [-11, 30]]); // prettier-ignore
  o.fillStyle = grad(o, -11, 0, 11, 0, [0, "#8d5727"], [0.4, "#ffe9b8"], [1, "#7d4a20"]);
  o.fill(nose);
  o.strokeStyle = "rgba(60,26,4,.7)";
  o.lineWidth = 1.4;
  o.stroke(nose);
  star(o, 0, -62, 17, { light: "#fff6d2", mid: "#ffd23c", dark: "#a8690c" });
}
function carriage(o: Pen) {
  for (const d of [-1, 1]) {
    disc(o, d * 30, 0, 15, "#2a1208");
    disc(o, d * 30, 0, 12, "#c98a45");
    disc(o, d * 30, 0, 4, "#2a1208");
  }
  pipe(o, 0, 0, 0, 62, 18, BRONZE);
  box(o, -48, 8, 96, 12, 4, "#6b3f1c");
  rect(o, -48, 8, 96, 2, "#ffe6b4");
}
/** The light of his eyes, as it falls to the ground. Many thin layers, so that it has no edge. */
function beam(o: Pen) {
  o.globalCompositeOperation = "lighter";
  for (let i = 0; i < 24; i++) {
    const [a, b] = [22 + i * 2.2, 42 + i * 5.6];
    o.fillStyle = grad(o, 0, EYES, 0, GROUND, [0, "rgba(255,232,170,.018)"], [0.55, "rgba(255,224,150,.013)"], [1, "rgba(255,214,130,.007)"]);
    o.fill(poly([[-a, EYES], [a, EYES], [b, GROUND], [-b, GROUND]])); // prettier-ignore
  }
}
/** A rolling shutter, hanging down from its lower edge. */
const HANGS = bay(0).h;
function shutter(o: Pen) {
  const { w } = bay(0);
  for (let y = -15; y > -HANGS - 16; y -= 15) {
    rect(o, 0, y, w, 14, grad(o, 0, y, 0, y + 15, [0, "#e3e7e9"], [0.35, "#aab3b9"], [1, "#5f6a72"]));
    rect(o, 0, y + 14, w, 1.4, "#2a3238");
  }
  box(o, 0, -9, w, 11, 2, "#eab63a");
  rect(o, 0, -9, w, 2, "#fff2bd");
  rect(o, 0, 2, w, 30, grad(o, 0, 0, 0, 30, [0, "rgba(20,4,0,.5)"], [1, "rgba(20,4,0,0)"]));
}

export const operations: Room = {
  settles: 2.5,
  move(o, t, u) {
    const x = walk(t);
    DOORS.forEach((_, i) => {
      const b = bay(i);
      const k = clamp((t - passes(i)) / 0.42);
      o.save();
      o.beginPath();
      o.rect(b.x, b.y, b.w, b.h);
      o.clip();
      o.translate(b.x, b.y + b.h - (b.h - 34) * ease.glide(k));
      keep(o, "shutter", { x: 0, y: -HANGS, w: b.w, h: HANGS + 32 }, shutter);
      o.restore();
      const [lx, ly] = [b.x + 9, b.y - 23];
      if (k > 0.05) {
        // brighter while he looks at it
        const looks = clamp(1 - Math.abs(x - b.x - b.w / 2) / 90);
        lit(o, () => halo(o, lx, ly, 26 + 8 * looks, "255,190,70", 0.6 + 0.35 * looks));
      }
      disc(o, lx, ly, 6, k > 0.05 ? "#ffcf4a" : "#6b4a2c");
      disc(o, lx - 1.6, ly - 2, 1.9, `rgba(255,255,255,${k > 0.05 ? 0.9 : 0.3})`);
    });
    lit(o, () => {
      o.translate(x, 0);
      keep(o, "beam", { x: -172, y: EYES, w: 344, h: GROUND - EYES }, beam);
    });
    // painted last, so that the light never hides a name
    keep(o, "names", { x: 0, y: bay(0).y - 44, w: ROOM.w, h: 40 }, (c) =>
      DOORS.forEach((name, i) => say(c, name, bay(i).x + 22, bay(i).y - 16.5, 19, INK, { st: "extra-condensed", w: 750 })),
    );
    o.save();
    o.translate(x, RAIL);
    o.rotate(lean(t));
    keep(o, "carriage", { x: -50, y: -17, w: 100, h: 82 }, carriage);
    o.translate(0, EYES - RAIL + Math.sin(u * 3) * 1.6);
    keep(o, "Talos", { x: -134, y: -148, w: 268, h: 276 }, helmet);
    o.restore();
  },
};
