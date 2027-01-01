// Floor 6: the temple at Delphi. Its oracle sleeps until something looks wrong.
import { clamp, mix, part, random, poly } from "../../../tower/kit";
import { rect, box, disc, line, grad, halo, lit, say, pipe, soft, softly, star, BRONZE, GOLD } from "../../../tower/pen";
import { marble, column, plate, ground } from "../materials";

const DOOR = { x: 226, y: 340, w: 184, h: 360 },
  TAPE = { y: 704, h: 56 },
  SENSE = 118,
  SPEED = 176,
  REAL = (t) => SENSE + (t - 0.42) * SPEED,
  STEP = 72;
const temple = (o) => {
  rect(o, 66, 318, 504, 384, "#3a4650");
  const r = random(12);
  for (let y = 318, j = 0; y < 700; y += 32, j++)
    for (let x = 66 - (j % 2) * 34; x < 570; x += 68) {
      const a = Math.max(66, x),
        b = Math.min(570, x + 66);
      if (b > a) {
        o.fillStyle = `rgba(${r() < 0.5 ? "255,240,220" : "0,0,0"},${0.02 + r() * 0.07})`;
        o.fillRect(a, y, b - a, 30);
      }
    }
  for (let y = 318; y < 700; y += 32) rect(o, 66, y + 30, 504, 2, "rgba(0,0,0,.38)");
  o.fillStyle = grad(o, 0, 318, 0, 420, [0, "rgba(0,0,0,.6)"], [1, "rgba(0,0,0,0)"]);
  o.fillRect(66, 318, 504, 110);
  box(o, DOOR.x - 16, DOOR.y - 16, DOOR.w + 32, DOOR.h + 18, 2, "#1b232a");
  marble(o, DOOR.x - 14, DOOR.y - 14, 14, DOOR.h + 14, 3, { c: "#cdbb9c", d: "#8d7a62", across: true });
  marble(o, DOOR.x + DOOR.w, DOOR.y - 14, 14, DOOR.h + 14, 4, { c: "#cdbb9c", d: "#8d7a62", across: true });
  marble(o, DOOR.x - 24, DOOR.y - 32, DOOR.w + 48, 20, 5);
  for (const [i, x, w] of [
    [0, 20, 596],
    [1, 36, 564],
    [2, 52, 532],
  ].reverse()) {
    const y = 754 - i * 26;
    marble(o, x, y, w, 26, 20 + i, { c: "#cdbd9f", d: "#8f7c62" });
    rect(o, x, y, w, 1.8, "#fffaf0");
  }
  for (const x of [104, 180, 456, 532]) column(o, x, 318, 702, 54, -1);
  marble(o, 44, 246, 548, 74, 31, { c: "#dccbab", d: "#a5906f" });
  rect(o, 44, 246, 548, 2, "#fffaf0");
  rect(o, 44, 280, 548, 2, "rgba(60,30,20,.45)");
  rect(o, 44, 318, 548, 3, "rgba(0,0,0,.55)");
  for (let i = 0; i < 14; i++) {
    const x = 52 + i * 40;
    box(o, x, 285, 15, 29, 1, "#b9a27c");
    for (const d of [3, 7, 11]) rect(o, x + d, 287, 1.4, 25, "rgba(70,40,26,.55)");
  }
  say(o, "ΓΝΩΘΙ ΣΑΥΤΟΝ", 319, 273.5, 22, "rgba(255,255,250,.8)", { f: "'GFS Neohellenic'", a: "center", s: 9 });
  say(o, "ΓΝΩΘΙ ΣΑΥΤΟΝ", 318, 272.5, 22, "#6e4a33", { f: "'GFS Neohellenic'", a: "center", s: 9 });
  softly(
    o,
    (c) =>
      c.fill(
        poly([
          [30, 246],
          [318, 122],
          [606, 246],
        ]),
      ),
    0.45,
    18,
  );
  o.save();
  const ped = poly([
    [30, 246],
    [318, 122],
    [606, 246],
  ]);
  o.clip(ped);
  marble(o, 30, 120, 576, 128, 33, { c: "#e3d3b6", d: "#b29d7c" });
  o.fillStyle = "#1f5b70";
  o.fill(
    poly([
      [104, 234],
      [318, 142],
      [532, 234],
    ]),
  );
  o.fillStyle = "rgba(0,0,0,.35)";
  o.fill(
    poly([
      [104, 234],
      [318, 142],
      [532, 234],
      [512, 234],
      [318, 152],
      [124, 234],
    ]),
  );
  o.restore();
  line(
    o,
    [
      [30, 246],
      [318, 122],
      [606, 246],
    ],
    2,
    "#fffaf0",
  );
  line(
    o,
    [
      [104, 234],
      [318, 142],
      [532, 234],
    ],
    1.4,
    "rgba(60,30,20,.6)",
  );
  star(o, 318, 199, 29, { light: "#ffe9b0", mid: "#eab63a", dark: "#8a5f0c" });
  for (const [x, y] of [
    [30, 244],
    [606, 244],
    [318, 122],
  ]) {
    disc(o, x, y - 9, 9, "#8d5727");
    disc(o, x - 1, y - 10, 7, "#eab63a");
    disc(o, x - 3, y - 12, 2.6, "#fff2bd");
  }
};
function leaf(o, x, d) {
  o.save();
  o.beginPath();
  o.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h);
  o.clip();
  const w = DOOR.w / 2;
  o.translate(x, DOOR.y);
  o.fillStyle = grad(o, 0, 0, w, 0, [0, "#5a3416"], [0.18, "#b57a3c"], [0.6, "#8d5727"], [1, "#4b2a12"]);
  o.fillRect(0, 0, w, DOOR.h);
  rect(o, 0, 0, 2, DOOR.h, "rgba(255,230,180,.45)");
  rect(o, w - 2, 0, 2, DOOR.h, "rgba(0,0,0,.6)");
  for (let j = 0; j < 4; j++) {
    const y = 12 + j * 87;
    box(o, 13, y, w - 26, 74, 2, "rgba(30,12,2,.55)");
    box(o, 15, y + 2, w - 30, 70, 2, "#9c6430");
    rect(o, 15, y + 2, w - 30, 1.6, "rgba(30,12,2,.6)");
    rect(o, 15, y + 70, w - 30, 1.6, "rgba(255,230,180,.5)");
    star(o, w / 2, y + 37, 19, { light: "#e9b876", mid: "#c98a45", dark: "#5b3315" });
    for (const [a, b] of [
      [7, y - 2],
      [w - 7, y - 2],
    ]) {
      disc(o, a, b, 3.6, "#4b2a12");
      disc(o, a - 0.8, b - 0.8, 2.2, "#ffe0a4");
    }
  }
  disc(o, d > 0 ? 9 : w - 9, 196, 6, "#3a1e0d");
  disc(o, d > 0 ? 8 : w - 10, 194, 4, "#ffe0a4");
  o.restore();
}
const breath = (q) => {
    const a = clamp(q / 0.16),
      b = clamp((q - 0.46) / 0.3);
    return a * a * (3 - 2 * a) * (1 - b) ** 2 * (1 + 0.06 * Math.sin(q * 30) * (q > 0.16 && q < 0.46 ? 1 : 0));
  },
  alarm = (q) => {
    const v = [0, 0.1, 1.2, 0.2, 0.95, -0.35, 1.15, 0.05, 0.55, -0.15, 0.1, 0],
      x = q * 11,
      i = Math.min(10, Math.floor(x));
    return mix(v[i], v[i + 1], x - i);
  };
export const room = {
  lamp: 0,
  still(o) {
    halo(o, 318, 60, 520, "150,230,250", 0.34);
    temple(o);
    pipe(o, 8, TAPE.y - 8, 8, ground, 10, BRONZE);
    pipe(o, 628, TAPE.y - 8, 628, ground, 10, BRONZE);
  },
  move(o, t, u) {
    const wake = part(t, 0.5, 0.55, "glide"),
      W2 = DOOR.w / 2;
    // what sleeps behind the doors
    if (wake > 0) {
      o.save();
      o.beginPath();
      o.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h);
      o.clip();
      rect(o, DOOR.x, DOOR.y, DOOR.w, DOOR.h, "#2a1206");
      halo(o, 318, 520, 260, "255,190,90", 1);
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 4; i++) {
          const on = part(t, 0.66 + ((i * 5 + j * 3) % 7) * 0.06, 0.14),
            x = DOOR.x + 14 + i * 40,
            y = DOOR.y + 14 + j * 43;
          box(o, x - 2, y - 2, 36, 37, 4, "#3a1a08");
          box(
            o,
            x,
            y,
            32,
            33,
            4,
            `rgb(${Math.round(mix(70, 255, on))},${Math.round(mix(36, 176 + ((i * 31 + j * 17 + Math.floor(u * 5) * 13) % 60), on))},${Math.round(mix(16, 84 + ((i * 13 + j * 29) % 60), on))})`,
          );
          box(o, x + 4, y + 4, 24, 10, 3, `rgba(255,255,255,${0.1 + 0.36 * on})`);
        }
      o.restore();
    }
    leaf(o, DOOR.x - W2 * 0.93 * wake, -1);
    leaf(o, DOOR.x + W2 + W2 * 0.93 * wake, 1);
    if (wake > 0)
      lit(o, () => {
        halo(o, 318, 540, 330, "255,170,80", 0.44 * wake, 0.9, 1.1);
        o.fillStyle = grad(o, 0, 560, 0, 780, [0, `rgba(255,190,100,${0.42 * wake})`], [1, "rgba(255,190,100,0)"]);
        o.fill(
          poly([
            [318 - W2 * wake, 690],
            [318 + W2 * wake, 690],
            [318 + 210 * wake, 780],
            [318 - 210 * wake, 780],
          ]),
        );
      });
    // the readings on their strip
    const y0 = TAPE.y,
      h = TAPE.h,
      off = REAL(t) - STEP / 2;
    soft(o, -20, y0, 676, h, 0.5, 18);
    soft(o, SENSE - 62, y0 - 74, 124, 146, 0.6, 24);
    o.fillStyle = grad(o, 0, y0, 0, y0 + h, [0, "#fffdf3"], [0.8, "#efe5cf"], [1, "#c9b894"]);
    o.fillRect(-20, y0, 676, h);
    rect(o, -20, y0, 676, 1.5, "#fff");
    const s0 = ((off % STEP) + STEP) % STEP;
    for (let x = s0 - STEP * 2, i = Math.round((x - off) / STEP); x < 660; x += STEP, i++) {
      rect(o, x, y0 + 5, 1.2, h - 10, "rgba(28,106,132,.28)");
      for (const d of [14, 32, 50]) {
        disc(o, x + d, y0 + 4.5, 1.7, "rgba(40,30,20,.5)");
        disc(o, x + d, y0 + h - 4.5, 1.7, "rgba(40,30,20,.5)");
      }
      const bad = i === 0,
        pts = Array.from({ length: 45 }, (_, k) => {
          const q = k / 44;
          return [x + 6 + q * (STEP - 12), y0 + 42 - 27 * (bad ? alarm(q) : breath(q))];
        });
      if (bad) box(o, x + 2, y0 + 8, STEP - 4, h - 16, 4, "rgba(229,67,44,.16)");
      line(o, pts, 3, bad ? "#d8321a" : "#1c6a84", "round");
    }
    // the small one that reads them all
    const at = clamp(1 - Math.abs(t - 0.42) / 0.2),
      bad = t > 0.3,
      c = bad ? "#ff5a36" : "#3fe08f";
    o.fillStyle = grad(o, SENSE - 62, 0, SENSE + 62, 0, [0, "#fffdf5"], [0.5, "#ece0c8"], [1, "#a9987a"]);
    const body = new Path2D();
    body.roundRect(SENSE - 62, y0 - 74, 124, 148, 12);
    body.rect(SENSE - 42, y0 + 3, 84, h - 6);
    o.fill(body, "evenodd");
    o.strokeStyle = bad ? "#e5432c" : "#8a7a5e";
    o.lineWidth = 3;
    o.strokeRect(SENSE - 42, y0 + 3, 84, h - 6);
    rect(o, SENSE - 54, y0 - 72, 108, 2, "#fff");
    plate(o, "Small classifier", SENSE - 54, y0 - 34, 108, 17);
    disc(o, SENSE, y0 - 54, 10, "#2a1a14");
    lit(o, () => halo(o, SENSE, y0 - 54, 80, bad ? "255,90,54" : "63,224,143", 0.6 + at * 0.4));
    disc(o, SENSE, y0 - 54, 7.6, c);
    disc(o, SENSE - 2.4, y0 - 56.4, 2.4, "rgba(255,255,255,.9)");
    pipe(o, 10, y0 - 12, 10, y0 + h + 12, 20, GOLD);
    pipe(o, 626, y0 - 12, 626, y0 + h + 12, 20, GOLD);
  },
};
