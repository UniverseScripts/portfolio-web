// The tower: eight floors round one shaft. One side of every floor is a room, the other an open hall where the sky
// shows through.
import { random } from "../../tower/kit";
import { rect, box, disc, line, grad, halo, say, pipe, star, key, TAU, BRONZE } from "../../tower/pen";
import { DOCK, FLOOR, ROOM, SHAFT, STONES, WIDTH, isRight, roomLeft } from "../../tower/places";
import { marble, column, WALL, light } from "./materials";
import { paintRing } from "./ring";

export const GREEK = [null, "ΔΑΙΔΑΛΟΣ", "ΗΦΑΙΣΤΟΣ", "ΕΡΜΗΣ", "ΖΕΥΣ", "ΑΡΙΑΔΝΗ", "ΔΕΛΦΟΙ", "ΤΑΛΩΣ", "ΑΣΤΕΡΙΟΣ"];
/** The edge of a floor: a marble step, and the Greek key in bronze. It reads like a conductor on a board. */
export function slab(o, y, seed, open = true) {
  rect(o, 0, y, 1600, 64, "#21121a");
  const r = random(seed);
  for (let i = 0; i < 520; i++) {
    o.fillStyle = `rgba(${r() < 0.5 ? "255,220,190" : "0,0,0"},${0.02 + r() * 0.06})`;
    o.fillRect(r() * 1600, y + 10 + r() * 48, 2 + r() * 22, 1 + r() * 1.6);
  }
  const u = 7,
    cells = Math.ceil(1600 / (5 * u)) + 1,
    pts = key(-9, y + 20, cells, u);
  o.save();
  o.translate(0, 2.4);
  line(o, pts, 4.2, "rgba(0,0,0,.6)", "square");
  o.restore();
  line(o, pts, 3.8, grad(o, 0, y + 18, 0, y + 50, [0, "#ffdf9f"], [0.5, "#c68a45"], [1, "#7d4a20"]), "square");
  marble(o, 0, y, 1600, 12, seed + 3, { c: "#efe2ca", d: "#c5af8c" });
  rect(o, 0, y, 1600, 1.6, "#fffaf0");
  rect(o, 0, y + 12, 1600, 2.4, "rgba(0,0,0,.55)");
  marble(o, 0, y + 56, 1600, 8, seed + 4, { c: "#8f7a63", d: "#4b3a30", l: "#b9a283" });
  if (open) o.clearRect(SHAFT.x - SHAFT.half, y, 2 * SHAFT.half, 64);
}
export function shaft(o, y0, y1) {
  o.fillStyle = grad(
    o,
    SHAFT.x - SHAFT.half,
    0,
    SHAFT.x + SHAFT.half,
    0,
    [0, "#140a10"],
    [0.12, "#38232c"],
    [0.5, "#4d333c"],
    [0.88, "#33202a"],
    [1, "#10080d"],
  );
  o.fillRect(SHAFT.x - SHAFT.half, y0, 2 * SHAFT.half, y1 - y0);
  for (let y = Math.ceil(y0 / 52) * 52; y < y1; y += 52) {
    rect(o, SHAFT.x - SHAFT.half, y, 2 * SHAFT.half, 1.6, "rgba(0,0,0,.42)");
    rect(o, SHAFT.x - SHAFT.half, y + 1.6, 2 * SHAFT.half, 1, "rgba(255,226,190,.1)");
  }
  for (const x of [SHAFT.x - SHAFT.half + 12, SHAFT.x + SHAFT.half - 12]) {
    for (let y = Math.ceil(y0 / 104) * 104; y < y1; y += 104) box(o, x - 11, y, 22, 11, 2, "#170c12");
    pipe(o, x, y0, x, y1, 9, BRONZE);
  }
}
export function frameOf(o, y0, y1) {
  for (const d of [-1, 1]) {
    const x = SHAFT.x + d * SHAFT.half;
    rect(o, x - 5, y0, 10, y1 - y0, "#170c12");
    rect(o, x - 4, y0, 1.8, y1 - y0, "#c68a45");
    rect(o, x + 2.6, y0, 1, y1 - y0, "rgba(255,226,170,.35)");
  }
}
/** The round place in the shaft where the planet of this floor docks. */
export function dock(o, y) {
  disc(o, SHAFT.x, y + 4, 101, "rgba(0,0,0,.5)");
  disc(o, SHAFT.x, y, 98, "#170c12");
  for (const [r, w, c] of [
    [94, 6, "#c68a45"],
    [96.5, 1.6, "#ffe6b4"],
    [90, 1.2, "#4b2a12"],
  ]) {
    o.strokeStyle = c;
    o.lineWidth = w;
    o.beginPath();
    o.arc(SHAFT.x, y, r, 0, 7);
    o.stroke();
  }
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU;
    line(
      o,
      [
        [SHAFT.x + Math.cos(a) * 91.5, y + Math.sin(a) * 91.5],
        [SHAFT.x + Math.cos(a) * 96, y + Math.sin(a) * 96],
      ],
      i % 6 ? 1 : 2.4,
      "rgba(40,16,6,.75)",
    );
  }
}
const lampAt = (o, x, d = 96) => {
  line(
    o,
    [
      [x, 0],
      [x, d],
    ],
    2.6,
    "#140a10",
  );
  o.fillStyle = grad(o, x - 50, 0, x + 50, 0, [0, "#4a2812"], [0.28, "#e9b876"], [0.5, "#a86c34"], [1, "#3a1e0d"]);
  o.beginPath();
  o.moveTo(x - 8, d);
  o.lineTo(x + 8, d);
  o.quadraticCurveTo(x + 46, d + 8, x + 54, d + 36);
  o.lineTo(x - 54, d + 36);
  o.quadraticCurveTo(x - 46, d + 8, x - 8, d);
  o.fill();
  o.fillStyle = "#fff6d6";
  o.beginPath();
  o.ellipse(x, d + 36, 50, 5.5, 0, 0, 7);
  o.fill();
};
/** A painted wall with a wave scroll at the height of a hand. */
export function wall(o, w, h, R, seed, { scroll = true } = {}) {
  const r = random(seed);
  o.fillStyle = grad(o, 0, 0, 0, h, [0, R.l], [0.42, R.c], [1, R.d]);
  o.fillRect(0, 0, w, h);
  for (let n = 0; n < 150; n++)
    halo(o, r() * w, r() * h, 40 + r() * 130, r() < 0.5 ? "255,255,255" : "0,0,0", 0.03 + r() * 0.05, 1, 0.5 + r() * 0.6);
  for (let n = 0; n < 1500; n++) {
    o.fillStyle = r() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.07)";
    o.fillRect(r() * w, r() * h, 1 + r() * 1.6, 1 + r() * 1.6);
  }
  if (scroll) {
    const y = h - 92;
    rect(o, 0, y, w, 92, "rgba(0,0,0,.2)");
    rect(o, 0, y - 3, w, 3, R.l);
    rect(o, 0, y + 26, w, 2, R.l);
    o.strokeStyle = R.l;
    o.lineWidth = 3.4;
    o.lineCap = "round";
    for (let x = -10; x < w + 30; x += 34) {
      o.beginPath();
      o.moveTo(x, y + 24);
      o.bezierCurveTo(x + 8, y + 22, x + 8, y + 5, x + 20, y + 5);
      o.bezierCurveTo(x + 32, y + 5, x + 31, y + 20, x + 22, y + 19);
      o.bezierCurveTo(x + 16, y + 18, x + 18, y + 11, x + 22, y + 12);
      o.stroke();
    }
  }
  rect(o, 0, h - 20, w, 20, "rgba(0,0,0,.3)");
  rect(o, 0, h - 20, w, 1.6, "rgba(255,255,255,.25)");
  o.fillStyle = grad(o, 0, 0, 0, 170, [0, "rgba(10,2,8,.62)"], [1, "rgba(10,2,8,0)"]);
  o.fillRect(0, 0, w, 170);
  for (const [a, b] of [
    [0, 230],
    [w, w - 230],
  ]) {
    o.fillStyle = grad(o, a, 0, b, 0, [0, "rgba(10,2,8,.42)"], [1, "rgba(10,2,8,0)"]);
    o.fillRect(0, 0, w, h);
  }
}
const outerWall = (o, x) => {
  marble(o, x, 0, 36, FLOOR, 9, { c: "#5d4750", d: "#2a1a22", l: "#7d6570", across: true });
  for (let y = 0; y < FLOOR; y += 70) {
    rect(o, x, y, 36, 2, "rgba(10,2,8,.6)");
    rect(o, x, y + 2, 36, 1, "rgba(255,230,200,.16)");
  }
  rect(o, x ? x : 34, 0, 2, FLOOR, "#c68a45");
};

/** The marble band over an open hall, with the name of the floor's myth in Greek. */
function frieze(o, xa, xb, name, cx, seed) {
  const w = xb - xa;
  marble(o, xa, 0, w, 62, seed, { c: "#8c7460", d: "#4e3a34", l: "#a98f76" });
  marble(o, xa, 62, w, 64, seed + 1, { c: "#e3d3b6", d: "#a98f6e" });
  rect(o, xa, 62, w, 2, "#fffaf0");
  rect(o, xa, 70, w, 1.2, "rgba(90,60,40,.4)");
  rect(o, xa, 124, w, 3, "rgba(50,20,20,.55)");
  const cut = { f: "'GFS Neohellenic'", a: "center", s: 15 };
  say(o, name, cx + 1, 109.5, 40, "rgba(255,255,250,.85)", cut);
  say(o, name, cx, 108, 40, "#6e4a33", cut);
}
/** Both the lift and the other rooms on the same floor use this slice of the wall. */
export function paintRoom(o, i, room) {
  o.beginPath();
  o.rect(0, 0, ROOM.w, ROOM.h);
  o.clip();
  wall(o, ROOM.w, ROOM.h, WALL[i], i * 13);
  if (room.lamp !== 0) light(o, room.lamp, 132, room.glow);
  room.still(o);
  if (room.lamp !== 0) lampAt(o, room.lamp);
}

/** One floor, standing still, seen from its upper left corner. A phone sees a bit of the shaft beside the room, and there the
 * planet has no dock: it stands in the band above. */
export function paintFloor(o, i, room, docks = true) {
  if (i === 8) return paintLast(o, room);
  const R = isRight(i);
  o.save();
  o.translate(roomLeft(i), 0);
  paintRoom(o, i, room);
  o.restore();
  outerWall(o, R ? WIDTH - 36 : 0);
  const xa = R ? 0 : SHAFT.x + SHAFT.half;
  const xb = R ? SHAFT.x - SHAFT.half : WIDTH;
  // dusk in the open hall, so that words can be read on the sky behind it
  o.save();
  o.beginPath();
  o.rect(xa, 62, xb - xa, ROOM.h - 62);
  o.clip();
  const c = (xa + xb) / 2 + (R ? 20 : -20);
  halo(o, c, 330, 420, i > 5 ? "8,12,18" : "22,5,16", 0.62, 1, 0.72);
  halo(o, c, 470, 420, i > 5 ? "8,12,18" : "22,5,16", 0.4, 1, 0.72);
  // it ends behind the column: beside the tower there is only sky
  paintRing(o, i, R ? [66, 24] : [WIDTH - 66, WIDTH - 24]);
  o.restore();
  frieze(o, xa, xb, GREEK[i], (xa + xb) / 2 + (R ? 30 : -30), i * 5);
  column(o, R ? 62 : WIDTH - 62, 126, ROOM.h, 82, R ? 1 : -1);
  slab(o, ROOM.h, i * 11);
  shaft(o, 0, FLOOR);
  if (docks) {
    o.save();
    o.beginPath();
    o.rect(SHAFT.x - SHAFT.half, 62, 2 * SHAFT.half, 240);
    o.clip();
    paintRing(o, i);
    o.restore();
    dock(o, DOCK.y);
  }
  frameOf(o, 0, FLOOR);
}
function paintLast(o, room) {
  o.save();
  o.beginPath();
  o.rect(36, 0, WIDTH - 72, ROOM.h);
  o.clip();
  o.translate(36, 0);
  wall(o, WIDTH - 72, ROOM.h, WALL[8], 104, { scroll: false });
  o.translate(-36, 0);
  room.still(o);
  o.restore();
  outerWall(o, 0);
  outerWall(o, WIDTH - 36);
  const [l, r] = [SHAFT.x - SHAFT.half, SHAFT.x + SHAFT.half];
  frieze(o, 36, l, GREEK[8], (36 + l) / 2, 36);
  frieze(o, r, WIDTH - 36, "ΚΝΩΣΙΩΝ", (r + WIDTH - 36) / 2, r);
  shaft(o, 0, 126);
  frameOf(o, 0, 126);
  box(o, l - 10, 120, r - l + 20, 12, 3, "#4b2a12");
  box(o, l - 10, 120, r - l + 20, 7, 3, "#e9b876");
  rect(o, l - 8, 121, r - l + 16, 1.6, "#fff2d0");
  rect(o, 0, ROOM.h, WIDTH, 64, "#1b0c13");
  let x = 0;
  for (const w of STONES) {
    marble(o, x + 1.5, ROOM.h + 1, w - 3, 62, x + 9, { c: "#d3c1a0", d: "#a38c6b", l: "#f6ead0" });
    rect(o, x + 1.5, ROOM.h + 1, w - 3, 2, "#fffaf0");
    x += w;
  }
  star(o, WIDTH / 2, ROOM.h + 32, 19, { light: "#8d6a48", mid: "#6e4a33", dark: "#4b2a1c" });
  rect(o, 0, ROOM.h + 62, WIDTH, 2, "#1b0c13");
}
/** The roof, where the page begins: two parapets and the gap above the shaft. */
export function paintRoof(o) {
  slab(o, ROOM.h, 5);
  for (const [a, b] of [
    [0, 560],
    [1040, WIDTH],
  ]) {
    const over = a ? 10 : 0;
    marble(o, a, 728, b - a, 52, a + 7, { c: "#dccbad", d: "#9c8365" });
    rect(o, a, 728, b - a, 2, "#fffaf0");
    marble(o, a - over, 716, b - a + 10, 14, a + 8, { c: "#f0e4cd", d: "#c5af8c" });
    rect(o, a - over, 730, b - a + 10, 3, "rgba(50,20,20,.45)");
    if (!a) continue; // words stand on the left one
    for (let x = a + 26; x < b - 50; x += 62) {
      o.save();
      o.beginPath();
      o.roundRect(x, 742, 40, 28, 3);
      o.clip();
      rect(o, x, 742, 40, 28, "rgba(70,40,30,.28)");
      rect(o, x, 742, 40, 2.4, "rgba(40,16,12,.5)");
      rect(o, x, 768, 40, 2, "rgba(255,255,250,.7)");
      o.restore();
    }
  }
  shaft(o, ROOM.h, FLOOR);
  frameOf(o, ROOM.h, FLOOR);
}
/** The first picture on a phone stands closer: the lift, and one stone on each side of it. They cover x 610 to 990. */
export function paintPhoneRoof(o) {
  paintRoof(o);
  for (const [x, w, seed] of [
    [610, 60.5, 81],
    [929.5, 60.5, 82],
  ]) {
    marble(o, x, 726, w, 54, seed, { c: "#dccbad", d: "#9c8365" });
    const a = x < SHAFT.x ? x : x - 5;
    marble(o, a, 715, w + 5, 12, seed + 4, { c: "#f0e4cd", d: "#c5af8c" });
    rect(o, a, 715, w + 5, 1.4, "#fffdf6");
    rect(o, a, 727, w + 5, 2.4, "rgba(50,20,20,.45)");
  }
}
/** What hangs under the last floor: steps, and the point of a plumb line. */
export function paintFoot(o) {
  [1600, 1180, 780, 420].forEach((v, k) => {
    marble(o, 800 - v / 2, k * 96, v, 96, 60 + k, { c: "#a58d74", d: "#4d3833", l: "#d9c5a4" });
    rect(o, 800 - v / 2, k * 96, v, 3, "rgba(255,246,224,.6)");
  });
  o.fillStyle = grad(o, 660, 0, 940, 0, [0, "#5b3315"], [0.3, "#ffe3a8"], [0.5, "#c98a45"], [1, "#3f2210"]);
  o.beginPath();
  o.moveTo(670, 384);
  o.lineTo(930, 384);
  o.quadraticCurveTo(930, 620, 800, 900);
  o.quadraticCurveTo(670, 620, 670, 384);
  o.fill();
  rect(o, 660, 384, 280, 26, "#8d5727");
  rect(o, 660, 384, 280, 4, "#ffe6b4");
}
