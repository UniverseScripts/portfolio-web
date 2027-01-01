// Floor 3: the post of Hermes without its letters: two models, and the tubes that lead to them.
import { poly } from "../../../tower/kit";
import { rect, box, disc, line, grad, plate, soft } from "../../../tower/pen";
import { SCREEN, traffic, TUBES, WINDOWS } from "../../../tower/rooms/traffic";

/** A tube of glass, seen without the light on it: that lies over the letters. */
function tube(o, way) {
  line(o, way, 47, "rgba(0,0,0,.34)");
  line(o, way, 42, "rgba(206,232,240,.9)");
  line(o, way, 37, "#27313b");
  line(o, way, 37, "rgba(140,190,205,.16)");
}
export const room = {
  lamp: 318,
  glow: 0.85,
  still(o) {
    // small model and big model
    soft(o, 40, 596, 156, 180, 0.5, 26);
    for (const x of [56, 166]) box(o, x, 762, 16, 16, 2, "#171d25");
    o.fillStyle = grad(o, 40, 0, 196, 0, [0, "#fffdf5"], [0.5, "#ece0c8"], [1, "#a9987a"]);
    o.beginPath();
    o.roundRect(40, 596, 156, 170, 12);
    o.fill();
    rect(o, 48, 598, 140, 2, "#fff");
    box(o, SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 7, "#143028");
    for (let i = 0; i < 7; i++) rect(o, 62 + i * 17, 738, 9, 15, "#9c8c70");
    plate(o, "Small model, local", 52, 696, 132, 17);
    soft(o, 344, 444, 272, 332, 0.6, 36);
    o.fillStyle = grad(o, 344, 0, 616, 0, [0, "#6b7c90"], [0.04, "#33424f"], [0.9, "#25313c"], [1, "#121921"]);
    o.beginPath();
    o.roundRect(344, 444, 272, 334, 9);
    o.fill();
    rect(o, 350, 446, 260, 2, "#b3c3d2");
    plate(o, "Big model, cloud", 356, 462, 132, 19);
    disc(o, 590, 478, 9, "#10161c");
    for (const { x, y } of WINDOWS) {
      box(o, x - 2, y - 2, 37, 35, 5, "#0d141a");
      box(o, x, y, 33, 31, 4, "#1a2833");
      o.fillStyle = "rgba(190,220,240,.1)";
      o.fill(
        poly([
          [x + 3, y + 3],
          [x + 20, y + 3],
          [x + 6, y + 28],
          [x + 3, y + 28],
        ]),
      );
    }
    for (const way of TUBES) tube(o, way);
  },
  move: traffic.move,
};
