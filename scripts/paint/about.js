// The wall of the About page: the labyrinth with a place for the portrait, and the ball from which the thread came.
import { random } from "../../tower/kit";
import { box, disc, grad, halo, line, lit, soft, star, TAU } from "../../tower/pen";
import { maze } from "../../tower/rooms/maze";
import { MAZE, MAZE_RIM, MAZE_WAY } from "../../tower/rooms/maze-facts";
import { marble, WALL } from "./materials";
import { paintMaze } from "./rooms/middle";

const [X, Y] = [MAZE.r, MAZE.r];
/** There is room for the shadow at its lower right. */
export const MAZE_BOX = { x: 0, y: 0, w: 2 * MAZE.r + 96, h: 2 * MAZE.r + 96 };
export const THREAD_BOX = { x: 0, y: 0, w: 2 * MAZE.r, h: 2 * MAZE.r };
export function paintBigMaze(o) {
  paintMaze(o, { x: X, y: Y, way: MAZE_WAY, rim: MAZE_RIM, path: MAZE.path, hall: MAZE.hall, seed: 77 });
  // the door: here the thread leaves, so the rim is open
  const x = X + MAZE_WAY[0][0];
  o.save();
  o.beginPath();
  o.rect(x - 17, Y + MAZE_RIM - 8, 34, 40);
  o.clip();
  disc(o, X, Y, MAZE_RIM + 26, "#1c0810");
  o.restore();
  for (const s of [-1, 1]) {
    box(o, x + s * 20 - 5, Y + MAZE_RIM - 10, 10, 34, 3, grad(o, x + s * 20 - 5, 0, x + s * 20 + 5, 0, [0, "#ffe6b4"], [0.4, "#c98a45"], [1, "#5b3315"]));
  }
  // a frame for the portrait
  const r = MAZE.hall - 12;
  disc(o, X, Y, r + 9, "#5b3315");
  disc(o, X - 1, Y - 1.5, r + 8, "#ffe6b4");
  disc(o, X, Y, r + 6.5, grad(o, X - r, Y - r, X + r, Y + r, [0, "#f2c684"], [0.45, "#b5762f"], [1, "#6a3c16"]));
  disc(o, X, Y, r, "#0f0f0f");
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    disc(o, X + Math.cos(a) * (r + 3.4), Y + Math.sin(a) * (r + 3.4), 1.5, "rgba(60,28,8,.7)");
  }
}
export const paintBigMazeThread = (o) => maze.move(o, 99, 1.2);

/** The plaster behind it, with small bronze stars. It goes on in one colour where the picture ends. */
export const SKY_BOX = { x: 0, y: 0, w: 1600, h: 1100 };
export function paintSky(o) {
  const { c } = WALL[8];
  const { w, h } = SKY_BOX;
  o.fillStyle = grad(o, 0, 0, 0, h, [0, c], [0.55, "#35182a"], [1, "#260f1c"]);
  o.fillRect(0, 0, w, h);
  halo(o, 1120, 440, 860, "255,150,90", 0.34);
  const r = random(23);
  // strokes of the brush
  for (let i = 0; i < 240; i++) {
    const [x, y, l] = [r() * w, r() * h, 60 + r() * 200];
    line(o, [[x, y], [x + l, y + (r() - 0.5) * 10]], 1 + r() * 3, r() < 0.5 ? "rgba(255,214,190,.022)" : "rgba(12,0,8,.05)"); // prettier-ignore
  }
  for (let i = 0; i < 120; i++) {
    const [x, y] = [30 + r() * (w - 60), 40 + r() * (h - 160)];
    o.globalAlpha = (0.14 + r() * 0.22) * Math.min(1, (h - 60 - y) / 300);
    star(o, x, y, 4 + r() * 5, { light: "#f2c987", mid: "#d99a4e", dark: "#8d5727" });
  }
  o.globalAlpha = 1;
}

/** More of the same wall, for a page that goes on and on: whatever leaves the tile on one side comes in on the other. */
export const PLASTER_BOX = { x: 0, y: 0, w: 1000, h: 800 };
export function paintPlaster(o) {
  const { w, h } = PLASTER_BOX;
  const r = random(61);
  const everywhere = (paint) => {
    for (const x of [-w, 0, w])
      for (const y of [-h, 0, h]) {
        o.save();
        o.translate(x, y);
        paint();
        o.restore();
      }
  };
  for (let i = 0; i < 90; i++) {
    const [x, y, l, b, t] = [r() * w, r() * h, 60 + r() * 240, (r() - 0.5) * 10, 1 + r() * 4];
    const c = i % 2 ? "rgba(255,214,190,.04)" : "rgba(12,0,8,.13)";
    everywhere(() => line(o, [[x, y], [x + l, y + b]], t, c)); // prettier-ignore
  }
  for (let i = 0; i < 26; i++) {
    const [x, y, size, k] = [r() * w, r() * h, 4 + r() * 5, 0.12 + r() * 0.2];
    everywhere(() => {
      o.globalAlpha = k;
      star(o, x, y, size, { light: "#f2c987", mid: "#d99a4e", dark: "#8d5727" });
    });
  }
}

/** A small marble shelf with something on it. */
export const SHELF_BOX = { x: 0, y: 0, w: 380, h: 330 };
function shelf(o) {
  soft(o, 70, 280, 240, 20, 0.5, 26);
  soft(o, 36, 250, 308, 30, 0.6, 26);
  marble(o, 36, 250, 308, 30, 91, { c: "#e6d7ba", d: "#a98f6e" });
  o.fillStyle = "#fffaf0";
  o.fillRect(36, 250, 308, 2);
  marble(o, 70, 280, 240, 20, 92, { c: "#bda684", d: "#6e5743" });
}
/** The third prize from the roof. */
export function paintTrophy(o, prize) {
  shelf(o);
  halo(o, 190, 252, 130, "40,12,8", 0.85, 1, 0.14);
  halo(o, 190, 90, 190, "255,170,80", 0.22);
  o.save();
  o.translate(190, 250);
  o.scale(1.16, 1.16);
  prize(o);
  o.restore();
}
/** A ball of golden thread. In old English such a ball was a "clew". */
export function paintClew(o) {
  const [cx, cy, R] = [190, 142, 112];
  shelf(o);
  halo(o, cx + 8, 252, 120, "40,12,8", 0.85, 1, 0.16);
  disc(o, cx, cy, R, "#6d4104");
  o.save();
  o.beginPath();
  o.arc(cx, cy, R, 0, 7);
  o.clip();
  const r = random(12);
  // one layer after the other, each wound in another direction; every thread has a dark side and a bright one
  const layer = (turn, from, to, k) => {
    o.save();
    o.translate(cx, cy);
    o.rotate(turn);
    for (let y = from; y <= to; y += 7.4) {
      const half = Math.sqrt(Math.max(0, R * R - y * y)) + 6;
      const bend = (y / R) * 34 + 18;
      const p = new Path2D();
      p.moveTo(-half, y + (r() - 0.5) * 1.6);
      p.quadraticCurveTo(0, y + bend, half, y + (r() - 0.5) * 1.6);
      const stroke = (w, c, dy = 0) => {
        o.save();
        o.translate(0, dy);
        o.lineWidth = w;
        o.strokeStyle = c;
        o.stroke(p);
        o.restore();
      };
      stroke(7.2, "#7a4a04");
      stroke(5.4, k ? "#e79d16" : "#ffc02c");
      stroke(1.5, "rgba(255,246,208,.85)", -1.4);
    }
    o.restore();
  };
  layer(0.5, -R, R, 1);
  layer(-0.9, -R * 0.52, R * 0.5, 0);
  layer(1.45, -R * 0.26, R * 0.34, 1);
  layer(0.16, -R * 0.13, R * 0.2, 0);
  // round: bright where the light comes from, dark below
  const g = o.createRadialGradient(cx - 44, cy - 52, 10, cx, cy, R);
  g.addColorStop(0, "rgba(255,250,220,.42)");
  g.addColorStop(0.4, "rgba(255,210,110,0)");
  g.addColorStop(0.78, "rgba(90,34,2,.34)");
  g.addColorStop(1, "rgba(40,10,2,.82)");
  disc(o, cx, cy, R, g);
  o.restore();
  lit(o, () => halo(o, cx - 30, cy - 40, 150, "255,190,80", 0.12));
}
