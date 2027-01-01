// Floor 7: Talos, the bronze guard, on his rounds past five doors.
import { clamp, ease, track, random, poly } from "../../../tower/kit";
import { rect, box, disc, line, grad, halo, lit, say, pipe, star, INK, BRONZE } from "../../../tower/pen";
import { marble } from "../materials";

const REPO = ["Pyrium", "Alodi", "Diola", "Weat", "regional-codex"],
  BAY = (i) => ({ x: 28 + i * 118, y: 462, w: 102, h: 316 }),
  SHIP = ["#2f6fb8", "#1d8a74", "#eab63a", "#6a4fb0", "#d9607c"],
  RAIL = 128;
function helmet(o, x, y, s) {
  o.save();
  o.translate(x, y);
  o.scale(s, s);
  // crest, from ear to ear
  for (let i = 0; i <= 46; i++) {
    const a = -Math.PI * 0.97 + (i / 46) * Math.PI * 0.94,
      r1 = 128 - 6 * Math.abs(Math.sin(i * 1.7)) - 14 * Math.abs(Math.cos(a)) ** 3;
    line(
      o,
      [
        [Math.cos(a) * 82, -16 + Math.sin(a) * 82],
        [Math.cos(a) * r1, -16 + Math.sin(a) * r1],
      ],
      9.6,
      (i >> 2) % 3 === 1 ? "#f6ead0" : "#14324a",
    );
    line(
      o,
      [
        [Math.cos(a) * 84, -16 + Math.sin(a) * 84],
        [Math.cos(a) * (r1 - 5), -16 + Math.sin(a) * (r1 - 5)],
      ],
      1.6,
      "rgba(255,255,255,.22)",
    );
  }
  o.strokeStyle = "#4b2a12";
  o.lineWidth = 13;
  o.beginPath();
  o.arc(0, -16, 82, -Math.PI * 0.97, -Math.PI * 0.03);
  o.stroke();
  o.strokeStyle = "#eab876";
  o.lineWidth = 8.5;
  o.beginPath();
  o.arc(0, -16, 82, -Math.PI * 0.97, -Math.PI * 0.03);
  o.stroke();
  o.strokeStyle = "rgba(255,246,214,.8)";
  o.lineWidth = 1.6;
  o.beginPath();
  o.arc(0, -16, 84, -Math.PI * 0.9, -Math.PI * 0.1);
  o.stroke();
  const shell = new Path2D(
      "M0 -96 C46 -96 78 -66 79 -18 C80 14 74 34 72 54 C70 78 62 92 50 104 C40 114 26 121 17 124 L10 44 L-10 44 L-17 124 C-26 121 -40 114 -50 104 C-62 92 -70 78 -72 54 C-74 34 -80 14 -79 -18 C-78 -66 -46 -96 0 -96 Z",
    ),
    dark = new Path2D("M-62 -24 L62 -24 L60 40 L30 112 L-30 112 L-60 40 Z");
  o.fillStyle = "#1a0a04";
  o.fill(dark);
  const eye = (d) => {
    const p = new Path2D();
    p.moveTo(d * 10, -5);
    p.bezierCurveTo(d * 17, -25, d * 45, -27, d * 58, -7);
    p.bezierCurveTo(d * 47, 12, d * 22, 15, d * 10, 3);
    p.closePath();
    return p;
  };
  const b = new Path2D(shell);
  b.addPath(eye(1));
  b.addPath(eye(-1));
  for (const d of [-1, 1]) {
    o.fillStyle = "#fff0b4";
    o.fill(eye(d));
    o.save();
    o.clip(eye(d));
    halo(o, d * 33, -6, 44, "255,255,255", 1);
    o.restore();
  }
  o.fillStyle = grad(
    o,
    -80,
    0,
    80,
    0,
    [0, "#4b2a12"],
    [0.14, "#b0743a"],
    [0.34, "#ffe3ac"],
    [0.5, "#d2924a"],
    [0.76, "#9c6230"],
    [1, "#3a1e0d"],
  );
  o.fill(b, "evenodd");
  o.save();
  o.clip(b, "evenodd");
  o.fillStyle = grad(
    o,
    0,
    -96,
    0,
    124,
    [0, "rgba(255,244,214,.42)"],
    [0.3, "rgba(255,244,214,0)"],
    [0.7, "rgba(40,12,0,.1)"],
    [1, "rgba(40,12,0,.55)"],
  );
  o.fillRect(-90, -100, 180, 230);
  o.strokeStyle = "rgba(70,34,8,.55)";
  o.lineWidth = 2;
  for (const d of [-1, 1]) {
    o.beginPath();
    o.moveTo(d * 6, -38);
    o.bezierCurveTo(d * 24, -50, d * 56, -46, d * 70, -20);
    o.stroke();
    o.beginPath();
    o.moveTo(d * 64, 20);
    o.bezierCurveTo(d * 62, 62, d * 52, 86, d * 24, 104);
    o.stroke();
  }
  const r = random(9);
  for (let i = 0; i < 90; i++) {
    o.fillStyle = `rgba(${r() < 0.5 ? "60,26,4" : "255,236,190"},${r() * 0.16})`;
    o.beginPath();
    o.arc(-80 + r() * 160, -96 + r() * 220, 1 + r() * 5, 0, 7);
    o.fill();
  }
  o.restore();
  o.strokeStyle = "#4b2a12";
  o.lineWidth = 2.4;
  o.stroke(b);
  for (const d of [-1, 1]) {
    o.strokeStyle = "rgba(255,236,190,.85)";
    o.lineWidth = 2;
    o.stroke(eye(d));
  }
  // nose guard
  const nose = poly([
    [-8, -26],
    [8, -26],
    [11, 30],
    [0, 52],
    [-11, 30],
  ]);
  o.fillStyle = grad(o, -11, 0, 11, 0, [0, "#8d5727"], [0.4, "#ffe9b8"], [1, "#7d4a20"]);
  o.fill(nose);
  o.strokeStyle = "rgba(60,26,4,.7)";
  o.lineWidth = 1.4;
  o.stroke(nose);
  star(o, 0, -62, 17, { light: "#fff6d2", mid: "#ffd23c", dark: "#a8690c" });
  o.restore();
}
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
    for (let i = 0; i < 5; i++) {
      const b = BAY(i);
      box(o, b.x - 7, b.y - 7, b.w + 14, b.h + 10, 4, "#2a0e06");
      marble(o, b.x - 6, b.y - 42, b.w + 12, 38, 40 + i, { c: "#d9c6a4", d: "#9c835f" });
      say(o, REPO[i], b.x + 22, b.y - 16.5, REPO[i].length > 9 ? 15.6 : 19, INK, { st: "extra-condensed", w: 750 });
      disc(o, b.x + 9, b.y - 23, 8.5, "#2a0e06");
      rect(o, b.x, b.y, b.w, b.h, "#1b0a06");
      o.fillStyle = grad(o, 0, b.y, 0, b.y + b.h, [0, "#ffdf9a"], [0.4, "#c98646"], [1, "#5a2a12"]);
      o.fillRect(b.x, b.y, b.w, b.h);
      halo(o, b.x + b.w / 2, b.y + 20, 150, "255,240,190", 0.8);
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
    }
  },
  move(o, t, u) {
    const p =
        track(t, [
          [-0.55, -60],
          [1.2, 560, "linear"],
          [1.9, 590, "out"],
        ]) + 0,
      done = (i) => clamp((t - (-0.55 + ((BAY(i).x + 51 + 60) / 620) * 1.75) + 0.02) / 0.42);
    for (let i = 0; i < 5; i++) {
      const b = BAY(i),
        k = ease.glide(done(i)),
        on = done(i) > 0.05;
      o.save();
      o.beginPath();
      o.rect(b.x, b.y, b.w, b.h);
      o.clip();
      const bottom = b.y + b.h - (b.h - 34) * k;
      for (let y = bottom - 15; y > b.y - 16; y -= 15) {
        o.fillStyle = grad(o, 0, y, 0, y + 15, [0, "#e3e7e9"], [0.35, "#aab3b9"], [1, "#5f6a72"]);
        o.fillRect(b.x, y, b.w, 14);
        rect(o, b.x, y + 14, b.w, 1.4, "#2a3238");
      }
      box(o, b.x, bottom - 9, b.w, 11, 2, "#eab63a");
      rect(o, b.x, bottom - 9, b.w, 2, "#fff2bd");
      o.fillStyle = grad(o, 0, bottom, 0, bottom + 30, [0, "rgba(20,4,0,.5)"], [1, "rgba(20,4,0,0)"]);
      o.fillRect(b.x, bottom + 2, b.w, 30);
      o.restore();
      lit(o, () => halo(o, b.x + 9, b.y - 23, 26, on ? "70,240,140" : "255,70,40", 0.7));
      disc(o, b.x + 9, b.y - 23, 6, on ? "#62f2a6" : "#ff5a36");
      disc(o, b.x + 7.4, b.y - 25, 1.9, "rgba(255,255,255,.9)");
    }
    const y = 288 + Math.sin(u * 5) * 1.6,
      tilt = track(t, [
        [-0.55, 0.05],
        [0.9, 0.05],
        [1.35, -0.07, "inOut"],
        [1.8, 0, "inOut"],
      ]);
    lit(o, () => {
      for (const [a, b, k] of [
        [30, 58, 0.13],
        [42, 84, 0.1],
        [54, 112, 0.075],
        [64, 142, 0.055],
        [72, 170, 0.04],
      ]) {
        const g = o.createLinearGradient(0, y, 0, 778);
        g.addColorStop(0, `rgba(255,232,170,${k * 1.5})`);
        g.addColorStop(0.55, `rgba(255,224,150,${k})`);
        g.addColorStop(1, `rgba(255,214,130,${k * 0.5})`);
        o.fillStyle = g;
        o.fill(
          poly([
            [p - a, y],
            [p + a, y],
            [p + b, 778],
            [p - b, 778],
          ]),
        );
      }
      halo(o, p, 640, 190, "255,224,150", 0.16, 0.8, 1);
    });
    o.save();
    o.translate(p, RAIL);
    o.rotate(tilt);
    for (const d of [-1, 1]) {
      disc(o, d * 30, 0, 15, "#2a1208");
      disc(o, d * 30, 0, 12, "#c98a45");
      disc(o, d * 30, 0, 4, "#2a1208");
    }
    pipe(o, 0, 0, 0, 62, 18, BRONZE);
    box(o, -48, 8, 96, 12, 4, "#6b3f1c");
    rect(o, -48, 8, 96, 2, "#ffe6b4");
    helmet(o, 0, y - RAIL, 0.98);
    o.restore();
  },
};
