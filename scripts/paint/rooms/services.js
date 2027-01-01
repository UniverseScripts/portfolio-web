// Floor 2: the forge of Hephaestus, as it stands empty. His tripods roll in by themselves.
import { poly, random } from "../../../tower/kit";
import { rect, box, disc, line, grad, halo, pipe, soft, softly, BRONZE, WOOD } from "../../../tower/pen";
import { GROUND, ROOM } from "../../../tower/places";
import { BAR, services, STEP, TRIPODS } from "../../../tower/rooms/services";
import { marble } from "../materials";

export const room = {
  lamp: 340,
  glow: 0.8,
  still(o) {
    // the forge that they come from
    o.save();
    o.fillStyle = "#3a1420";
    const arch = new Path2D("M-60 778 L-60 420 A96 96 0 0 1 84 480 L84 778 Z");
    o.fill(arch);
    o.clip(arch);
    o.fillStyle = grad(o, 0, 400, 0, STEP, [0, "#3a0c08"], [0.5, "#a8340e"], [0.85, "#ffae3a"], [1, "#ffe9a0"]);
    o.fillRect(-60, 380, 160, 400);
    halo(o, 10, STEP - 18, 200, "255,200,90", 0.9);
    const r = random(5);
    for (let i = 0; i < 40; i++) {
      const x = -20 + r() * 110,
        y = STEP - 38 + r() * 40;
      disc(o, x, y, 6 + r() * 12, r() < 0.5 ? "#4a120a" : "#ff8a2a");
    }
    o.restore();
    // the step on which every second one stands. It comes out of the forge as well.
    soft(o, 0, STEP - 6, ROOM.w, 30, 0.3, 20);
    marble(o, 0, STEP, ROOM.w, GROUND - STEP, 12, { c: "#a8826c", d: "#5e3a34", l: "#d6b394" });
    marble(o, 0, STEP, ROOM.w, 11, 13, { c: "#e6d2b2", d: "#b89a78" });
    rect(o, 0, STEP, ROOM.w, 1.8, "#fffaf0");
    rect(o, 0, STEP + 11, ROOM.w, 3, "rgba(40,8,10,.45)");
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI * 0.72 + (i / 10) * Math.PI * 0.72;
      o.save();
      o.translate(-16, 486);
      o.rotate(a + Math.PI / 2);
      marble(o, -14, -124, 28, 27, i, { c: "#b68a6a", d: "#6f4634", l: "#e0bb96" });
      o.restore();
    }
    for (let y = 486; y < 778; y += 42) marble(o, 84, y, 27, 40, y, { c: "#b68a6a", d: "#6f4634", l: "#e0bb96" });
    // hammer and tongs on the wall
    for (const x of [204, 242]) {
      disc(o, x, 187, 5, "#3a1420");
      disc(o, x - 1, 186, 3, "#eab63a");
    }
    o.save();
    o.translate(223, 187);
    o.scale(0.7, 0.7);
    o.translate(-223, -252);
    softly(
      o,
      (c) => {
        c.beginPath();
        c.rect(190, 254, 12, 150);
        c.rect(162, 380, 68, 36);
        c.fill();
      },
      0.35,
      12,
    );
    pipe(o, 196, 254, 196, 400, 12, WOOD);
    o.fillStyle = grad(o, 0, 378, 0, 416, [0, "#dfe5e9"], [0.3, "#98a3ab"], [1, "#3d464d"]);
    o.fill(
      poly([
        [160, 384],
        [172, 378],
        [222, 378],
        [232, 386],
        [232, 408],
        [222, 416],
        [172, 416],
        [160, 410],
      ]),
    );
    for (const d of [-1, 1]) {
      line(
        o,
        [
          [250 + d * 3, 252],
          [250 + d * 9, 330],
          [250 - d * 7, 366],
          [250 - d * 13, 400],
          [250 - d * 3, 420],
        ],
        6.5,
        "#3d464d",
        "round",
      );
      line(
        o,
        [
          [249 + d * 3, 252],
          [249 + d * 9, 330],
          [249 - d * 7, 366],
          [249 - d * 13, 400],
          [249 - d * 3, 420],
        ],
        2,
        "#aeb8bf",
        "round",
      );
    }
    disc(o, 250, 348, 6, "#dfe5e9");
    o.restore();
    // one bar of power, and a socket for everybody
    pipe(o, 60, BAR, ROOM.w, BAR, 9, BRONZE);
    for (const { x } of TRIPODS) {
      box(o, x - 13, BAR - 8, 26, 34, 5, "#2a0f18");
      rect(o, x - 11, BAR - 6.5, 22, 1.5, "#c98a45");
    }
  },
  move: services.move,
};
