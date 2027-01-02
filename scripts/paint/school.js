// The school room on the About page: a wall in the evening, sunlight that falls in through a door, and in it the shadow
// of Athena. The statue that stood in the Parthenon is lost, so nobody knows its face. The tablets in front of the wall
// are built by the page, because what is written on them has to be real text. Here are their frame and their rings.
import { random, poly } from "../../tower/kit";
import { box, BRONZE, disc, GOLD, grad, halo, line, pipe, rect, soft, softly, TAU, WOOD } from "../../tower/pen";
import { marble, wood } from "./materials";

/** The wall stands on the floor: the page shows as much of its upper end as it needs. The tablets stand on the bench. */
export const WALL_BOX = { x: 0, y: 0, w: 1600, h: 1500 };
const FLOOR_Y = 1424;
export const BENCH_Y = 1356;
/** Light and shadow, laid over the wall. The tablets begin where her hand is: `hand` units below the upper edge. */
export const SUN_BOX = { x: 560, y: 0, w: 1040, h: 800, hand: 384 };
/** A frame that the page stretches: the edges may grow, the corners not. */
export const TABLET = { size: 360, edge: 44 };

/** One bent line: a start, and then three points for every piece of it. */
const curve = ([x, y], ...pieces) => {
  const p = new Path2D();
  p.moveTo(x, y);
  for (const [a, b, c] of pieces) p.bezierCurveTo(...a, ...b, ...c);
  return p;
};

/** Old plaster, with the brush still in it. */
function plaster(o, w, h) {
  const r = random(61);
  o.fillStyle = grad(o, 0, 0, 0, h, [0, "#4a2230"], [0.35, "#743c3e"], [0.8, "#8a4a42"], [1, "#6b3535"]);
  o.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++)
    halo(o, r() * w, r() * h, 40 + r() * 170, r() < 0.5 ? "255,206,170" : "30,4,20", 0.03 + r() * 0.06, 1, 0.4 + r() * 0.6);
  for (let i = 0; i < 900; i++) {
    const x = r() * w,
      y = r() * h,
      e = 14 + r() * 70;
    o.strokeStyle = r() < 0.5 ? `rgba(255,214,180,${0.02 + r() * 0.04})` : `rgba(40,8,20,${0.03 + r() * 0.05})`;
    o.lineWidth = 1 + r() * 5;
    o.beginPath();
    o.moveTo(x, y);
    o.quadraticCurveTo(x + e * 0.5, y + (r() - 0.5) * 20, x + e, y + (r() - 0.5) * 14);
    o.stroke();
  }
  for (let i = 0; i < 3200; i++) {
    o.fillStyle = r() < 0.5 ? "rgba(255,230,200,.06)" : "rgba(20,2,10,.1)";
    o.fillRect(r() * w, r() * h, 1 + r() * 1.8, 1 + r() * 1.8);
  }
  // cracks
  for (const [x, y, n, dir] of [
    [110, 640, 9, 1],
    [1496, 300, 12, -1],
    [300, 180, 8, -1],
    [1180, 90, 7, 1],
  ]) {
    const p = [[x, y]];
    for (let i = 0; i < n; i++) p.push([p.at(-1)[0] + dir * (4 + r() * 16), p.at(-1)[1] + 8 + r() * 22]);
    line(o, p, 1.5, "rgba(30,6,16,.6)", "round");
    line(o, p.map(([a, b]) => [a + 1.2, b + 1]), 1, "rgba(255,214,180,.3)", "round");
  }
}
const peg = (o, x, y) => {
  disc(o, x + 3, y + 5, 8, "rgba(20,2,10,.45)");
  disc(o, x, y, 7.5, "#3c1e0e");
  disc(o, x, y, 6, grad(o, x - 5, y - 6, x + 5, y + 6, [0, BRONZE[0]], [0.5, BRONZE[1]], [1, BRONZE[2]]));
};

/** A lyre with seven strings. Its body is a tortoise shell, so that is all one sees of an animal here. */
function lyre(o, x, y, k = 1) {
  o.save();
  o.translate(x, y);
  o.scale(k, k);
  const arm = (s) => curve([s * 30, 176], [[s * 86, 150], [s * 84, 74], [s * 56, 30]], [[s * 46, 16], [s * 48, 2], [s * 58, -12]]);
  const all = (c) => {
    c.beginPath();
    c.ellipse(0, 208, 66, 58, 0, 0, TAU);
    c.fill();
    c.lineWidth += 15;
    for (const s of [-1, 1]) c.stroke(arm(s));
    c.lineWidth -= 15;
  };
  softly(o, all, 0.6, 26);
  line(o, [[0, -60], [-30, 8]], 2.4, "#2a140e");
  line(o, [[0, -60], [30, 8]], 2.4, "#2a140e");
  for (const s of [-1, 1]) {
    o.lineCap = "round";
    for (const [w, c] of [[17, "#3a1c0c"], [14, "#8a5526"], [7, "#c98d4b"], [2.4, "#f0c98c"]]) {
      o.save();
      o.translate(w < 9 ? -s * 1.6 : 0, w < 9 ? -1.5 : 0);
      o.strokeStyle = c;
      o.lineWidth = w;
      o.stroke(arm(s));
      o.restore();
    }
  }
  pipe(o, -72, 8, 72, 8, 13, WOOD);
  for (const s of [-1, 1]) disc(o, s * 73, 8, 8, grad(o, 0, 0, 0, 16, [0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]));
  // the shell
  const g = o.createRadialGradient(-20, 186, 6, 0, 208, 72);
  for (const [at, c] of [[0, "#d9a25c"], [0.45, "#9c6430"], [1, "#4b260f"]]) g.addColorStop(at, c);
  o.fillStyle = g;
  o.beginPath();
  o.ellipse(0, 208, 66, 58, 0, 0, TAU);
  o.fill();
  o.save();
  o.clip();
  for (const [a, b, r] of [[0, 196, 24], [-44, 190, 22], [44, 190, 22], [-24, 232, 21], [24, 232, 21], [0, 160, 20], [-58, 226, 18], [58, 226, 18]]) {
    const hex = Array.from({ length: 6 }, (_, i) => [a + Math.cos((i / 6) * TAU) * r, b + Math.sin((i / 6) * TAU) * r * 0.9]);
    o.strokeStyle = "rgba(40,16,4,.75)";
    o.lineWidth = 3;
    o.stroke(poly(hex));
    o.strokeStyle = "rgba(255,214,150,.28)";
    o.lineWidth = 1.2;
    o.stroke(poly(hex.map(([u, v]) => [a + (u - a) * 0.86 - 0.6, b + (v - b) * 0.86 - 0.8])));
  }
  o.restore();
  o.strokeStyle = "rgba(255,226,170,.5)";
  o.lineWidth = 1.6;
  o.beginPath();
  o.ellipse(0, 208, 64, 56, 0, Math.PI * 1.05, Math.PI * 1.72);
  o.stroke();
  box(o, -26, 190, 52, 7, 3, "#f2dcb0");
  rect(o, -26, 196, 52, 2, "rgba(30,10,4,.6)");
  for (let i = -3; i <= 3; i++) {
    line(o, [[i * 8.4 + 1.4, 12], [i * 6.6 + 1.4, 192]], 1.5, "rgba(30,8,4,.5)");
    line(o, [[i * 8.4, 12], [i * 6.6, 192]], 1.3, "#ffe9bd");
  }
  o.restore();
  peg(o, x, y - 62 * k);
}
/** The end of a scroll: a few turns of papyrus round its stick. */
const scrollEnd = (o, x, y, r, c = "#ead2a0") => {
  disc(o, x, y, r, "#6b4320");
  disc(o, x, y, r - 1.2, c);
  for (let i = 0; i < 3; i++) {
    o.strokeStyle = "rgba(110,70,30,.55)";
    o.lineWidth = 1.2;
    o.beginPath();
    o.arc(x + 0.5, y + 0.5, r * (0.78 - i * 0.2), i, i + 5.4);
    o.stroke();
  }
  disc(o, x, y, r * 0.2, "#4b2a12");
};
/** A bucket full of scrolls, each with its title on a little tag. */
function bucket(o, x, y, w = 150, h = 130) {
  const r = random(17);
  softly(o, (c) => c.fill(poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.44, y], [x - w * 0.44, y]])), 0.6, 30);
  halo(o, x + 16, y, w * 0.72, "20,2,10", 0.7, 1, 0.16);
  const rolls = [[-46, 88, 13], [-20, 118, 14], [8, 96, 15], [34, 126, 13], [52, 84, 12], [-4, 66, 15], [-34, 58, 13], [28, 62, 14]];
  for (const [dx, up, rr] of rolls) {
    const tilt = dx * 0.16,
      xx = x + dx + tilt,
      top = y - h - up + 34;
    o.fillStyle = grad(o, xx - rr, 0, xx + rr, 0, [0, "#a87b42"], [0.3, "#f2ddb0"], [0.62, "#dcbc82"], [1, "#8a5c2c"]);
    o.fill(poly([[xx - rr, top], [xx + rr, top], [x + dx * 0.8 + rr, y - h + 40], [x + dx * 0.8 - rr, y - h + 40]]));
    o.save();
    o.translate(xx, top);
    o.scale(1, 0.42);
    scrollEnd(o, 0, 0, rr, r() < 0.5 ? "#f0dcae" : "#e2c48c");
    o.restore();
  }
  for (const [dx, up, c] of [[-38, 104, "#a8321f"], [18, 132, "#1d6a72"], [44, 92, "#c98a1b"]]) {
    line(o, [[x + dx, y - h - up + 50], [x + dx - 6, y - h - up + 66]], 1.2, "#3a1c0c");
    o.save();
    o.translate(x + dx - 7, y - h - up + 66);
    o.rotate(0.12 - dx * 0.004);
    box(o, -5, 0, 11, 26, 1.5, c);
    rect(o, -5, 0, 11, 1.2, "rgba(255,255,255,.4)");
    o.restore();
  }
  const body = poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.44, y], [x - w * 0.44, y]]);
  o.fillStyle = grad(o, x - w / 2, 0, x + w / 2, 0, [0, "#3f2110"], [0.24, "#b9803f"], [0.5, "#8f5b2a"], [0.82, "#6b3f1b"], [1, "#2c1408"]);
  o.fill(body);
  o.save();
  o.clip(body);
  for (let i = -4; i <= 4; i++) line(o, [[x + i * w * 0.115, y - h], [x + i * w * 0.101, y]], 1.6, "rgba(30,10,2,.45)");
  for (const t of [0.12, 0.84]) {
    rect(o, x - w / 2, y - h + h * t - 7, w, 14, grad(o, x - w / 2, 0, x + w / 2, 0, [0, "#4b2810"], [0.24, "#ffe3a8"], [0.5, "#c98a45"], [1, "#3f2210"]));
    rect(o, x - w / 2, y - h + h * t + 6, w, 2, "rgba(20,4,0,.55)");
  }
  o.restore();
  o.strokeStyle = "#2c1408";
  o.lineWidth = 2;
  o.stroke(body);
}
/** A board on two brackets, and on it a few books of the time: scrolls that lie on top of each other. */
function shelf(o, x, y, w) {
  const r = random(5);
  for (const a of [x + 20, x + w - 20]) {
    o.fillStyle = "rgba(20,2,10,.4)";
    o.fill(poly([[a + 4, y + 20], [a + 22, y + 20], [a + 22, y + 88], [a + 6, y + 88]]));
    o.fillStyle = grad(o, a - 8, 0, a + 8, 0, [0, "#e8bd80"], [0.5, "#a8702f"], [1, "#5b3313"]);
    o.fill(poly([[a - 8, y + 14], [a + 8, y + 14], [a + 8, y + 80], [a, y + 90], [a - 8, y + 80]]));
    for (const d of [30, 68]) disc(o, a, y + d, 2.6, "#3a1c0c");
  }
  soft(o, x, y, w, 18, 0.55, 26);
  const rows = [
    [0, 5],
    [1, 4],
    [2, 2],
  ];
  const e = w / 10.6;
  for (const [up, n] of rows)
    for (let i = 0; i < n; i++) {
      const rr = e * (0.92 + r() * 0.1);
      const at = x + w / 2 + (i - (n - 1) / 2) * e * 2.04 + (up === 2 ? -e : 0);
      const low = y - e - up * e * 1.76;
      scrollEnd(o, at, low, rr, ["#ead2a0", "#dcbc82", "#f2e0b6"][(i + up) % 3]);
      if ((i + up * 2) % 4 === 1) {
        line(o, [[at, low], [at + 1, low + 13]], 1.3, "#3a1c0c");
        box(o, at - 5, low + 13, 12, 24, 1.5, ["#1d6a72", "#a8321f", "#c98a1b"][(i + up) % 3]);
        rect(o, at - 5, low + 13, 12, 1.2, "rgba(255,255,255,.4)");
      }
    }
  wood(o, x, y, w, 17, 9);
}
/** A clay jar for water or oil, with the black glaze that Athens sold all over the sea. */
function amphora(o, x, y, h) {
  const k = h / 300;
  o.save();
  o.translate(x, y);
  halo(o, 14, 0, 96 * k, "20,2,10", 0.8, 1, 0.16);
  o.scale(k, k);
  const side = (s) => [
    [[s * 26, -292], [s * 27, -270], [s * 21, -240]],
    [[s * 20, -214], [s * 62, -206], [s * 76, -158]],
    [[s * 86, -112], [s * 56, -52], [s * 27, -20]],
    [[s * 24, -14], [s * 38, -8], [s * 39, 0]],
  ];
  const right = side(1),
    left = side(-1);
  const body = new Path2D();
  body.moveTo(-34, -300);
  body.lineTo(34, -300);
  for (const [a, b, c] of right) body.bezierCurveTo(...a, ...b, ...c);
  body.lineTo(-39, 0);
  // and the other side from the foot up to the rim
  const points = [[-34, -300], ...left.flat()];
  for (let i = points.length - 1; i > 0; i -= 3) body.bezierCurveTo(...points[i - 1], ...points[i - 2], ...points[i - 3]);
  body.closePath();
  softly(o, (c) => c.fill(body), 0.5, 22);
  const handle = (s) => curve([s * 24, -262], [[s * 78, -276], [s * 78, -226], [s * 66, -184]]);
  for (const s of [-1, 1])
    for (const [w, c] of [[15, "#2a0f0a"], [12, "#201318"], [4, s < 0 ? "#6b4a46" : "#3c2629"]]) {
      o.strokeStyle = c;
      o.lineWidth = w;
      o.lineCap = "round";
      o.stroke(handle(s));
    }
  o.save();
  o.clip(body);
  const clay = ["#e9935a", "#c8642f", "#7c3014", "#45160a"];
  rect(o, -100, -310, 200, 320, grad(o, -84, 0, 84, 0, [0, clay[2]], [0.2, clay[0]], [0.5, clay[1]], [0.84, clay[2]], [1, clay[3]]));
  const glaze = (a, b) => rect(o, -100, a, 200, b - a, grad(o, -84, 0, 84, 0, [0, "#1c1014"], [0.2, "#56404a"], [0.34, "#2a1a20"], [1, "#120a0d"]));
  glaze(-310, -236);
  glaze(-120, -104);
  glaze(-62, 6);
  for (const a of [-206, -126, -98, -68]) rect(o, -100, a, 200, 2.6, "#2a1410");
  const keyed = [];
  for (let i = -5; i < 5; i++) keyed.push([i * 20, -152], [i * 20, -172], [i * 20 + 15, -172], [i * 20 + 15, -159], [i * 20 + 7, -159], [i * 20 + 7, -165], [i * 20 + 7, -152]);
  line(o, keyed, 3.4, "#2a1410", "square");
  o.fillStyle = "#2a1410";
  for (let i = -6; i <= 6; i++) o.fill(poly([[i * 14 - 5, -206], [i * 14 + 5, -206], [i * 14, -186]]));
  o.fillStyle = grad(o, -60, 0, -28, 0, [0, "rgba(255,236,206,0)"], [0.5, "rgba(255,236,206,.34)"], [1, "rgba(255,236,206,0)"]);
  o.fillRect(-60, -230, 32, 220);
  o.restore();
  box(o, -38, -304, 76, 10, 3, grad(o, -38, 0, 38, 0, [0, "#2a1a20"], [0.25, "#6b525a"], [0.5, "#2a1a20"], [1, "#120a0d"]));
  o.restore();
}
/** The long bench on which the pupils sat. Now it carries the tablets. */
function bench(o, x0, x1, y) {
  halo(o, (x0 + x1) / 2 + 20, FLOOR_Y + 30, (x1 - x0) * 0.58, "16,2,8", 0.75, 1, 0.05);
  // its shadow on the wall
  o.fillStyle = grad(o, 0, y + 20, 0, FLOOR_Y, [0, "rgba(16,0,8,.62)"], [1, "rgba(16,0,8,.3)"]);
  o.fillRect(x0 + 16, y + 20, x1 - x0 - 8, FLOOR_Y - y - 20);
  for (const x of [x0 + 66, (x0 + x1) / 2 - 24, x1 - 114]) {
    const low = FLOOR_Y + 26;
    halo(o, x + 30, low, 54, "10,0,6", 0.95, 1, 0.2);
    o.save();
    o.translate(x + 48, y + 20);
    o.rotate(Math.PI / 2);
    wood(o, 0, 0, low - y - 20, 48, x);
    o.restore();
    o.fillStyle = grad(o, 0, y + 20, 0, low, [0, "rgba(20,4,8,.72)"], [0.5, "rgba(20,4,8,.16)"], [1, "rgba(20,4,8,.3)"]);
    o.fillRect(x, y + 20, 48, low - y - 20);
  }
  wood(o, x0, y, x1 - x0, 28, 71);
  rect(o, x0, y, x1 - x0, 2.4, "rgba(255,236,190,.8)");
  for (const x of [x0 + 82, x0 + 98, x1 - 98, x1 - 82, (x0 + x1) / 2 - 8, (x0 + x1) / 2 + 8]) disc(o, x, y + 14, 3, "#3a1c0c");
}
export function stylus(o, x, y, l, turn = 0) {
  o.save();
  o.translate(x, y);
  o.rotate(turn);
  box(o, 2, 5, l, 7, 3, "rgba(20,4,0,.45)");
  o.fillStyle = grad(o, 0, -5, 0, 6, [0, GOLD[0]], [0.45, GOLD[1]], [1, GOLD[2]]);
  o.fill(poly([[0, 0], [l * 0.16, -3.6], [l * 0.84, -4.6], [l * 0.88, -8], [l, -9], [l, 9], [l * 0.88, 8], [l * 0.84, 4.6], [l * 0.16, 3.6]]));
  for (const t of [0.2, 0.225, 0.8]) rect(o, l * t, -5, 3, 10, "rgba(90,50,0,.6)");
  o.restore();
}
export function paintSchoolWall(o) {
  const { w, h } = WALL_BOX;
  plaster(o, w, FLOOR_Y);
  // the lower wall is painted in the red of Knossos, and worn where children leaned on it
  const y = FLOOR_Y - 236,
    r = random(8);
  o.fillStyle = grad(o, 0, y, 0, FLOOR_Y, [0, "#7c1f1b"], [0.5, "#651513"], [1, "#3f0a0e"]);
  o.fillRect(0, y, w, 236);
  for (let i = 0; i < 90; i++) halo(o, r() * w, y + r() * 236, 20 + r() * 90, r() < 0.45 ? "255,170,120" : "20,0,6", 0.05 + r() * 0.07, 1, 0.5);
  for (const [a, b, c] of [[y - 13, 9, "#e2b877"], [y - 2, 2.4, "#2b0a10"], [y + 16, 3, "#e2b877"]]) rect(o, 0, a, w, b, c);
  rect(o, 0, y - 13, w, 1.4, "rgba(255,246,220,.7)");
  for (let i = 0; i < 260; i++) rect(o, r() * w, y - 13 + r() * 9, 2 + r() * 14, 1.5, "rgba(90,40,30,.3)");
  // the floor: flagstones
  rect(o, 0, FLOOR_Y, w, h - FLOOR_Y, "#2a1119");
  let x = -40;
  for (let i = 0; x < w; i++) {
    const e = 190 + r() * 150;
    marble(o, x + 2, FLOOR_Y + 2, e - 4, h - FLOOR_Y, 90 + i, { c: "#6d4a46", l: "#a4786a", d: "#3b2026" });
    x += e;
  }
  rect(o, 0, FLOOR_Y, w, 3, "rgba(255,214,180,.28)");
  o.fillStyle = grad(o, 0, FLOOR_Y - 60, 0, FLOOR_Y, [0, "rgba(16,0,8,0)"], [1, "rgba(16,0,8,.5)"]);
  o.fillRect(0, FLOOR_Y - 60, w, 60);

  lyre(o, 94, 846, 0.98);
  shelf(o, 1434, 1030, 150);
  bucket(o, 92, FLOOR_Y + 32, 138, 116);
  amphora(o, 1512, FLOOR_Y + 36, 262);
  bench(o, 158, 1442, BENCH_Y);
  // dusk in the corners
  for (const [a, b] of [[0, 300], [w, w - 300]]) {
    o.fillStyle = grad(o, a, 0, b, 0, [0, "rgba(18,2,12,.55)"], [1, "rgba(18,2,12,0)"]);
    o.fillRect(0, 0, w, h);
  }
}

/** Athena as the shadow shows her: helmet pushed back, its crest, the spear on her shoulder, the shield at her side, and on
 * her outstretched hand the small goddess of victory. The middle of her head is the origin; she looks to the left. */
function athena(o) {
  const fill = (...curves) => {
    const p = new Path2D();
    curves.forEach(([cmd, ...a]) => p[cmd](...a));
    o.fill(p);
  };
  const [M, L, Q, C] = ["moveTo", "lineTo", "quadraticCurveTo", "bezierCurveTo"];
  // face, neck, chest
  fill(
    [M, -60, -46],
    [Q, -66, -26, -70, -8],
    [Q, -80, 12, -93, 27],
    [Q, -95, 34, -78, 37],
    [Q, -84, 44, -84, 48],
    [Q, -84, 52, -77, 53],
    [Q, -84, 57, -82, 63],
    [Q, -80, 68, -73, 69],
    [Q, -80, 79, -76, 89],
    [Q, -70, 102, -52, 100],
    [Q, -36, 98, -22, 84],
    [Q, -18, 112, -28, 138],
    [Q, -44, 158, -104, 167],
    [Q, -140, 175, -150, 222],
    [L, -170, 560],
    [L, 190, 560],
    [L, 166, 232],
    [Q, 158, 178, 116, 166],
    [Q, 62, 154, 50, 124],
    [L, 56, 20],
    [L, 20, -60],
  );
  // hair that falls on her shoulder
  fill([M, 40, 10], [Q, 74, 22, 66, 44], [Q, 84, 54, 72, 76], [Q, 92, 86, 80, 108], [Q, 98, 118, 88, 140], [Q, 104, 152, 90, 172], [C, 70, 180, 58, 150, 40, 120]);
  // the helmet, pushed back: what usually protects the face now points to the sky
  fill(
    [M, -52, -40],
    [Q, -80, -44, -112, -66],
    [Q, -118, -74, -104, -82],
    [Q, -92, -130, -30, -148],
    [C, 40, -160, 96, -118, 100, -50],
    [Q, 102, -14, 126, 16],
    [Q, 96, 22, 66, 20],
    [Q, 52, -10, 30, -22],
    [Q, -10, -44, -52, -40],
  );
  // its crest: horsehair in a long arch
  fill(
    [M, -84, -150],
    [C, -66, -212, 24, -232, 92, -196],
    [C, 168, -152, 178, -62, 176, 20],
    [C, 176, 80, 196, 124, 214, 160],
    [C, 172, 150, 148, 104, 142, 50],
    [C, 138, -30, 128, -96, 74, -134],
    [C, 26, -166, -30, -160, -62, -138],
  );
  o.save();
  o.globalCompositeOperation = "destination-out";
  // light between the crest and the helmet, and through its hair
  o.lineWidth = 5;
  o.lineCap = "round";
  o.stroke(curve([-50, -147], [[10, -172], [78, -146], [108, -84]], [[116, -62], [118, -40], [120, -22]]));
  o.globalCompositeOperation = "source-over";
  o.restore();
  // the arm, and the hand that carries Nike
  fill([M, -96, 170], [C, -150, 184, -190, 210, -232, 218], [Q, -286, 218, -318, 211], [Q, -334, 213, -322, 226], [Q, -286, 246, -236, 256], [C, -190, 268, -150, 300, -130, 330]);
  // she stands on a column
  fill([M, -322, 232], [L, -250, 238], [L, -254, 254], [L, -262, 258], [L, -258, 560], [L, -314, 560], [L, -310, 258], [L, -318, 252]);
  nike(o, -288, 216);
  // the spear
  o.save();
  o.translate(232, -262);
  o.rotate(0.05);
  o.fillRect(-5, 60, 10, 900);
  fill([M, 0, -46], [Q, 15, 6, 12, 32], [Q, 6, 54, 5, 66], [L, -5, 66], [Q, -6, 54, -12, 32], [Q, -15, 6, 0, -46]);
  o.fillRect(-9, 64, 18, 8);
  o.restore();
  // the shield
  o.beginPath();
  o.arc(360, 372, 200, 0, TAU);
  o.fill();
}
/** The goddess of victory, about to put a wreath on somebody: she leans forward, her wings are still up. Her feet are the
 * place, and she looks to the left. */
function nike(o, x, y) {
  o.save();
  o.translate(x, y);
  o.scale(1.06, 1.06);
  const shape = (...args) => o.fill(curve(...args));
  // the dress, with a fold that the wind carries behind her
  shape(
    [-17, -140],
    [[-25, -128], [-24, -114], [-14, -102]],
    [[-20, -84], [-27, -62], [-22, -44]],
    [[-20, -26], [-22, -10], [-27, 3]],
    [[-14, 7], [0, 6], [8, 3]],
    [[18, 6], [34, 4], [46, -4]],
    [[30, -12], [25, -32], [20, -56]],
    [[16, -78], [10, -94], [4, -104]],
    [[6, -120], [4, -136], [-4, -142]],
  );
  // head, and her hair in a knot
  o.beginPath();
  o.ellipse(-16, -158, 9, 11, 0.16, 0, TAU);
  o.fill();
  shape([-25, -160], [[-30, -156], [-30, -153], [-25, -152]], [[-20, -152], [-20, -160], [-25, -160]]);
  disc(o, -4, -165, 6.5, o.fillStyle);
  o.fillRect(-16, -150, 9, 14);
  // two wings, one behind the other
  shape(
    [-2, -134],
    [[10, -164], [34, -190], [70, -210]],
    [[74, -192], [72, -180], [66, -170]],
    [[70, -158], [64, -146], [57, -141]],
    [[58, -128], [48, -118], [41, -116]],
    [[36, -104], [20, -104], [4, -112]],
  );
  shape([-6, -140], [[-4, -172], [8, -204], [30, -228]], [[40, -212], [40, -204], [36, -196]], [[24, -184], [10, -168], [2, -144]]);
  // both arms reach out with the wreath
  o.strokeStyle = o.fillStyle;
  o.lineCap = "round";
  o.lineWidth = 6.5;
  o.stroke(curve([-16, -132], [[-30, -126], [-44, -130], [-56, -138]]));
  o.lineWidth = 5.5;
  o.beginPath();
  o.ellipse(-71, -143, 13, 15, 0.3, 0, TAU);
  o.stroke();
  o.restore();
}
const DOOR = [
  [690, 34],
  [1392, 20],
  [1562, 800],
  [838, 800],
];
export function paintSun(o) {
  const layer = (paint, blur) => {
    const c = Object.assign(document.createElement("canvas"), { width: o.canvas.width, height: o.canvas.height });
    const s = c.getContext("2d");
    s.setTransform(o.getTransform());
    s.filter = blur ? `blur(${blur * o.getTransform().a}px)` : "none";
    paint(s);
    return c;
  };
  const put = (to, c, how, k = 1) => {
    to.save();
    to.setTransform(1, 0, 0, 1, 0, 0);
    to.globalCompositeOperation = how;
    to.globalAlpha = k;
    to.drawImage(c, 0, 0);
    to.restore();
  };
  const figure = (blur) =>
    layer((s) => {
      s.translate(1092, SUN_BOX.hand - 6 - 218 * 0.72);
      s.scale(0.72, 0.72);
      s.fillStyle = "#000";
      athena(s);
    }, blur);
  // the light, with the shadow taken out of it: sharp where she's close to the wall, soft further up
  const sun = layer((s) => {
    s.fillStyle = grad(s, 700, 0, 1200, 800, [0, "#ffc27a"], [0.35, "#ffd694"], [0.7, "#ffb466"], [1, "#f08a48"]);
    s.fill(poly(DOOR));
  }, 5);
  const s = sun.getContext("2d");
  put(s, figure(2.2), "destination-out", 0.93);
  put(s, figure(9), "destination-out", 0.3);
  // it grows weaker towards the floor
  s.setTransform(o.getTransform());
  s.filter = "none";
  s.globalCompositeOperation = "destination-in";
  s.fillStyle = grad(s, 0, 0, 0, SUN_BOX.h, [0, "rgba(0,0,0,.84)"], [0.5, "rgba(0,0,0,.88)"], [0.72, "rgba(0,0,0,.6)"], [1, "rgba(0,0,0,0)"]);
  s.fillRect(SUN_BOX.x, 0, SUN_BOX.w, SUN_BOX.h);
  // what comes back from the lit wall
  halo(o, 1100, 330, 500, "255,150,90", 0.2, 1, 0.66);
  put(o, sun, "source-over");
}

/** A frame of four strips of wood, cut at an angle at the corners, and in it a hollow filled with wax. */
export function paintTablet(o) {
  const { size: s, edge: e } = TABLET,
    r = random(44);
  const strip = (turn, seed) => {
    o.save();
    o.translate(s / 2, s / 2);
    o.rotate(turn);
    o.translate(-s / 2, -s / 2);
    o.clip(poly([[0, 0], [s, 0], [s - e, e], [e, e]]));
    wood(o, -4, 0, s + 8, e + 2, seed);
    o.restore();
  };
  box(o, 0, 0, s, s, 7, "#3c1f0c");
  o.save();
  o.beginPath();
  o.roundRect(0, 0, s, s, 7);
  o.clip();
  [0, 1, 2, 3].forEach((i) => strip((i * Math.PI) / 2, 31 + i));
  // light from above: the lower strip and the right one are darker
  o.fillStyle = "rgba(48,18,4,.34)";
  o.fill(poly([[0, s], [s, s], [s - e, s - e], [e, s - e]]));
  o.fillStyle = "rgba(48,18,4,.2)";
  o.fill(poly([[s, 0], [s, s], [s - e, s - e], [s - e, e]]));
  for (const [a, b, c, d] of [[0, 0, e, e], [s, 0, s - e, e], [0, s, e, s - e], [s, s, s - e, s - e]]) {
    line(o, [[a, b], [c, d]], 2, "rgba(40,16,4,.75)");
    line(o, [[a + 1.5, b], [c + 1.5, d]], 0.9, "rgba(255,226,170,.35)");
  }
  rect(o, 0, 0, s, 2, "rgba(255,240,205,.85)");
  rect(o, 0, 0, 2, s, "rgba(255,240,205,.4)");
  rect(o, 0, s - 3, s, 3, "rgba(30,8,0,.6)");
  o.restore();
  for (const x of [e * 0.5, s - e * 0.5])
    for (const y of [e * 0.5, s - e * 0.5]) {
      disc(o, x + 1, y + 1.6, 5.4, "rgba(30,8,0,.6)");
      disc(o, x, y, 5, grad(o, x - 4, y - 5, x + 4, y + 5, [0, "#fff0c4"], [0.45, "#d49a4a"], [1, "#6a3c12"]));
    }
  // the wax: black, a little shiny, with traces of what stood there before
  const i = e - 3,
    w = s - 2 * i;
  box(o, i, i, w, w, 3, "#120a0c");
  o.save();
  o.beginPath();
  o.roundRect(i + 1, i + 1, w - 2, w - 2, 3);
  o.clip();
  o.fillStyle = grad(o, i, i, s - i, s - i, [0, "#332426"], [0.45, "#271a1d"], [1, "#1f1417"]);
  o.fillRect(i, i, w, w);
  for (let n = 0; n < 26; n++) halo(o, i + r() * w, i + r() * w, 20 + r() * 70, r() < 0.5 ? "255,220,190" : "0,0,0", 0.02 + r() * 0.035, 1.6, 0.6);
  for (let n = 0; n < 46; n++) {
    const x = i + r() * w,
      y = i + r() * w,
      l = 8 + r() * 34;
    line(o, [[x, y], [x + l, y + (r() - 0.5) * 7]], 0.9, `rgba(255,232,206,${0.02 + r() * 0.045})`, "round");
  }
  o.restore();
  // the shadow of the frame on the wax, and the light on its lower edge
  o.fillStyle = grad(o, 0, i, 0, i + 12, [0, "rgba(0,0,0,.75)"], [1, "rgba(0,0,0,0)"]);
  o.fillRect(i, i, w, 12);
  o.fillStyle = grad(o, i, 0, i + 9, 0, [0, "rgba(0,0,0,.6)"], [1, "rgba(0,0,0,0)"]);
  o.fillRect(i, i, 9, w);
  rect(o, i, s - i - 1.4, w, 1.4, "rgba(255,214,160,.35)");
}
/** Two bronze rings that hold the tablets together like the back of a book. */
export const RING_BOX = { x: 0, y: 0, w: 76, h: 44 };
export function paintRing(o) {
  const at = (w, c, dy = 0) => {
    o.strokeStyle = c;
    o.lineWidth = w;
    o.beginPath();
    o.ellipse(38, 22 + dy, 29, 13, 0, 0, TAU);
    o.stroke();
  };
  for (const x of [12, 64]) disc(o, x, 22, 6, "#2a1208");
  at(8, "rgba(20,4,0,.5)", 4);
  at(8, "#5b3315");
  at(5.6, grad(o, 0, 8, 0, 36, [0, "#ffe9b8"], [0.4, "#c98a45"], [1, "#7a4a1e"]));
  at(1.4, "rgba(255,246,214,.9)", -1.6);
}
/** A stylus: with its point one writes, with its flat end one smooths the wax again. */
export const STYLUS_BOX = { x: 0, y: 0, w: 230, h: 40 };
export const paintStylus = (o) => stylus(o, 6, 17, 214, 0.03);
