// Floor 4, what stands still: the golden scales of Zeus.
import { rect, box, line, say, pipe, soft, GOLD } from "../../../tower/pen";
import { marble } from "../materials";
import { PIVOT, evidence } from "../../../tower/rooms/evidence";

export const room = {
  lamp: 318,
  glow: 0.7,
  still(o) {
    marble(o, 206, 748, 224, 30, 3);
    marble(o, 234, 722, 168, 26, 4, { c: "#f0e4cd" });
    rect(o, 206, 748, 224, 2, "#fffaf0");
    soft(o, 300, 300, 36, 420, 0.3, 20);
    pipe(o, 318, 286, 318, 724, 28, GOLD);
    for (const y of [330, 500, 690]) {
      box(o, 296, y, 44, 14, 5, "#8a5f0c");
      box(o, 296, y, 44, 5, 2.5, "#ffe9a0");
    }
    for (let i = 0; i < 8; i++)
      line(
        o,
        [
          [306 + i * 3.4, 350],
          [306 + i * 3.4, 490],
        ],
        0.8,
        "rgba(90,56,4,.4)",
      );
    o.strokeStyle = "#5f3c08";
    o.lineWidth = 15;
    o.beginPath();
    o.arc(PIVOT.x, PIVOT.y, 78, -Math.PI * 0.82, -Math.PI * 0.18);
    o.stroke();
    o.strokeStyle = "#fbf3df";
    o.lineWidth = 11;
    o.beginPath();
    o.arc(PIVOT.x, PIVOT.y, 78, -Math.PI * 0.81, -Math.PI * 0.19);
    o.stroke();
    for (let i = -8; i <= 8; i++) {
      const a = -Math.PI / 2 + i * 0.11;
      line(
        o,
        [
          [PIVOT.x + Math.cos(a) * 73, PIVOT.y + Math.sin(a) * 73],
          [PIVOT.x + Math.cos(a) * 77, PIVOT.y + Math.sin(a) * 77],
        ],
        1.1,
        "#5b3a22",
      );
    }
    o.lineCap = "butt";
    for (const [a, b, c] of [
      [-1.005, -0.36, "#b5341f"],
      [-0.34, -0.13, "#e08a12"],
      [-0.11, 1.005, "#2c7d4a"],
    ]) {
      o.strokeStyle = c;
      o.lineWidth = 5;
      o.beginPath();
      o.arc(PIVOT.x, PIVOT.y, 81, a - Math.PI / 2, b - Math.PI / 2);
      o.stroke();
    }
    say(o, "conditional", 296, 168, 20, "#2e1404", { w: 650, a: "right" });
    say(o, "go", 372, 184, 20, "#2e1404", { w: 750 });
    say(o, "Example", 318, 770.5, 20, "#4b2418", { w: 650, a: "center" });
  },
  move: evidence.move,
};
