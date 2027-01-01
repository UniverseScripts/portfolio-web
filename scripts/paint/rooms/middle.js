// Floor 8: the labyrinth, cut into a marble disc. The golden thread and the star belong to the moving part.
import { random } from "../../../tower/kit";
import { disc, line, halo, softly, star, TAU } from "../../../tower/pen";
import { MIDDLE } from "../../../tower/places";
import { HALL, middle, PATH, RIM, WAY } from "../../../tower/rooms/middle";
import { marble } from "../materials";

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
    softly(
      o,
      (c) => {
        c.beginPath();
        c.arc(X, Y, RIM + 12, 0, 7);
        c.fill();
      },
      0.6,
      46,
    );
    disc(o, X, Y, RIM + 14, "#5b3315");
    disc(o, X, Y, RIM + 12, "#c98a45");
    disc(o, X - 1, Y - 1.5, RIM + 10, "#ffe6b4");
    disc(o, X, Y, RIM + 8.5, "#a86c34");
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      line(
        o,
        [
          [X + Math.cos(a) * (RIM + 3), Y + Math.sin(a) * (RIM + 3)],
          [X + Math.cos(a) * (RIM + 9), Y + Math.sin(a) * (RIM + 9)],
        ],
        i % 15 ? 1 : 2.6,
        "rgba(50,20,4,.7)",
      );
    }
    o.save();
    o.beginPath();
    o.arc(X, Y, RIM + 1, 0, 7);
    o.clip();
    marble(o, X - RIM - 2, Y - RIM - 2, 2 * RIM + 4, 2 * RIM + 4, 51, { c: "#e6d7ba", d: "#bda684" });
    o.translate(X, Y);
    const W = PATH - 7;
    o.save();
    o.translate(1.3, 1.6);
    line(o, WAY, W + 1.6, "rgba(255,255,250,.9)");
    o.restore();
    line(o, WAY, W + 1, "#2a0f18");
    o.save();
    o.translate(1.4, 2.2);
    line(o, WAY, W - 4.5, "#5c2b36");
    o.restore();
    disc(o, 1.3, 1.6, HALL - 9, "rgba(255,255,250,.9)");
    disc(o, 0, 0, HALL - 10, "#2a0f18");
    const g = o.createRadialGradient(0, 0, 10, 0, 0, HALL - 10);
    g.addColorStop(0, "#7d3a3c");
    g.addColorStop(0.7, "#4a1f2c");
    g.addColorStop(1, "#260c15");
    disc(o, 1, 2, HALL - 13, g);
    o.restore();
  },
  move: middle.move,
};
