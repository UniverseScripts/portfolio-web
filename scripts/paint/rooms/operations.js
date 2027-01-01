// Floor 7: five open doors, each with something that is ready to leave. Their shutters and Talos belong to the moving part.
import { random } from "../../../tower/kit";
import { rect, box, disc, grad, halo, pipe, star, BRONZE } from "../../../tower/pen";
import { bay, DOORS, operations, RAIL } from "../../../tower/rooms/operations";
import { marble } from "../materials";

const SHIP = ["#2f6fb8", "#1d8a74", "#eab63a", "#6a4fb0", "#d9607c"];
export const room = {
  lamp: 0,
  still(o) {
    halo(o, 318, 40, 560, "255,210,160", 0.3);
    pipe(o, 0, RAIL, 636, RAIL, 15, BRONZE);
    for (let x = 30; x < 636; x += 96) {
      box(o, x - 9, RAIL - 22, 18, 18, 2, "#4b2a12");
      rect(o, x - 2, 0, 4, RAIL - 20, "#4b2a12");
    }
    rect(o, 0, 424, 636, 354, "rgba(40,8,0,.28)");
    DOORS.forEach((_, i) => {
      const b = bay(i);
      box(o, b.x - 7, b.y - 7, b.w + 14, b.h + 10, 4, "#2a0e06");
      marble(o, b.x - 6, b.y - 42, b.w + 12, 38, 40 + i, { c: "#d9c6a4", d: "#9c835f" });
      disc(o, b.x + 9, b.y - 23, 8.5, "#2a0e06");
      rect(o, b.x, b.y, b.w, b.h, "#1b0a06");
      o.fillStyle = grad(o, 0, b.y, 0, b.y + b.h, [0, "#ffdf9a"], [0.4, "#c98646"], [1, "#5a2a12"]);
      o.fillRect(b.x, b.y, b.w, b.h);
      o.save();
      o.beginPath();
      o.rect(b.x, b.y, b.w, b.h);
      o.clip();
      halo(o, b.x + b.w / 2, b.y + 20, 150, "255,240,190", 0.8);
      o.restore();
      const r = random(i + 3);
      for (let j = 0; j < 3; j++) {
        const w = 82 - j * 9,
          h = 52 - j * 4,
          x = b.x + b.w / 2 - w / 2 + (r() - 0.5) * 8,
          y = b.y + b.h - 8 - [52, 102, 148][j];
        box(o, x + 4, y + 5, w, h, 3, "rgba(40,10,0,.4)");
        o.fillStyle = grad(o, x, y, x, y + h, [0, j === 1 ? SHIP[i] : "#dcae6e"], [1, j === 1 ? SHIP[i] : "#a06f36"]);
        o.beginPath();
        o.roundRect(x, y, w, h, 3);
        o.fill();
        rect(o, x, y, w, 2, "rgba(255,255,255,.55)");
        rect(o, x, y + h - 3, w, 3, "rgba(0,0,0,.25)");
        if (j === 1) star(o, x + w / 2, y + h / 2, 14, { light: "#fff", mid: "#fff3de", dark: "rgba(255,243,222,.6)" });
        else {
          rect(o, x + w / 2 - 5, y, 10, h, "rgba(255,240,205,.45)");
        }
      }
      rect(o, b.x, b.y + b.h - 8, b.w, 8, "#4b2010");
    });
  },
  move: operations.move,
};
