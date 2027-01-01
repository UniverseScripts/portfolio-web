// Floor 2: the tripods of Hephaestus. They roll out of his forge by themselves, find their places and plug themselves in.
// There is one for every service of llmops, the project that this floor tells about.
import { bez, clamp, keep, mix, part, trail, type Point } from "../kit";
import { box, disc, grad, halo, line, lit, pipe, rect, say, GOLD, INK, TAU, type Metal, type Pen } from "../pen";
import { GROUND, ROOM } from "../places";
import { CRATES } from "./crates";
import type { Room } from "./room";

/** The top of the step behind, on which every second one stands. */
export const STEP = 678;
/** The bar that gives them power. */
export const BAR = 326;
const SIZE = 0.9;
/** Where the stones of the forge's gate are: whatever rolls along the step passes behind them. */
const GATE = new Path2D("M-400 0 H900 V800 H-400Z M-140 778 V486 A124 124 0 0 1 108 486 H111 V778Z M-60 778 V420 A96 96 0 0 1 84 480 V778Z");

/** From left to right. The three on the step set off first. */
export const TRIPODS = CRATES.map(([name, colour, starts], i) => ({ name, colour, starts, x: 92 + i * 78, y: i % 2 ? STEP : GROUND }));
type Tripod = (typeof TRIPODS)[number];
/** Seconds until the last one has its power. */
const READY = 2;

const DIM: Metal = ["#c99c3c", "#94691a", "#4a300a"];
function wheel(o: Pen, x: number, r: number, turn: number, far = false) {
  o.save();
  o.translate(x, -r);
  o.rotate(turn);
  keep(o, far ? "wheel behind" : "wheel", { x: -r - 1, y: -r - 1, w: 2 * r + 2, h: 2 * r + 2 }, (c) => {
    const [rim, spoke] = far ? ["#a97c1e", "#a97c1e"] : ["#eab63a", "#ffe08a"];
    disc(c, 0, 0, r, "#5f3c08");
    disc(c, 0, 0, r - 1.2, rim);
    disc(c, 0, 0, r - 5, "#3a1420");
    for (let i = 0; i < 6; i++) {
      c.rotate(TAU / 6);
      rect(c, -1.5, 0, 3, r - 4, spoke);
    }
    disc(c, 0, 0, 4.6, "#ffe9a8");
    disc(c, 0, 0, 1.8, "#5f3c08");
  });
  o.restore();
}
/** Everything on a tripod that doesn't turn: legs, handles, the bowl, and the crate with its name. */
function body(o: Pen, { name, colour }: Tripod) {
  pipe(o, 0, -232, 0, -27, 8, DIM);
  for (const y of [-84, -150]) {
    const q = mix(45, 37, (-y - 30) / 200);
    pipe(o, -q, y, q, y, 5, GOLD);
  }
  line(o, [[-43, -84], [0, -118], [43, -84]], 3, "#b98a24"); // prettier-ignore
  for (const d of [-1, 1]) {
    pipe(o, d * 37, -236, d * 41, -30, 9, GOLD);
    o.fillStyle = "#eab63a";
    o.beginPath();
    o.ellipse(d * 41, -33, 7, 6, 0, 0, 7);
    o.fill();
    for (const [w, c, e] of [[7, "#8a5f0c", 0], [4, "#ffd969", 0.9]] as const) { // prettier-ignore
      o.lineWidth = w;
      o.strokeStyle = c;
      o.beginPath();
      o.arc(d * 41 - e, -277 - e, 17, 0, 7);
      o.stroke();
    }
  }
  box(o, -43, -318, 86, 70, 3, "#1c0a10");
  rect(o, -41, -316, 82, 66, colour);
  for (let i = 0; i < 10; i++) {
    rect(o, -37 + i * 7.7, -310, 3.8, 54, "rgba(255,255,255,.14)");
    rect(o, -33.2 + i * 7.7, -310, 3.2, 54, "rgba(0,0,0,.16)");
  }
  rect(o, -41, -316, 82, 2.4, "rgba(255,255,255,.6)");
  rect(o, -41, -253, 82, 3, "rgba(0,0,0,.4)");
  box(o, -40, -299, 80, 28, 2.5, "#fbf3df");
  const long = name.length > 7;
  say(o, name, 0, long ? -279 : -278.4, long ? 18.4 : 20.5, INK, { st: long ? "ultra-condensed" : "extra-condensed", a: "center", w: 750 });
  // the bowl stands in front of it
  o.fillStyle = grad(o, -52, 0, 52, 0, [0, "#7a520a"], [0.18, "#ffe9a0"], [0.34, "#f3c548"], [0.66, "#c8901c"], [1, "#5f3c08"]);
  o.beginPath();
  o.moveTo(-52, -258);
  o.bezierCurveTo(-52, -214, -26, -204, 0, -204);
  o.bezierCurveTo(26, -204, 52, -214, 52, -258);
  o.fill();
  rect(o, -55, -262, 110, 8, "#eab63a");
  rect(o, -55, -262, 110, 2, "#fff6d2");
  rect(o, -55, -255.4, 110, 1.6, "#6b4708");
  o.strokeStyle = "rgba(96,58,6,.65)";
  o.lineWidth = 1.6;
  o.beginPath();
  for (let i = -4; i <= 4; i++) {
    o.moveTo(i * 10 - 3.5, -234);
    o.lineTo(i * 10, -244);
    o.lineTo(i * 10 + 3.5, -234);
  }
  o.stroke();
}
function tripod(o: Pen, one: Tripod, t: number) {
  const since = t - one.starts;
  const x = mix(-120, one.x, part(since, 0, 1, "brake"));
  const stop = part(since, 0.78, 0.5);
  const turn = (x - one.x) / (16 * SIZE);
  o.save();
  o.translate(x, one.y);
  o.scale(SIZE, SIZE);
  o.fillStyle = "rgba(30,4,12,.38)";
  o.beginPath();
  o.ellipse(6, -2, 58, 7, 0, 0, 7);
  o.fill();
  // it stops so suddenly that it nods
  o.rotate(Math.sin(stop * Math.PI * 3) * (1 - stop) * 0.022);
  wheel(o, 0, 14, turn, true);
  keep(o, `tripod ${one.name}`, { x: -62, y: -322, w: 124, h: 322 }, (c) => body(c, one));
  for (const d of [-41, 41]) wheel(o, d, 16, turn);
  o.restore();
}
/** The cable falls out of the bar into the crate, and then the lamp turns green. */
function plug(o: Pen, { x, y, starts }: Tripod, t: number) {
  const top = y - 318 * SIZE;
  const q = part(t, starts + 0.84, 0.13, "in");
  if (q > 0) {
    const from: Point = [x, BAR + 24];
    const way = trail(bez(from, [x - 5, BAR + 44], [x + 7, top - 26], [x, top + 2], 14));
    line(o, way.upto(way.L * q), 4.5, "#2a0f18", "round");
    if (q === 1) box(o, x - 7, top - 5, 14, 7, 2, "#2a0f18");
  }
  const on = q === 1;
  lit(o, () => {
    halo(o, x, BAR + 11, 44, on ? "80,240,150" : "255,80,50", 0.55);
    if (on) halo(o, x, top + 30, 82, "255,200,120", 0.22);
  });
  disc(o, x, BAR + 11, 6.6, on ? "#62f2a6" : "#ff6a45");
  disc(o, x - 2, BAR + 9, 2, "rgba(255,255,255,.85)");
}
function all(o: Pen, t: number) {
  const [behind, front] = [TRIPODS.filter((one) => one.y === STEP), TRIPODS.filter((one) => one.y !== STEP)];
  o.save();
  if (t < READY) o.clip(GATE, "evenodd");
  behind.forEach((one) => tripod(o, one, t));
  o.restore();
  behind.forEach((one) => plug(o, one, t));
  front.forEach((one) => tripod(o, one, t));
  front.forEach((one) => plug(o, one, t));
}

export const services: Room = {
  settles: READY + 0.1,
  move(o, t, u) {
    lit(o, () => halo(o, 16, 610, 230, "255,150,60", 0.34 + 0.07 * Math.sin(u * 11) + 0.05 * Math.sin(u * 17.3)));
    if (t < READY) all(o, t);
    else keep(o, "tripods", { x: 0, y: BAR - 40, w: ROOM.w, h: GROUND - BAR + 42 }, (c) => all(c, READY));
    // now and then a request runs along the bar, and every lamp that it passes looks up
    const way = ((u * 0.17) % 1) * 1.7;
    if (t > READY && way < 1) {
      const x = mix(-30, ROOM.w + 30, way);
      lit(o, () => {
        halo(o, x, BAR, 58, "255,236,170", 0.75);
        for (const one of TRIPODS) halo(o, one.x, BAR + 11, 50, "120,255,180", 0.8 * clamp(1 - Math.abs(one.x - x) / 60));
      });
    }
    // sparks
    for (let i = 0; i < 9; i++) {
      const q = (u * (0.3 + i * 0.031) + i * 0.37) % 1;
      const x = 6 + ((i * 29) % 62) + Math.sin(i * 9 + q * 6) * 9 + q * 26;
      disc(o, x, 668 - q * 250, 2.3 * (1 - q) + 0.5, `rgba(255,${180 + i * 7},90,${1 - q * q})`);
    }
  },
};
