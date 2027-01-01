// Floor 2: Hephaestus’ tripods, which roll out of their forge by themselves.
import { mix, part, random, poly, bez } from "../../../tower/kit";
import { rect, box, disc, line, grad, halo, lit, say, pipe, softly, TAU, INK, BRONZE, GOLD, WOOD } from "../../../tower/pen";
import { marble, ground } from "../materials";

const CRATES = [
    ["Traefik", "#2f6fb8"],
    ["FastAPI", "#1d8a74"],
    ["Redis", "#c23a2b"],
    ["PostgreSQL", "#3a5f94"],
    ["Grafana", "#e08a1e"],
  ],
  STAND = (i) => 92 + i * 117;
function tripod(o, x, [name, c], turn, on) {
  o.save();
  o.translate(x, ground);
  o.fillStyle = "rgba(30,4,12,.38)";
  o.beginPath();
  o.ellipse(6, -2, 58, 7, 0, 0, 7);
  o.fill();
  const wheel = (wx, r, k = 1) => {
    o.save();
    o.translate(wx, -r);
    disc(o, 0, 0, r, "#5f3c08");
    disc(o, 0, 0, r - 1.2, k < 1 ? "#a97c1e" : "#eab63a");
    disc(o, 0, 0, r - 5, "#3a1420");
    o.rotate(turn);
    for (let i = 0; i < 6; i++) {
      o.rotate(TAU / 6);
      rect(o, -1.5, 0, 3, r - 4, k < 1 ? "#a97c1e" : "#ffe08a");
    }
    disc(o, 0, 0, 4.6, "#ffe9a8");
    disc(o, 0, 0, 1.8, "#5f3c08");
    o.restore();
  };
  const DIM = ["#c99c3c", "#94691a", "#4a300a"];
  wheel(0, 14, 0.5);
  pipe(o, 0, -232, 0, -27, 8, DIM);
  for (const y of [-84, -150]) {
    const q = mix(45, 37, (-y - 30) / 200);
    pipe(o, -q, y, q, y, 5, GOLD);
  }
  line(
    o,
    [
      [-43, -84],
      [0, -118],
      [43, -84],
    ],
    3,
    "#b98a24",
  );
  for (const d of [-1, 1]) {
    pipe(o, d * 37, -236, d * 41, -30, 9, GOLD);
    o.fillStyle = "#eab63a";
    o.beginPath();
    o.ellipse(d * 41, -33, 7, 6, 0, 0, 7);
    o.fill();
    wheel(d * 41, 16);
  }
  for (const d of [-1, 1]) {
    o.lineWidth = 7;
    o.strokeStyle = "#8a5f0c";
    o.beginPath();
    o.arc(d * 41, -277, 17, 0, 7);
    o.stroke();
    o.lineWidth = 4;
    o.strokeStyle = "#ffd969";
    o.beginPath();
    o.arc(d * 41 - 0.8, -278, 17, 0, 7);
    o.stroke();
  }
  // the crate
  box(o, -43, -318, 86, 70, 3, "#1c0a10");
  rect(o, -41, -316, 82, 66, c);
  for (let i = 0; i < 10; i++) {
    rect(o, -37 + i * 7.7, -310, 3.8, 54, "rgba(255,255,255,.14)");
    rect(o, -33.2 + i * 7.7, -310, 3.2, 54, "rgba(0,0,0,.16)");
  }
  rect(o, -41, -316, 82, 2.4, "rgba(255,255,255,.6)");
  rect(o, -41, -253, 82, 3, "rgba(0,0,0,.4)");
  box(o, -39, -298, 78, 27, 2.5, "#fbf3df");
  say(o, name, 0, -278, name.length > 8 ? 19 : 21, INK, { st: "extra-condensed", a: "center", w: 750 });
  // the bowl in front of it
  o.fillStyle = grad(o, -52, 0, 52, 0, [0, "#7a520a"], [0.18, "#ffe9a0"], [0.34, "#f3c548"], [0.66, "#c8901c"], [1, "#5f3c08"]);
  o.beginPath();
  o.moveTo(-52, -258);
  o.bezierCurveTo(-52, -214, -26, -204, 0, -204);
  o.bezierCurveTo(26, -204, 52, -214, 52, -258);
  o.fill();
  rect(o, -55, -262, 110, 8, "#eab63a");
  rect(o, -55, -262, 110, 2, "#fff6d2");
  rect(o, -55, -255.4, 110, 1.6, "#6b4708");
  o.strokeStyle = "rgba(96,58,6,.65)";
  o.lineWidth = 1.6;
  o.beginPath();
  for (let i = -4; i <= 4; i++) {
    o.moveTo(i * 10 - 3.5, -234);
    o.lineTo(i * 10, -244);
    o.lineTo(i * 10 + 3.5, -234);
  }
  o.stroke();
  if (on > 0) lit(o, () => halo(o, 0, -282, 90, "255,200,120", 0.22 * on));
  o.restore();
}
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
    o.fillStyle = grad(o, 0, 440, 0, 778, [0, "#3a0c08"], [0.5, "#a8340e"], [0.85, "#ffae3a"], [1, "#ffe9a0"]);
    o.fillRect(-60, 380, 160, 400);
    halo(o, 10, 760, 200, "255,200,90", 0.9);
    const r = random(5);
    for (let i = 0; i < 40; i++) {
      const x = -20 + r() * 110,
        y = 740 + r() * 40;
      disc(o, x, y, 6 + r() * 12, r() < 0.5 ? "#4a120a" : "#ff8a2a");
    }
    o.restore();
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
    for (const x of [196, 250]) {
      disc(o, x, 252, 5, "#3a1420");
      disc(o, x - 1, 251, 3, "#eab63a");
    }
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
    // power for five
    pipe(o, 60, 436, 636, 436, 9, BRONZE);
    for (let i = 0; i < 5; i++) {
      const x = STAND(i) + 26;
      box(o, x - 13, 428, 26, 34, 5, "#2a0f18");
      rect(o, x - 11, 429.5, 22, 1.5, "#c98a45");
    }
  },
  move(o, t, u) {
    lit(o, () => halo(o, 20, 700, 230, "255,150,60", 0.3 + 0.07 * Math.sin(u * 11) + 0.05 * Math.sin(u * 17.3)));
    for (let i = 4; i >= 0; i--) {
      const s = -0.5 + (4 - i) * 0.2,
        k = part(t, s, 1.0, "brake"),
        x = mix(-120, STAND(i), k),
        stop = part(t, s + 0.78, 0.5),
        on = part(t, s + 0.95, 0.12),
        tilt = Math.sin(stop * Math.PI * 3) * (1 - stop) * 0.022;
      const px = STAND(i) + 26;
      if (on > 0) {
        line(o, bez([px, 462], [px, 478], [x + 30, 440], [x + 30, 462]), 4, "#2a0f18", "round");
      }
      o.save();
      o.translate(x, ground);
      o.rotate(tilt);
      o.translate(-x, -ground);
      tripod(o, x, CRATES[i], (x - STAND(i)) / 17, on);
      o.restore();
      lit(o, () => halo(o, px, 447, 44, on ? "80,240,150" : "255,80,50", 0.55));
      disc(o, px, 447, 6.6, on ? "#62f2a6" : "#ff6a45");
      disc(o, px - 2, 445, 2, "rgba(255,255,255,.85)");
    }
    const r = random(Math.floor(u * 12));
    for (let i = 0; i < 7; i++) {
      const q = (u * (0.5 + r() * 0.1) + i * 0.37) % 1;
      disc(
        o,
        40 + Math.sin(i * 9 + u * 2) * 30 + q * 40,
        740 - q * 300,
        2.2 * (1 - q) + 0.5,
        `rgba(255,${180 + i * 8},90,${1 - q})`,
      );
    }
  },
};
