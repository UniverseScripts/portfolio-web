// Floor 1, what stands still: the workshop of Daedalus.
import { poly } from "../../../tower/kit";
import { rect, box, disc, line, grad, pipe, soft } from "../../../tower/pen";
import { GROUND } from "../../../tower/places";
import { wood } from "../materials";
import { BOARD, architecture } from "../../../tower/rooms/architecture";

export const room = {
  lamp: 318,
  glow: 0.95,
  still(o) {
    // a round plan of the labyrinth, pinned to the wall
    soft(o, 18, 450, 124, 124, 0.3, 16);
    box(o, 18, 450, 124, 124, 2, "#f6ecd6");
    o.strokeStyle = "#2b45b4";
    o.lineWidth = 2.1;
    for (let k = 1; k < 7; k++) {
      o.beginPath();
      o.arc(80, 512, k * 7.6 + 3, -Math.PI / 2 + 0.34 + (k % 2) * 0.5, Math.PI * 1.5 - 0.34 + (k % 2) * 0.3);
      o.stroke();
    }
    disc(o, 80, 512, 3.5, "#2b45b4");
    disc(o, 80, 456, 4, "#d3502c");
    disc(o, 79, 455, 1.4, "#ffd0b8");
    // cords for the wings, the plumb line
    for (const x of [178, 458]) {
      line(
        o,
        [
          [x, 0],
          [x, 190],
        ],
        2.2,
        "#0c1238",
      );
      line(
        o,
        [
          [x - 0.6, 0],
          [x - 0.6, 190],
        ],
        0.8,
        "#cdb283",
      );
    }
    // the board, its legs, its paper
    for (const [a, b] of [
      [BOARD.x + 30, BOARD.x + 4],
      [BOARD.x + BOARD.w - 30, BOARD.x + BOARD.w - 4],
    ]) {
      pipe(o, a + 8, BOARD.y + BOARD.h - 10, b + 8, GROUND, 15, ["#7d4f24", "#5f3a18", "#341d0a"]);
    }
    soft(o, BOARD.x - 16, BOARD.y - 14, BOARD.w + 32, BOARD.h + 26, 0.55, 34);
    wood(o, BOARD.x - 16, BOARD.y - 14, BOARD.w + 32, BOARD.h + 26, 4);
    box(o, BOARD.x - 8, BOARD.y + BOARD.h + 1, BOARD.w + 16, 13, 3, "#69401a");
    rect(o, BOARD.x - 8, BOARD.y + BOARD.h + 1, BOARD.w + 16, 2, "#e8bd80");
    o.save();
    o.translate(0, 2);
    rect(o, BOARD.x + 4, BOARD.y + 4, BOARD.w - 8, BOARD.h - 10, "rgba(40,20,4,.45)");
    o.restore();
    o.fillStyle = grad(o, BOARD.x, BOARD.y, BOARD.x + BOARD.w, BOARD.y + BOARD.h, [0, "#fffaf0"], [1, "#eadcc0"]);
    o.fillRect(BOARD.x + 4, BOARD.y + 3, BOARD.w - 8, BOARD.h - 10);
    o.strokeStyle = "rgba(43,69,180,.1)";
    o.lineWidth = 0.8;
    o.beginPath();
    for (let x = BOARD.x + 14; x < BOARD.x + BOARD.w - 6; x += 11) {
      o.moveTo(x, BOARD.y + 3);
      o.lineTo(x, BOARD.y + BOARD.h - 7);
    }
    for (let y = BOARD.y + 13; y < BOARD.y + BOARD.h - 8; y += 11) {
      o.moveTo(BOARD.x + 4, y);
      o.lineTo(BOARD.x + BOARD.w - 4, y);
    }
    o.stroke();
    for (const [x, y] of [
      [BOARD.x + 13, BOARD.y + 12],
      [BOARD.x + BOARD.w - 13, BOARD.y + 12],
      [BOARD.x + 13, BOARD.y + BOARD.h - 17],
      [BOARD.x + BOARD.w - 13, BOARD.y + BOARD.h - 17],
    ]) {
      disc(o, x + 1, y + 2, 5, "rgba(0,0,0,.3)");
      disc(o, x, y, 4.6, "#c98a45");
      disc(o, x - 1.4, y - 1.4, 1.6, "#ffe6b4");
    }
    // rolled drawings in a bin
    for (const [x, a, L, r] of [
      [62, -0.16, 190, 15],
      [92, 0.05, 208, 17],
      [120, 0.2, 176, 14],
      [78, -0.04, 150, 13],
    ]) {
      o.save();
      o.translate(x, 770);
      o.rotate(a);
      o.fillStyle = grad(o, -r, 0, r, 0, [0, "#cdb891"], [0.3, "#fffaf0"], [0.7, "#e6d6b6"], [1, "#8d7652"]);
      o.fillRect(-r, -L, 2 * r, L);
      o.fillStyle = "#e9dcc0";
      o.beginPath();
      o.ellipse(0, -L, r, r * 0.34, 0, 0, 7);
      o.fill();
      o.strokeStyle = "#8d7652";
      o.lineWidth = 1.1;
      for (const q of [1, 0.66, 0.34]) {
        o.beginPath();
        o.ellipse(0, -L, r * q, r * 0.34 * q, 0, 0, 7);
        o.stroke();
      }
      rect(o, -r, -L * 0.45, 2 * r, 7, "#d3502c");
      o.restore();
    }
    soft(o, 38, 672, 108, 106, 0.4, 18);
    o.fillStyle = grad(o, 34, 0, 150, 0, [0, "#5b3315"], [0.25, "#e9b876"], [0.55, "#a86c34"], [1, "#3a1e0d"]);
    o.fill(
      poly([
        [32, 668],
        [152, 668],
        [142, 778],
        [42, 778],
      ]),
    );
    for (const y of [668, 690, 764]) rect(o, 32 + (y - 668) * 0.09, y, 120 - (y - 668) * 0.18, 4, "rgba(40,16,4,.5)");
    rect(o, 30, 664, 124, 7, "#e9b876");
    rect(o, 30, 664, 124, 1.6, "#fff0c4");
  },
  move: architecture.move,
};
