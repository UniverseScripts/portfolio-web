// The sky: wine-dark, as Homer called the sea, with the dust of the Milky Way. It hangs behind the whole page in three
// layers: soft clouds, which may be small, and two tiles of sharp stars of different sizes, so that no pattern shows.
import { random, mix, clamp, ease } from "../../tower/kit";
import { disc, halo, line, rect, TAU } from "../../tower/pen";

/** The clouds are painted this big and shown twice as big. */
export const CLOUDS = { w: 880, h: 1020 };

function field(seed) {
  const r = random(seed);
  const g = new Float32Array(65536).map(r);
  const at = (a, b) => g[((a & 255) << 8) | (b & 255)];
  return (x, y) => {
    const X = Math.floor(x);
    const Y = Math.floor(y);
    const u = ease.glide(x - X);
    const v = ease.glide(y - Y);
    return mix(mix(at(X, Y), at(X + 1, Y), u), mix(at(X, Y + 1), at(X + 1, Y + 1), u), v);
  };
}
/** Noise in layers, each finer and weaker than the one before. */
function fbm(n, x, y, layers = 5) {
  let sum = 0;
  let a = 0.5;
  let f = 1;
  for (let i = 0; i < layers; i++) {
    sum += a * n(x * f + i * 17.3, y * f + i * 9.1);
    f *= 2.03;
    a *= 0.5;
  }
  return sum;
}
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const ramp = (stops) => {
  const s = stops.map(([at, c]) => [at, rgb(c)]);
  return (t) => {
    let i = 1;
    while (i < s.length - 1 && t > s[i][0]) i++;
    const k = clamp((t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    return s[i - 1][1].map((v, j) => mix(v, s[i][1][j], k));
  };
};
const HIGH = ramp([
  [0, "#12050d"],
  [0.2, "#260a1c"],
  [0.4, "#4a142d"],
  [0.6, "#7c2a3a"],
  [0.8, "#b4543f"],
  [1, "#e9a364"],
]);
const DEEP = ramp([
  [0, "#070a11"],
  [0.22, "#0e1b25"],
  [0.42, "#183539"],
  [0.62, "#335a53"],
  [0.82, "#8d8457"],
  [1, "#e0bb78"],
]);

export function paintClouds(o) {
  const q = 2;
  const w = CLOUDS.w / q;
  const h = CLOUDS.h / q;
  const n = field(3);
  const m = field(8);
  const low = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const lo = low.getContext("2d");
  const img = lo.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const X = x / 105;
      const Y = y / 105;
      const a = fbm(n, X * 1.3, Y * 1.3);
      const b = fbm(m, X * 1.1 + 5, Y * 1.1 + 2);
      const t = fbm(n, X * 1.5 + a * 2.6, Y * 1.5 + b * 2.6, 6);
      // three arms of the Milky Way, each with a dark lane in it and bright threads
      const sway = 0.1 * Math.sin(X * 1.7) + (a - 0.5) * 0.34;
      const arm = (at, fall, wide) => Math.exp(-(((Y - (at - X * fall) - sway) / wide) ** 2));
      const band = arm(0.8, 0.15, 0.3) + 0.5 * arm(3.15, 0.24, 0.34) + 0.5 * arm(4.5, 0.1, 0.3);
      const lane = clamp((fbm(m, X * 1.5 + 9 + a, Y * 5.2 + 1) - 0.44) * 4.4);
      const thread = 1 - Math.abs(2 * fbm(n, X * 2.6 + b * 2, Y * 3.6 + a * 2, 6) - 1);
      const dust =
        0.1 + 0.34 * clamp(t - 0.36) * (0.5 + b) + band * (0.18 + 0.72 * t * t + 0.5 * thread ** 5 * t) - lane * band * 0.42;
      const D = clamp(1 - Math.exp(-1.5 * Math.max(0, dust)));
      // further down the wine turns into deep sea
      const k = ease.glide(clamp((y / h - 0.36) / 0.4 + (a - 0.5) * 0.5));
      const high = HIGH(D);
      const deep = DEEP(D);
      for (let c = 0; c < 3; c++) img.data[(y * w + x) * 4 + c] = mix(high[c], deep[c], k);
      img.data[(y * w + x) * 4 + 3] = 255;
    }
  lo.putImageData(img, 0, 0);
  o.imageSmoothingQuality = "high";
  o.drawImage(low, 0, 0, CLOUDS.w, CLOUDS.h);
}

const TINTS = ["255,243,222", "255,214,150", "255,180,150", "190,220,255"];
/** A tile of stars that fits to itself on all four sides: `dust` tiny ones, `bright` with a glow and a cross. */
export function paintStars(o, { w, h, seed, dust, bright, big }) {
  const r = random(seed);
  const around = (x, y, reach, paint) => {
    for (const dx of [0, -w, w])
      for (const dy of [0, -h, h])
        if (x + dx > -reach && x + dx < w + reach && y + dy > -reach && y + dy < h + reach) paint(x + dx, y + dy);
  };
  for (let i = 0; i < dust; i++) {
    const b = r() ** 5;
    const c = TINTS[Math.floor(r() * 4)];
    const s = 0.45 + b * 1.3;
    around(r() * w, r() * h, 3, (x, y) => disc(o, x, y, s, `rgba(${c},${0.24 + b * 0.7})`));
  }
  for (let i = 0; i < bright; i++) {
    const b = r() ** 3;
    const s = big * (0.5 + b);
    const c = TINTS[Math.floor(r() * 4)];
    around(r() * w, r() * h, s * 10, (x, y) => {
      halo(o, x, y, s * 9, c, 0.16 + b * 0.2);
      disc(o, x, y, s, `rgba(${c},${0.65 + b * 0.35})`);
      if (b < 0.42) return;
      for (const [dx, dy] of [
        [s * 9, 0],
        [0, s * 9],
      ])
        line(
          o,
          [
            [x - dx, y - dy],
            [x + dx, y + dy],
          ],
          0.7,
          `rgba(${c},.4)`,
        );
    });
  }
}

/** A ball in the light of a star that stands to the upper left. */
export function ball(o, r, { c, d, l, seed = 1, bands = 6, tilt = -0.3, rough = 1, dark = 0.86, aim = [-0.5, -0.42] }) {
  const R = random(seed);
  o.save();
  o.beginPath();
  o.arc(0, 0, r, 0, 7);
  o.clip();
  rect(o, -r, -r, 2 * r, 2 * r, c);
  o.save();
  o.rotate(tilt);
  o.filter = `blur(${Math.max(0.6, r * 0.012)}px)`;
  let y = -r * 1.05;
  for (let i = 0; i < bands * 2 && y < r; i++) {
    const h = r * (0.06 + R() * 0.3);
    const bow = r * 0.16 * (1 - ((y + r) / r - 1) ** 2) + r * 0.05;
    o.fillStyle = R() < 0.5 ? l : d;
    o.globalAlpha = 0.12 + R() * 0.3;
    o.beginPath();
    o.moveTo(-r * 1.1, y);
    o.quadraticCurveTo(0, y + bow, r * 1.1, y);
    o.lineTo(r * 1.1, y + h);
    for (let x = 1; x >= -1; x -= 0.125)
      o.lineTo(x * r * 1.1, y + h + bow * (1 - x * x) * 0.5 + (R() - 0.5) * r * 0.035 * rough);
    o.closePath();
    o.fill();
    y += h * (0.7 + R() * 0.9);
  }
  o.filter = "none";
  o.globalAlpha = 1;
  for (let i = 0; i < r * 2.4 * rough; i++) {
    o.fillStyle = R() < 0.5 ? "rgba(255,255,255,.055)" : "rgba(0,0,0,.075)";
    const a = R() * TAU;
    const e = Math.sqrt(R()) * r;
    o.beginPath();
    o.ellipse(Math.cos(a) * e, Math.sin(a) * e, r * (0.02 + R() * 0.075), r * (0.008 + R() * 0.022), 0, 0, 7);
    o.fill();
  }
  o.restore();
  const g = o.createRadialGradient(aim[0] * r, aim[1] * r, r * 0.08, aim[0] * r * 0.5, aim[1] * r * 0.5, r * 1.42);
  g.addColorStop(0, "rgba(255,244,214,.34)");
  g.addColorStop(0.34, "rgba(255,244,214,0)");
  g.addColorStop(0.52, "rgba(12,2,10,.1)");
  g.addColorStop(0.78, `rgba(12,2,10,${dark * 0.72})`);
  g.addColorStop(1, `rgba(12,2,10,${dark})`);
  o.fillStyle = g;
  o.fillRect(-r, -r, 2 * r, 2 * r);
  o.restore();
  // the edge that looks towards the star
  o.save();
  o.beginPath();
  o.arc(0, 0, r - r * 0.012, 0, 7);
  o.clip();
  o.strokeStyle = "rgba(255,240,205,.72)";
  o.lineWidth = Math.max(1, r * 0.03);
  o.beginPath();
  o.arc(r * 0.035, r * 0.03, r * 1.01, Math.PI * 0.86, Math.PI * 1.62);
  o.stroke();
  o.restore();
}

/** The big planet with its rings, low on the right. Its middle is the origin, its radius 150. */
export function paintFarPlanet(o) {
  const r = 150;
  const tilt = -0.42;
  const rings = (front) => {
    o.save();
    o.rotate(tilt);
    for (const [k, w, c] of [
      [1.42, 9, "rgba(214,160,110,.42)"],
      [1.58, 16, "rgba(240,196,140,.5)"],
      [1.78, 20, "rgba(226,170,116,.42)"],
      [1.94, 7, "rgba(200,140,100,.34)"],
      [2.06, 3, "rgba(240,200,150,.4)"],
    ]) {
      o.strokeStyle = c;
      o.lineWidth = w;
      o.beginPath();
      o.ellipse(0, 0, r * k, r * k * 0.24, 0, front ? 0 : TAU / 2, front ? TAU / 2 : TAU);
      o.stroke();
    }
    o.restore();
  };
  rings(false);
  ball(o, r, { c: "#b5673f", d: "#6e2f2a", l: "#f0b878", seed: 12, bands: 8, tilt });
  rings(true);
}
