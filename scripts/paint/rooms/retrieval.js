// Floor 5: the cabinet of laws, with all its drawers closed.
import { rect, box, soft } from "../../../tower/pen";
import { GROUND } from "../../../tower/places";
import { CABINET, front, retrieval } from "../../../tower/rooms/retrieval";
import { wood } from "../materials";

export const room = {
  lamp: 318,
  glow: 0.9,
  still(o) {
    const { x, y, columns, rows } = CABINET;
    const [w, h] = [CABINET.w * columns, CABINET.h * rows];
    soft(o, x - 16, y - 18, w + 32, GROUND - y + 10, 0.6, 34);
    wood(o, x - 14, y - 12, w + 28, GROUND - y + 12, 8);
    box(o, x - 22, y - 26, w + 44, 18, 3, "#6b3f1c");
    rect(o, x - 22, y - 26, w + 44, 2.4, "#f0cf98");
    rect(o, x - 3, y - 3, w + 6, h + 6, "#2a1608");
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) front(o, [column, row]);
    rect(o, x - 14, GROUND - 32, w + 28, 2, "rgba(255,235,190,.5)");
  },
  move: retrieval.move,
};
