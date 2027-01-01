// Floor 6: the temple at Delphi. A small classifier reads a long strip, reading by reading. The oracle sleeps behind its doors
// until one of them looks wrong.
import { clamp, keep, mix, part, poly, type Point } from "../kit";
import { box, disc, grad, halo, line, lit, pipe, plate, rect, soft, star, GOLD, type Pen } from "../pen";
import type { Room } from "./room";

export const DOOR = { x: 226, y: 340, w: 184, h: 360 };
export const STRIP = { y: 704, h: 56 };
/** Where the classifier looks at the strip, and how wide a reading is. */
const [SENSOR, WIDE] = [118, 72];
/** The strip goes from left to right. One of so many readings is odd. It's at the sensor at this moment, and again every 24 s. */
const [SPEED, ONE_OF, FIRST] = [96, 32, 1.2];
const AGAIN = (ONE_OF * WIDE) / SPEED;

function leaf(o: Pen, d: number) {
  const w = DOOR.w / 2;
  rect(o, 0, 0, w, DOOR.h, grad(o, 0, 0, w, 0, [0, "#5a3416"], [0.18, "#b57a3c"], [0.6, "#8d5727"], [1, "#4b2a12"]));
  rect(o, 0, 0, 2, DOOR.h, "rgba(255,230,180,.45)");
  rect(o, w - 2, 0, 2, DOOR.h, "rgba(0,0,0,.6)");
  for (let j = 0; j < 4; j++) {
    const y = 12 + j * 87;
    box(o, 13, y, w - 26, 74, 2, "rgba(30,12,2,.55)");
    box(o, 15, y + 2, w - 30, 70, 2, "#9c6430");
    rect(o, 15, y + 2, w - 30, 1.6, "rgba(30,12,2,.6)");
    rect(o, 15, y + 70, w - 30, 1.6, "rgba(255,230,180,.5)");
    star(o, w / 2, y + 37, 19, { light: "#e9b876", mid: "#c98a45", dark: "#5b3315" });
    for (const x of [7, w - 7]) {
      disc(o, x, y - 2, 3.6, "#4b2a12");
      disc(o, x - 0.8, y - 2.8, 2.2, "#ffe0a4");
    }
  }
  disc(o, d > 0 ? 9 : w - 9, 196, 6, "#3a1e0d");
  disc(o, d > 0 ? 8 : w - 10, 194, 4, "#ffe0a4");
}
/** Everything behind the doors: it is big, and made of many lamps. */
const LAMPS = Array.from({ length: 32 }, (_, k) => {
  const [i, j] = [k % 4, Math.floor(k / 4)];
  return { x: DOOR.x + 14 + i * 40, y: DOOR.y + 14 + j * 43, group: (i * 5 + j * 3) % 4, warm: (i * 31 + j * 17) % 60, red: (i * 13 + j * 29) % 60 };
});
function oracle(o: Pen, since: number, u: number) {
  keep(o, "oracle asleep", DOOR, (c) => {
    rect(c, DOOR.x, DOOR.y, DOOR.w, DOOR.h, "#2a1206");
    halo(c, 318, 520, 260, "255,190,90", 1);
    for (const { x, y } of LAMPS) {
      box(c, x - 2, y - 2, 36, 37, 4, "#3a1a08");
      box(c, x, y, 32, 33, 4, "#462410");
      box(c, x + 4, y + 4, 24, 10, 3, "rgba(255,255,255,.1)");
    }
  });
  for (let group = 0; group < 4; group++) {
    o.globalAlpha = part(since, 0.36 + group * 0.12, 0.14) * (0.84 + 0.16 * Math.sin(u * 2.7 + group * 1.9));
    keep(o, `oracle ${group}`, DOOR, (c) => {
      for (const { x, y, warm, red } of LAMPS.filter((one) => one.group === group)) {
        box(c, x, y, 32, 33, 4, `rgb(255,${186 + warm},${92 + red})`);
        box(c, x + 4, y + 4, 24, 10, 3, "rgba(255,255,255,.46)");
      }
    });
  }
  o.globalAlpha = 1;
}

/** A normal reading: one even swing. `q` runs from 0 to 1. */
const even = (q: number) => {
  const a = clamp(q / 0.16);
  const b = clamp((q - 0.46) / 0.3);
  return a * a * (3 - 2 * a) * (1 - b) ** 2 * (1 + (q > 0.16 && q < 0.46 ? 0.06 * Math.sin(q * 30) : 0));
};
const JAGGED = [0, 0.1, 1.2, 0.2, 0.95, -0.35, 1.15, 0.05, 0.55, -0.15, 0.1, 0];
const odd = (q: number) => {
  const i = Math.min(10, Math.floor(q * 11));
  return mix(JAGGED[i], JAGGED[i + 1], q * 11 - i);
};
function reading(o: Pen, wrong: boolean) {
  const { h } = STRIP;
  rect(o, 0, 5, 1.2, h - 10, "rgba(28,106,132,.28)");
  for (const x of [14, 32, 50]) for (const y of [4.5, h - 4.5]) disc(o, x, y, 1.7, "rgba(40,30,20,.5)");
  if (wrong) box(o, 2, 8, WIDE - 4, h - 16, 4, "rgba(229,67,44,.16)");
  const curve = Array.from({ length: 45 }, (_, k): Point => [6 + (k / 44) * (WIDE - 12), 42 - 27 * (wrong ? odd : even)(k / 44)]);
  line(o, curve, 3, wrong ? "#d8321a" : "#1c6a84", "round");
}
function classifier(o: Pen, wrong: boolean) {
  const { y, h } = STRIP;
  const body = new Path2D();
  body.roundRect(SENSOR - 62, y - 74, 124, 148, 12);
  body.rect(SENSOR - 42, y + 3, 84, h - 6);
  o.fillStyle = grad(o, SENSOR - 62, 0, SENSOR + 62, 0, [0, "#fffdf5"], [0.5, "#ece0c8"], [1, "#a9987a"]);
  o.fill(body, "evenodd");
  o.strokeStyle = wrong ? "#e5432c" : "#8a7a5e";
  o.lineWidth = 3;
  o.strokeRect(SENSOR - 42, y + 3, 84, h - 6);
  rect(o, SENSOR - 54, y - 72, 108, 2, "#fff");
  plate(o, "Small classifier", SENSOR - 54, y - 34, 108, 17);
  disc(o, SENSOR, y - 54, 10, "#2a1a14");
}

export const inference: Room = {
  settles: 2.4,
  move(o, t, u) {
    // the doors open when the odd reading has been read, and close again after a while
    const since = (((t - FIRST) % AGAIN) + AGAIN) % AGAIN;
    const wake = part(since, 0.15, 0.9, "glide") * (1 - part(since, 9, 1.3, "inOut"));
    const half = DOOR.w / 2;
    o.save();
    o.beginPath();
    o.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h);
    o.clip();
    if (wake > 0) oracle(o, since, u);
    for (const d of [-1, 1]) {
      o.save();
      o.translate(DOOR.x + (d > 0 ? half : 0) + d * half * 0.97 * wake, DOOR.y);
      keep(o, d > 0 ? "right leaf" : "left leaf", { x: 0, y: 0, w: half, h: DOOR.h }, (c) => leaf(c, d));
      o.restore();
    }
    o.restore();
    if (wake > 0)
      lit(o, () => {
        halo(o, 318, 540, 330, "255,170,80", 0.44 * wake, 0.9, 1.1);
        o.fillStyle = grad(o, 0, 560, 0, 780, [0, `rgba(255,190,100,${0.42 * wake})`], [1, "rgba(255,190,100,0)"]);
        o.fill(poly([[318 - half * wake, 690], [318 + half * wake, 690], [318 + 210 * wake, 780], [318 - 210 * wake, 780]])); // prettier-ignore
      });

    const { y, h } = STRIP;
    keep(o, "strip", { x: 0, y: 610, w: 636, h: 170 }, (c) => {
      soft(c, -20, y, 676, h, 0.5, 18);
      soft(c, SENSOR - 62, y - 74, 124, 146, 0.6, 24);
      rect(c, -20, y, 676, h, grad(c, 0, y, 0, y + h, [0, "#fffdf3"], [0.8, "#efe5cf"], [1, "#c9b894"]));
      rect(c, -20, y, 676, 1.5, "#fff");
    });
    const zero = SENSOR - WIDE / 2 + (u - FIRST) * SPEED;
    /** how near the sensor is to the middle of a reading */
    let near = 0;
    let alarm = false;
    for (let i = Math.floor((-WIDE - zero) / WIDE) + 1; zero + i * WIDE < 636; i++) {
      const x = zero + i * WIDE;
      const wrong = i % ONE_OF === 0;
      const far = Math.abs(x + WIDE / 2 - SENSOR);
      near = Math.max(near, clamp(1 - far / 30));
      alarm ||= wrong && far < 44;
      o.save();
      o.translate(x, y);
      keep(o, wrong ? "odd reading" : "reading", { x: 0, y: 0, w: WIDE, h }, (c) => reading(c, wrong));
      o.restore();
    }
    keep(o, alarm ? "classifier, alarmed" : "classifier", { x: SENSOR - 64, y: y - 76, w: 128, h: 152 }, (c) => classifier(c, alarm));
    lit(o, () => halo(o, SENSOR, y - 54, 80, alarm ? "255,90,54" : "63,224,143", alarm ? 1 : 0.35 + near * 0.4));
    disc(o, SENSOR, y - 54, 7.6, alarm ? "#ff5a36" : "#3fe08f");
    disc(o, SENSOR - 2.4, y - 56.4, 2.4, "rgba(255,255,255,.9)");
    for (const x of [13, 619]) pipe(o, x, y - 12, x, y + h + 12, 20, GOLD);
  },
};
