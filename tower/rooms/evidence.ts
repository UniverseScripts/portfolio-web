// Floor 4: the golden scales of Zeus. The requests of an app drop into both pans, one pan for the old model and one for
// the new. Those that fail on the new one fall out, the scales tip, and the thunderbolt points at the verdict.
import { clamp, ease, mix, part, poly, type Point } from "../kit";
import { box, disc, grad, halo, line, rect, say, soft, star, INK, type Pen } from "../pen";
import type { Room } from "./room";

/** The pivot of the beam. */
export const PIVOT = { x: 318, y: 266 };
const ARM = 206;
/** Which requests fail in the example, and where they come to lie: place and turn. */
const FAILS = [
  { i: 16, x: 470, turn: 6.36 },
  { i: 17, x: 527, turn: -6.2 },
  { i: 19, x: 584, turn: 6.33 },
];
const PAPER = ["#f2dfb4", "#c9a768"] as const;
const RED = ["#f0a48e", "#b5472f"] as const;

/** The place of a request in a pan that hangs at `x`, `y`: five in a row, from the bottom up. */
const spot = (x: number, y: number, i: number): Point => {
  const row = Math.floor(i / 5);
  return [x - 82 + (i % 5) * 33.2 + (row % 2) * 2, y + 176 - row * 23];
};
/** A request is a small card with three lines. `x`, `y` is its upper left corner. */
function card(o: Pen, x: number, y: number, [light, dark]: readonly [string, string]) {
  box(o, x + 2, y + 3, 31, 21, 3, "rgba(40,14,0,.4)");
  box(o, x, y, 31, 21, 3, grad(o, 0, y, 0, y + 21, [0, "#fffdf3"], [0.5, light], [1, dark]));
  [19, 15, 10].forEach((w, j) => rect(o, x + 6, y + 5 + j * 4.4, w, 1.8, "rgba(60,30,10,.5)"));
}
function pan(o: Pen, x: number, y: number, name: string, result: string, count: number, drop: (i: number) => number, lost: readonly number[]) {
  for (const d of [-88, -30, 30, 88]) {
    line(o, [[x, y], [x + d, y + 196]], 3, "#5f3c08"); // prettier-ignore
    o.setLineDash([5, 4]);
    line(o, [[x - 0.7, y], [x + d - 0.7, y + 196]], 1.8, "#ffe08a"); // prettier-ignore
    o.setLineDash([]);
  }
  disc(o, x, y, 8, "#5f3c08");
  disc(o, x, y, 6, "#ffd969");
  for (let i = 0; i < count; i++) {
    const [a, b] = spot(x, y, i);
    if (lost.includes(i)) {
      // what fell out leaves its outline
      o.setLineDash([4, 3]);
      o.lineWidth = 1.5;
      o.strokeStyle = "rgba(74,38,4,.8)";
      o.beginPath();
      o.roundRect(a + 1, b + 1, 29, 19, 3);
      o.stroke();
      o.setLineDash([]);
    } else if (drop(i) > 0) card(o, a, b - (1 - ease.in(drop(i))) * 300, PAPER);
  }
  o.fillStyle = grad(o, x - 100, 0, x + 100, 0, [0, "#7a520a"], [0.2, "#ffeeb0"], [0.38, "#f3c548"], [0.7, "#b98216"], [1, "#54360a"]);
  o.beginPath();
  o.moveTo(x - 102, y + 196);
  o.bezierCurveTo(x - 92, y + 238, x - 40, y + 248, x, y + 248);
  o.bezierCurveTo(x + 40, y + 248, x + 92, y + 238, x + 102, y + 196);
  o.fill();
  rect(o, x - 105, y + 192, 210, 7, "#ffd969");
  rect(o, x - 105, y + 192, 210, 1.8, "#fff8dc");
  rect(o, x - 105, y + 198, 210, 1.6, "#6b4708");
  for (const d of [-26, 26]) line(o, [[x + d, y + 242], [x + d, y + 262]], 2.4, "#5f3c08"); // prettier-ignore
  soft(o, x - 88, y + 260, 176, 74, 0.35, 16);
  box(o, x - 88, y + 260, 176, 74, 5, "#fbf3df");
  rect(o, x - 85, y + 261.5, 170, 1.6, "#fff");
  say(o, name, x, y + 293, 23, INK, { w: 850, st: "expanded", a: "center", s: -0.4 });
  say(o, result, x, y + 321, 20, "#5b3a22", { w: 600, st: "semi-condensed", a: "center" });
}

const slip = (j: number) => 0.78 + j * 0.17;
export const evidence: Room = {
  settles: 2.6,
  move(o, t, u, { example }) {
    const fails = FAILS.slice(0, example.before - example.after);
    const fall = (j: number) => clamp((t - slip(j) - 0.09) / 0.36);
    const lost = fails.reduce((sum, _, j) => sum + part(t, slip(j) + 0.09, 0.3, "out"), 0);
    const rest = t - slip(fails.length - 1) - 0.4;
    // the beam tips with every request that is lost, swings out, and later breathes a little
    const turn =
      -0.05 * lost +
      Math.sin(t * 21) * 0.005 * clamp(1.3 - Math.abs(t - 0.4) * 2.4) +
      (rest > 0 ? Math.sin(rest * 8) * 0.014 * Math.exp(-rest * 3) + Math.sin(u * 0.9) * 0.0035 * clamp(rest - 0.6) : 0);
    const dx = Math.cos(turn) * ARM;
    const dy = Math.sin(turn) * ARM;
    const off = fails.filter((_, j) => fall(j) > 0).map((f) => f.i);
    const drop = (i: number) => part(t, 0.02 + i * 0.026, 0.2);
    const passes = (n: number) => `${n} of ${example.of} pass`;
    pan(o, PIVOT.x - dx, PIVOT.y - dy, "Old model", passes(example.before), example.before, drop, []);
    pan(o, PIVOT.x + dx, PIVOT.y + dy, "New model", passes(example.before - off.length), example.before, drop, off);
    fails.forEach(({ i, x: fx, turn: spin }, j) => {
      if (part(t, slip(j), 0.1) <= 0) return;
      const q = fall(j);
      const [bx, by] = spot(PIVOT.x + dx, PIVOT.y + dy, i);
      const hop = Math.sin(clamp((t - slip(j) - 0.45) / 0.2) * Math.PI) * 9;
      if (q > 0.5) {
        o.fillStyle = `rgba(40,14,0,${q - 0.5})`;
        o.beginPath();
        o.ellipse(fx + 3, 777, 20, 4, 0, 0, 7);
        o.fill();
      }
      o.save();
      o.translate(mix(bx + 15.5, fx, q), mix(by + 10.5, 766, q * q) - hop);
      o.rotate(spin * q);
      card(o, -15.5, -10.5, RED);
      line(o, [[3, -4.5], [11, 3.5]], 2.4, "#7a1408", "round"); // prettier-ignore
      line(o, [[11, -4.5], [3, 3.5]], 2.4, "#7a1408", "round"); // prettier-ignore
      o.restore();
    });
    // the verdict
    const no = part(t, slip(fails.length - 1) + 0.3, 0.16, "out");
    o.save();
    o.translate(204, 208);
    if (no > 0) {
      const z = 1 + (1 - no) * 0.5;
      o.scale(z, z);
      o.globalAlpha = no;
      box(o, -36, -18, 76, 31, 5, "rgba(40,14,0,.4)");
      box(o, -39, -21, 76, 31, 5, "#b5341f");
      o.globalAlpha = 1;
    }
    say(o, "no-go", -1, 0.5, 20, no > 0.5 ? "#fff3de" : "#2e1404", { w: 750, a: "center" });
    o.restore();
    beam(o, turn, u);
  },
};
const BEAM: Point[] = [
  [-ARM - 16, -4],
  [0, -17],
  [ARM + 16, -4],
  [ARM + 16, 5],
  [0, 17],
  [-ARM - 16, 5],
];
const BOLT: Point[] = [
  [-7, -12],
  [9, -12],
  [3, -38],
  [13, -38],
  [-4, -88],
  [1, -52],
  [-10, -52],
];
function beam(o: Pen, turn: number, u: number) {
  const shadowed = (shape: Path2D, x: number, y: number, c: CanvasGradient) => {
    o.save();
    o.translate(x, y);
    o.fillStyle = "rgba(40,14,0,.35)";
    o.fill(shape);
    o.restore();
    o.fillStyle = c;
    o.fill(shape);
  };
  o.save();
  o.translate(PIVOT.x, PIVOT.y);
  o.rotate(turn);
  shadowed(poly(BEAM), 4, 9, grad(o, 0, -17, 0, 17, [0, "#fff2bd"], [0.35, "#f3c548"], [0.7, "#c8901c"], [1, "#6b4708"]));
  for (const d of [-1, 1]) {
    disc(o, d * (ARM + 16), 0, 9, "#8a5f0c");
    disc(o, d * (ARM + 16) - 1, -1, 7, "#ffd969");
  }
  // the pointer is his thunderbolt: geared, it turns four times as far as the beam
  o.rotate(turn * 3.2);
  shadowed(poly(BOLT), 3, 5, grad(o, -8, -88, 8, -10, [0, "#fffbe6"], [1, "#ffb81e"]));
  o.restore();
  disc(o, PIVOT.x, PIVOT.y, 20, "#6b4708");
  disc(o, PIVOT.x, PIVOT.y, 17.5, "#eab63a");
  star(o, PIVOT.x, PIVOT.y, 15, { light: "#fff6d2", mid: "#c8901c", dark: "#7a520a" });
  // now and then a light runs over the gold
  const q = ((u * 0.16) % 1) * 4;
  if (q < 1) {
    o.save();
    o.globalCompositeOperation = "overlay";
    o.translate(PIVOT.x, PIVOT.y);
    o.rotate(turn);
    o.clip(poly(BEAM));
    halo(o, mix(-ARM - 60, ARM + 60, q), 0, 70, "255,255,240", 0.9 * Math.sin(q * Math.PI));
    o.restore();
  }
}
