// Floor 8: the labyrinth, cut into a marble disc. The golden thread and the star belong to the moving part.
import { random } from "../../../tower/kit";
import { disc, line, halo, softly, star, TAU } from "../../../tower/pen";
import { MIDDLE } from "../../../tower/places";
import { HALL, middle, PATH, RIM, WAY } from "../../../tower/rooms/middle";
import { marble } from "../materials";

/** A labyrinth, cut into a marble disc with a bronze rim. */
export function paintMaze(o, { x: X, y: Y, way, rim, path, hall, seed = 51 }) {
  const k = path / 22;
  softly(
    o,
    (c) => {
      c.beginPath();
      c.arc(X, Y, rim + 12 * k, 0, 7);
      c.fill();
      if (k > 1) c.stroke();
    },
    0.6,
    46 * k,
  );
  disc(o, X, Y, rim + 14 * k, "#5b3315");
  disc(o, X, Y, rim + 12 * k, "#c98a45");
  disc(o, X - k, Y - 1.5 * k, rim + 10 * k, "#ffe6b4");
  disc(o, X, Y, rim + 8.5 * k, "#a86c34");
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * TAU;
    line(
      o,
      [
        [X + Math.cos(a) * (rim + 3 * k), Y + Math.sin(a) * (rim + 3 * k)],
        [X + Math.cos(a) * (rim + 9 * k), Y + Math.sin(a) * (rim + 9 * k)],
      ],
      i % 15 ? k : 2.6 * k,
      "rgba(50,20,4,.7)",
    );
  }
  o.save();
  o.beginPath();
  o.arc(X, Y, rim + k, 0, 7);
  o.clip();
  marble(o, X - rim - 2, Y - rim - 2, 2 * rim + 4, 2 * rim + 4, seed, { c: "#e6d7ba", d: "#bda684" });
  o.translate(X, Y);
  const W = path - 7 * k;
  o.save();
  o.translate(1.3 * k, 1.6 * k);
  line(o, way, W + 1.6 * k, "rgba(255,255,250,.9)");
  o.restore();
  line(o, way, W + k, "#2a0f18");
  o.save();
  o.translate(1.4 * k, 2.2 * k);
  line(o, way, W - 4.5 * k, "#5c2b36");
  o.restore();
  disc(o, 1.3 * k, 1.6 * k, hall - 9 * k, "rgba(255,255,250,.9)");
  disc(o, 0, 0, hall - 10 * k, "#2a0f18");
  const g = o.createRadialGradient(0, 0, 10, 0, 0, hall - 10 * k);
  g.addColorStop(0, "#7d3a3c");
  g.addColorStop(0.7, "#4a1f2c");
  g.addColorStop(1, "#260c15");
  disc(o, k, 2 * k, hall - 13 * k, g);
  o.restore();
}

export const room = {
  lamp: 0,
  still(o) {
    // coordinates of the whole floor, 0 to 1600
    const { x: X, y: Y } = MIDDLE;
    halo(o, X, Y, 720, "255,150,90", 0.4);
    const r = random(21);
    for (let i = 0; i < 150; i++) {
      const x = 60 + r() * 1480,
        y = 150 + r() * 600;
      if (Math.hypot(x - X, y - Y) < RIM + 26) continue;
      o.globalAlpha = 0.16 + r() * 0.2;
      star(o, x, y, 4 + r() * 5, { light: "#f2c987", mid: "#d99a4e", dark: "#8d5727" });
    }
    o.globalAlpha = 1;
    paintMaze(o, { x: X, y: Y, way: WAY, rim: RIM, path: PATH, hall: HALL });
  },
  move: middle.move,
};
