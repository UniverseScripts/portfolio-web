// Alodi's prize on the roof. In the Iliad (book 23) third prize in the chariot race is a new cauldron that holds four
// measures. The team had four members, so four bands run round it, and each can be lit.
import { mix } from "../../tower/kit";
import { disc, grad, halo, key, line, rect, star, TAU } from "../../tower/pen";
import { PRIZE_BOX, STONE } from "../../tower/prize";
import { marble } from "./materials";

const TOP = -STONE.h; // where the cauldron stands
const B = (p, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k]);
};
const PROFILE = [
  [
    [64, -120],
    [104, -108],
    [106, -56],
    [72, -30],
  ],
  [
    [72, -30],
    [50, -13],
    [24, -8],
    [0, -8],
  ],
].flatMap((p) => Array.from({ length: 41 }, (_, i) => B(p, i / 40)));
const wide = (y) => {
  for (let i = 1; i < PROFILE.length; i++)
    if (PROFILE[i][1] >= y) {
      const a = PROFILE[i - 1],
        b = PROFILE[i];
      return mix(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1));
    }
  return 0;
};
/** A point on the belly: `a` runs round it, from -90 to 90 degrees. Seen a little from above, every ring hangs down in the middle. */
const on = (a, y) => [wide(y) * Math.sin(a), y + 8 * Math.cos(a)],
  ring = (y) => Array.from({ length: 41 }, (_, i) => on(mix(-1.57, 1.57, i / 40), y));
const belly = (o) => {
  o.beginPath();
  PROFILE.forEach(([x, y], i) => (i ? o.lineTo(x, y) : o.moveTo(x, y)));
  for (let i = PROFILE.length - 1; i >= 0; i--) o.lineTo(-PROFILE[i][0], PROFILE[i][1]);
  o.closePath();
};
const BAND = [
  [-39, -23],
  [-61, -43],
  [-83, -65],
  [-105, -87],
]; // the four measures, from the bottom up
const FRIEZE = [
  (o, [a, b]) => {
    for (let i = -8; i <= 8; i++) {
      const q = i * 0.185;
      o.beginPath();
      for (const p of [on(q - 0.078, b), on(q, a), on(q + 0.078, b)]) o.lineTo(...p);
      o.closePath();
      o.fill();
    }
  },
  (o, [a, b]) => {
    const n = 13,
      m = (a + b) / 2,
      h = (b - a) / 2 - 2.2;
    line(
      o,
      Array.from({ length: n * 22 + 1 }, (_, i) => {
        const t = (i / 22) * TAU;
        return on(-1.5 + 3 * (i / (n * 22)) - 0.064 * Math.sin(t), m - h * Math.cos(t));
      }),
      2.1,
      o.strokeStyle,
      "round",
    );
  },
  (o, [a, b]) =>
    line(
      o,
      key(0, 0, 9, 1).map(([x, y]) => on(-1.5 + (3 * x) / 45, mix(b - 1.6, a + 1.6, y / 4))),
      2.3,
      o.strokeStyle,
    ),
  (o, [a, b]) => {
    for (let i = -9; i <= 9; i++) {
      const q = i * 0.165;
      line(o, [on(q, a + 2.4), on(q, b - 3.4)], 5.4 * Math.cos(q) + 0.5, o.strokeStyle, "round");
    }
  },
];
// bronze, as third place is today: redder and darker than the brass of the lift
const METAL = (o, w) =>
  grad(
    o,
    -w,
    0,
    w,
    0,
    [0, "#6a3015"],
    [0.08, "#b3683a"],
    [0.2, "#ffd9b4"],
    [0.33, "#de9660"],
    [0.55, "#a95f31"],
    [0.8, "#612c13"],
    [0.93, "#3e1a0c"],
    [1, "#a05c48"],
  );

/** Everything about it that stands still. The origin is the middle of its foot, up is minus. */
export function paintPrize(o) {
  const { w, h } = STONE;
  o.fillStyle = "rgba(40,14,20,.5)";
  o.beginPath();
  o.ellipse(8, 1, w / 2 + 12, 4, 0, 0, 7);
  o.fill();
  marble(o, -w / 2 - 9, -11, w + 18, 11, 71, { c: "#e6d6ba", d: "#a8916f" });
  marble(o, -w / 2, -h + 10, w, h - 20, 72, { c: "#ead9bd", d: "#b39a78" });
  rect(o, -w / 2, -h + 10, w, 4, "rgba(60,26,20,.34)");
  rect(o, -w / 2, -12, w, 1.4, "rgba(60,26,20,.4)");
  marble(o, -w / 2 - 6, -h, w + 12, 11, 73, { c: "#f6ead4", d: "#c9b18c" });
  rect(o, -w / 2 - 6, -h, w + 12, 1.6, "#fffdf6");
  rect(o, w / 2 - 5, -h + 11, 5, h - 22, "rgba(70,34,30,.2)");
  o.save();
  o.translate(0, TOP);
  for (let i = 0; i < 6; i++) {
    o.fillStyle = "rgba(44,16,10,.13)";
    o.beginPath();
    o.ellipse(9 + i, 1, 40 + i * 8, 2.4 + i * 0.5, 0, 0, 7);
    o.fill();
  }
  // the foot
  o.fillStyle = METAL(o, 46);
  o.beginPath();
  o.moveTo(-27, -14);
  o.quadraticCurveTo(-29, -4, -44, -1);
  o.lineTo(-44, 1.5);
  o.lineTo(44, 1.5);
  o.lineTo(44, -1);
  o.quadraticCurveTo(29, -4, 27, -14);
  o.fill();
  rect(o, -44, -1.6, 88, 1.1, "rgba(255,226,196,.7)");
  rect(o, -27, -11, 54, 4, "rgba(50,18,6,.45)");
  // the belly: bright towards the star, dark below, a little light back from the stone
  belly(o);
  o.fillStyle = METAL(o, 100);
  o.fill();
  o.save();
  belly(o);
  o.clip();
  o.fillStyle = grad(
    o,
    0,
    -120,
    0,
    -8,
    [0, "rgba(255,238,214,.34)"],
    [0.34, "rgba(255,238,214,0)"],
    [0.62, "rgba(66,24,6,.12)"],
    [1, "rgba(44,12,10,.66)"],
  );
  o.fillRect(-110, -122, 220, 120);
  for (const y of [-18, -40, -62, -84, -106]) {
    line(o, ring(y + 0.9), 2.6, "rgba(64,26,8,.76)");
    line(o, ring(y + 2.5), 1.1, "rgba(255,226,190,.62)");
  }
  BAND.forEach((b, i) => {
    for (const [d, c] of [
      [1.3, "rgba(255,226,190,.5)"],
      [0, "#4e230e"],
    ]) {
      o.save();
      o.translate(d * 0.3, d);
      o.fillStyle = o.strokeStyle = c;
      FRIEZE[i](o, b);
      o.restore();
    }
  });
  halo(o, -56, -84, 40, "255,246,232", 0.6, 0.3, 1);
  halo(o, -46, -113, 26, "255,252,244", 0.75, 1.5, 0.2);
  halo(o, 66, -40, 46, "255,140,110", 0.32, 0.6, 1);
  halo(o, 0, -8, 60, "255,226,190", 0.42, 1, 0.16);
  o.restore();
  o.save();
  belly(o);
  o.clip();
  o.lineWidth = 3;
  o.strokeStyle = "rgba(255,180,146,.5)";
  o.beginPath();
  PROFILE.slice(8, 62).forEach(([x, y], i) => (i ? o.lineTo(x - 1, y) : o.moveTo(x - 1, y)));
  o.stroke();
  o.restore();
  // two rings to carry it by
  for (const d of [-1, 1]) {
    const x = d * (wide(-94) + 3),
      hi = d < 0 ? "#ffdcb4" : "#cf8c5a";
    for (const [lw, c, q] of [
      [8.4, "rgba(40,14,8,.55)", 2.2],
      [7.4, "#4e230e", 0],
      [4.6, "#a8602f", -0.5],
      [1.9, hi, -1.5],
    ]) {
      o.lineWidth = lw;
      o.strokeStyle = c;
      o.beginPath();
      o.arc(x + d * 7 + (q > 0 ? 2 : 0), -74 + q, 17.5, 0, 7);
      o.stroke();
    }
    disc(o, x, -94, 10.4, "#431c0a");
    disc(o, x, -94.6, 9.3, d < 0 ? "#e2a06c" : "#a8602f");
    star(o, x, -94.6, 8, { light: "#ffe6c8", mid: "#c9854f", dark: "#5c2810" });
  }
  // the lip, and the dark inside
  const lip = (y, rx, ry, c) => {
    o.fillStyle = c;
    o.beginPath();
    o.ellipse(0, y, rx, ry, 0, 0, 7);
    o.fill();
  };
  rect(o, -70, -122, 140, 9, "rgba(50,18,6,.4)");
  lip(-117, 79, 9.6, "#3e1a0c");
  rect(o, -79, -124, 158, 7, METAL(o, 79));
  lip(-118, 79, 9.2, METAL(o, 79));
  lip(-124.5, 79, 9.2, METAL(o, 79));
  o.lineWidth = 1.3;
  o.strokeStyle = "rgba(255,240,220,.95)";
  o.beginPath();
  o.ellipse(0, -124.5, 78, 8.6, 0, Math.PI * 0.04, Math.PI * 1.1);
  o.stroke();
  lip(-124.8, 68.5, 6.2, grad(o, -68, 0, 68, 0, [0, "#260c05"], [0.6, "#431c0a"], [1, "#8a4b2a"]));
  o.restore();
}

/** The light of one band, from the lowest (0) to the highest (3). It is added to the picture. */
function paintBand(o, i) {
  o.translate(0, TOP);
  for (const [blur, c] of [
    [22, "rgba(255,140,40,.62)"],
    [7, "rgba(255,196,96,.8)"],
    [0, "#ffe7ae"],
  ]) {
    o.save();
    belly(o);
    o.clip();
    o.shadowColor = blur ? c : "transparent";
    o.shadowBlur = blur;
    o.fillStyle = o.strokeStyle = blur ? "rgba(255,190,96,.55)" : c;
    FRIEZE[i](o, BAND[i]);
    o.restore();
  }
}
/** Five pictures in a row: the prize, then the light of its four bands. */
export function paintPrizeSheet(o) {
  for (let i = 0; i < 5; i++) {
    o.save();
    o.translate(i * PRIZE_BOX.w - PRIZE_BOX.x, -PRIZE_BOX.y);
    if (i) paintBand(o, i - 1);
    else paintPrize(o);
    o.restore();
  }
}
