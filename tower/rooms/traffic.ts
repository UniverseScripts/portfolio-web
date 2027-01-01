// Floor 3: the post of Hermes. Every letter comes to one switch. The easy ones turn left to a small model that stands in
// the room, the hard ones go right to a big one. He wears a cap with wings, and here the switch does.
import { bez, clamp, keep, mix, part, poly, trail, type Point } from "../kit";
import { box, disc, grad, halo, line, lit, rect, TAU, type Pen } from "../pen";
import { feather } from "./architecture";
import { ROOM } from "../places";
import type { Room } from "./room";

const MAIN = bez([-30, 282], [90, 282], [190, 282], [268, 282], 12);
const LEFT: Point[] = [...bez([268, 282], [196, 300], [118, 340], [118, 452], 26), [118, 600]];
const RIGHT: Point[] = [...bez([268, 282], [352, 284], [470, 296], [470, 392], 26), [470, 450]];
export const TUBES = [MAIN, RIGHT, LEFT];
const WAYS = { left: trail([...MAIN, ...LEFT.slice(1)]), right: trail([...MAIN, ...RIGHT.slice(1)]) };
/** how far it is to the switch */
const SWITCH = trail(MAIN).L;
const SPEED = 250;
/** seconds between two letters */
const EVERY = 0.8;
/** The same nine letters, over and over. One of the easy ones goes right as well: the switch plays safe when it isn't sure. */
const letter = (n: number) => {
  const k = ((n % 9) + 9) % 9;
  const hard = k % 2 === 1;
  return { hard, right: hard || k === 4 };
};
/** The windows of the big model, and the screen of the small one. */
export const WINDOWS = Array.from({ length: 36 }, (_, k) => ({ i: k % 6, j: Math.floor(k / 6), x: 366 + (k % 6) * 42, y: 520 + Math.floor(k / 6) * 40 }));
export const SCREEN = { x: 60, y: 622, w: 116, h: 62 };

/** What lies over the letters: bands of bronze, and the light on the glass. */
function glass(o: Pen) {
  for (const points of TUBES) {
    o.save();
    o.translate(-5.9, -7.6);
    line(o, points, 5, "rgba(255,255,255,.34)");
    o.restore();
  }
  const [main, left, right] = [MAIN, LEFT, RIGHT].map(trail);
  for (const [tube, at, w] of [
    [main, 60, 54],
    [main, 190, 54],
    [left, 120, 54],
    [left, 230, 54],
    [left, left.L - 8, 62],
    [right, 110, 54],
    [right, right.L - 8, 62],
  ] as const) {
    const [x, y, turn] = tube.at(at);
    o.save();
    o.translate(x, y);
    o.rotate(turn);
    o.fillStyle = grad(o, 0, -w / 2, 0, w / 2, [0, "#8d5727"], [0.25, "#ffe6b4"], [0.55, "#c98a45"], [1, "#4b2a12"]);
    o.beginPath();
    o.roundRect(-9, -w / 2, 18, w, 3);
    o.fill();
    rect(o, -1, -w / 2, 2, w, "rgba(40,16,4,.5)");
    o.restore();
  }
}
function capsule(o: Pen, hard: boolean) {
  box(o, -21, -13, 42, 26, 11, "#1a1014");
  box(o, -20, -12, 40, 24, 10, hard ? "#e0532e" : "#3fae7a");
  box(o, -16, -9, 32, 5, 2.5, "rgba(255,255,255,.5)");
  for (const d of [-1, 1]) box(o, d * 15 - 4.5, -12.6, 9, 25.2, 3, "#eab63a");
}
function dial(o: Pen) {
  disc(o, 4, 9, 56, "rgba(0,0,0,.4)");
  disc(o, 0, 0, 54, "#4b2a12");
  disc(o, 0, 0, 51, grad(o, -50, -50, 50, 50, [0, "#ffe6b4"], [0.45, "#c98a45"], [1, "#6b3f1c"]));
  disc(o, 0, 0, 38, "#2a171f");
  disc(o, 0, 0, 35, "#1b232b");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.39;
    disc(o, Math.cos(a) * 44.5, Math.sin(a) * 44.5, 3.2, "#5b3315");
    disc(o, Math.cos(a) * 44.5 - 0.8, Math.sin(a) * 44.5 - 0.8, 1.3, "#ffe9b8");
  }
}
const ARROW: Point[] = [[-6, -24], [6, -24], [6, 10], [15, 10], [0, 32], [-15, 10], [-6, 10]]; // prettier-ignore
function cap(o: Pen) {
  o.fillStyle = grad(o, -46, 0, 46, 0, [0, "#8d5727"], [0.28, "#ffe6b4"], [0.55, "#c98a45"], [1, "#4b2a12"]);
  o.beginPath();
  o.moveTo(-42, -52);
  o.bezierCurveTo(-44, -98, 44, -98, 42, -52);
  o.fill();
  o.fillStyle = grad(o, -66, 0, 66, 0, [0, "#6b3f1c"], [0.3, "#f6cf8e"], [0.6, "#b0743a"], [1, "#3a1e0d"]);
  o.beginPath();
  o.ellipse(0, -52, 64, 10, 0, 0, 7);
  o.fill();
  o.strokeStyle = "rgba(255,240,205,.7)";
  o.lineWidth = 1.4;
  o.beginPath();
  o.ellipse(0, -53.5, 62, 8, 0, Math.PI, TAU);
  o.stroke();
  disc(o, 0, -87, 5, "#ffe6b4");
}

export const traffic: Room = {
  settles: 0.6,
  move(o, _, u) {
    const clock = u + 0.55;
    let [small, big] = [0, 0];
    o.save();
    o.beginPath();
    o.rect(5.6, 0, ROOM.w, ROOM.h);
    o.clip();
    for (let n = Math.floor(clock / EVERY); n > clock / EVERY - 9; n--) {
      const { hard, right } = letter(n);
      const way = right ? WAYS.right : WAYS.left;
      const at = (clock - n * EVERY) * SPEED;
      const late = (at - way.L) / SPEED;
      if (late > 0) {
        if (right) big = Math.max(big, Math.exp(-late / 1.1));
        else small = Math.max(small, Math.exp(-late / 0.5));
        continue;
      }
      const [x, y, turn] = way.at(at);
      o.save();
      o.translate(x, y);
      o.rotate(turn);
      keep(o, hard ? "hard letter" : "easy letter", { x: -23, y: -15, w: 46, h: 30 }, (c) => capsule(c, hard));
      o.restore();
    }
    o.restore();
    keep(o, "glass", { x: 0, y: 240, w: 510, h: 370 }, glass);

    // the switch turns before the next letter is there
    const arrived = (clock - SWITCH / SPEED) / EVERY;
    const last = Math.floor(arrived);
    const side = (n: number) => (letter(n).right ? -1 : 1);
    o.save();
    o.translate(268, 282);
    keep(o, "dial", { x: -58, y: -58, w: 120, h: 126 }, dial);
    o.save();
    o.rotate(0.66 * mix(side(last), side(last + 1), part(arrived - last, 0.42, 0.34, "inOut")));
    o.fillStyle = grad(o, -8, 0, 8, 0, [0, "#fff2bd"], [0.5, "#eab63a"], [1, "#8a5f0c"]);
    o.fill(poly(ARROW));
    o.restore();
    disc(o, 0, 0, 5, "#5b3315");
    const flap = 0.5 + 0.5 * Math.sin(u * 9);
    for (const d of [-1, 1]) {
      o.save();
      o.translate(d * 40, -62);
      o.scale(d, 1);
      o.rotate(-0.5 - flap * 0.24);
      keep(o, "wing of the cap", { x: -16, y: -46, w: 112, h: 92 }, (c) => {
        for (let j = 5; j >= 0; j--) feather(c, j * 4, j * 4.5, -0.34 + j * 0.16, 74 - j * 7, 15);
      });
      o.restore();
    }
    keep(o, "cap", { x: -68, y: -96, w: 136, h: 58 }, cap);
    o.restore();

    // whoever got a letter answers
    o.globalAlpha = small;
    box(o, SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 7, "#bef5cd");
    o.globalAlpha = 1;
    for (let i = 0; i < 4; i++)
      rect(o, 72, 634 + i * 11.5, 26 + 62 * Math.abs(Math.sin(i * 2.1 + Math.floor(u * 3) * 1.7)), 5, small > 0.4 ? "#1d7a54" : "#5fb890");
    lit(o, () => {
      halo(o, 118, 650, 130, "110,240,170", 0.34 * small);
      halo(o, 480, 640, 300, "255,150,90", 0.3 * big);
    });
    // its windows light up in five groups, so that it seems to think
    for (let group = 0; group < 5; group++) {
      o.globalAlpha = clamp(big * 1.35 - 0.28 * (0.5 + 0.5 * Math.sin(u * 3.1 + group * 2.4)));
      keep(o, `windows ${group}`, { x: 364, y: 518, w: 250, h: 238 }, (c) => {
        for (const { i, j, x, y } of WINDOWS) {
          if ((i * 7 + j * 5) % 5 !== group) continue;
          box(c, x, y, 33, 31, 4, `rgb(255,${168 + ((i * 31 + j * 17) % 50)},${90 + ((i * 13 + j * 29) % 50)})`);
          box(c, x + 4, y + 4, 25, 10, 3, "rgba(255,255,255,.42)");
        }
      });
    }
    o.globalAlpha = 1;
    disc(o, 590, 478, 7, big > 0.25 ? "#ffb060" : "#4a5866");
  },
};
