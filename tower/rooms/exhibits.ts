// The small movements in the rooms off the main hall. The walls and furniture are already painted.
// The painter also calls these functions to make the complete resting poses.
import type { Exhibit } from "../gallery";
import { clamp, keep, part, poly, track, type Point } from "../kit";
import { box, BRONZE, disc, GOLD, grad, halo, line, lit, pipe, rect, star, TAU, type Pen } from "../pen";
import type { Room } from "./room";

const cut: Point[] = [
  [-12, -183], [17, -113], [-16, -77], [21, -42], [-5, -4], [23, 31], [-24, 62], [12, 105], [-10, 185],
];

/** A common edge, two different enamels, and a single star when the rack closes. */
function half(o: Pen, side: number) {
  o.save();
  o.clip(poly([...cut, [side * 200, 200], [side * 200, -200]]));
  const gold = grad(o, -146, -126, 154, 158, [0, "#ffdb85"], [0.24, "#fff4ce"], [0.61, "#b06814"], [0.86, "#ffbd45"], [1, "#843b10"]);
  disc(o, 2, 10, 181, "#643019");
  disc(o, 0, 6, 181, "#bb6f1c");
  disc(o, 0, 1, 181, gold);
  disc(o, 0, 0, 173, "#793613");
  disc(o, 0, 0, 168, gold);
  disc(o, 0, 0, 143, "#502612");
  const enamel = side > 0 ? ["#9c4566", "#5d183c"] : ["#356b9a", "#163056"];
  disc(o, 0, 0, 139, grad(o, 0, -139, 0, 139, [0, enamel[0]], [1, enamel[1]]));
  for (let j = 0; j < 64; j++) {
    const a = (TAU * j) / 64;
    disc(o, 155 * Math.cos(a), 155 * Math.sin(a), 3.8, "#a3591c");
    disc(o, 155 * Math.cos(a) - 1, 155 * Math.sin(a) - 1, 3, "#fff2ac");
  }
  // The two roofs become the points of the same star.
  star(o, 0, 4, 118, { light: "#24162a", mid: "#24162a", dark: "#24162a" });
  star(o, 0, 0, 118);
  for (const a of [0.38, 1.18, 1.96, 2.75, 3.53, 4.32, 5.11, 5.89]) star(o, 108 * Math.cos(a), 108 * Math.sin(a), 11);
  o.beginPath();
  o.arc(0, 1, 181, 0, TAU);
  o.clip();
  line(o, cut, 8, "#69361a");
  line(o, cut, 4, "#ffd484");
  o.restore();
}

const token: Room = {
  settles: 2.5,
  move(o, t, u) {
    const fit = part(t, 0.3, 1.45, "inOut");
    for (const side of [-1, 1]) {
      const x = 318 + side * (87 - 85 * fit);
      const jaw = x + side * 95;
      box(o, jaw - 30, 471, 60, 148, 6, grad(o, jaw - 30, 0, jaw + 30, 0, [0, "#724119"], [0.3, "#ffe5a2"], [1, "#9b5315"]));
      for (const y of [559, 600]) {
        disc(o, jaw, y, 12, "#552d13");
        disc(o, jaw, y - 2, 8, "#e8a652");
      }
      o.save();
      o.translate(x, 361);
      keep(o, "token" + side, { x: -190, y: -190, w: 380, h: 390 }, (p) => half(p, side));
      o.restore();
    }
    lit(o, () => {
      const flash = clamp(1 - Math.abs(t - 1.83) * 2);
      halo(o, 318, 361, 122, "255,210,101", fit * (0.24 + 0.07 * Math.sin(u * 2) + 0.68 * flash));
    });
  },
};

const blocks: Room = {
  settles: 2.35,
  move(o, t, u) {
    const y = 317 + 127 * part(t, 0.28, 1.85, "glide");
    const centre = 318 + (444 - y) * 0.08 * Math.sin(t * 4);
    for (const x of [211, 425]) {
      const dx = x + centre - 318;
      pipe(o, x, 150, dx, y - 69, 6, GOLD);
      pipe(o, x, 150, x > 318 ? 551 : 85, 150, 5, GOLD);
      disc(o, dx, y - 68, 10, "#58331c");
    }
    o.save();
    o.translate(centre, y);
    keep(o, "drum", { x: -155, y: -137, w: 310, h: 142 }, (p) => {
      rect(p, -134, -120, 268, 119, grad(p, -134, 0, 134, 0, [0, "#e8bc85"], [0.25, "#ffeed0"], [1, "#987359"]));
      for (let i = 0; i < 10; i++) {
        const x = -131 + 26.8 * i;
        box(p, x, -114, 21.5, 108, 4, grad(p, x, 0, x + 21.5, 0, [0, "#36150060"], [1, "#fff9d399"]));
      }
      rect(p, -134, -120, 268, 3, "#fffbe3");
      box(p, -22, -24, 44, 24, 2, "#7b5631");
      line(p, [[-13, -3], [0, -16], [13, -3]], 5, "#ffe6a6");
      for (const x of [-107, 107]) {
        box(p, x - 13, -128, 26, 77, 4, "#54301b");
        pipe(p, x, -125, x, -54, 20, BRONZE);
        disc(p, x, -68, 7, "#ffcf52");
      }
    });
    o.restore();
    lit(o, () => halo(o, 318, 444, 48, "255,200,78", part(t, 2, 0.25) * (0.5 + 0.2 * Math.sin(2 * u))));
  },
};

const jar: Room = {
  settles: 2.9,
  move(o, t, u) {
    const open = track(t, [[0, 0], [0.34, 0], [1.3, 1], [2, 1], [2.51, 0.1, "in"], [2.62, 0.2], [2.82, 0.1]]);
    lit(o, () => {
      halo(o, 318, 274, 159, "255,158,36", 0.3 + 0.5 * open, 1, 0.3);
      halo(o, 318, 492, 67, "255,211,112", 0.48 + 0.19 * Math.sin(u * 2.2));
    });
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const p = part(t, 0.8 + j * 0.17, 1.24);
        if (p <= 0 || p >= 1) continue;
        const x = 318 + side * (40 + p * (165 + j * 18));
        const y = 273 - p * (129 + j * 18) + 12 * Math.sin(p * 7);
        o.save();
        o.translate(x, y);
        o.rotate(side * (0.6 + p * 6));
        o.scale(1, Math.max(0.18, Math.abs(Math.sin(p * 11))));
        star(o, 0, 0, 17, { light: "#731d20", mid: "#411621", dark: "#261221" });
        o.restore();
      }
    }
    o.save();
    o.translate(318, 277 - 65 * open);
    o.rotate(-open * 0.19);
    o.fillStyle = grad(o, -115, 0, 115, 0, [0, "#632318"], [0.34, "#ffb463"], [1, "#752218"]);
    o.fill(new Path2D("M-125 0 Q-90 -22 -19 -27 L-14 -42 H14 L19 -27 Q90 -22 125 0 Z"));
    pipe(o, -126, -1, 126, -1, 13, BRONZE);
    disc(o, 0, -43, 15, "#572220");
    star(o, 0, -43, 11);
    o.restore();
  },
};

const catalogue: Room = {
  settles: 2.1,
  move(o, t, u) {
    const cord = new Path2D("M456 643 C605 638 603 502 603 432 V288 Q603 226 548 226 H381");
    const k = part(t, 0.2, 1.48, "glide");
    o.save();
    o.setLineDash([735 * k, 1000]);
    for (const [w, c] of [[9, "#733913"], [5, "#ffcd37"], [1.5, "#fff9bf"]] as const) {
      o.lineWidth = w;
      o.strokeStyle = c;
      o.stroke(cord);
    }
    o.restore();
    for (const [x, y] of [[456, 643], [381, 226]]) {
      disc(o, x, y, 15, "#653916");
      star(o, x, y, 14);
      lit(o, () => halo(o, x, y, 52, "255,202,68", (x === 381 ? part(t, 1.5, 0.46) : 1) * (0.53 + 0.16 * Math.sin(2 * u))));
    }
  },
};

const breeze: Room = {
  settles: 2.6,
  move(o, t, u) {
    const turn = 3.5 * part(t, 0.05, 2.3, "glide") + 0.38 * Math.sin(u * 1.5);
    o.save();
    o.translate(318, 165);
    o.scale(Math.cos(turn), 1);
    pipe(o, -108, 0, 119, 0, 8, GOLD);
    o.fillStyle = grad(o, 0, -18, 0, 18, [0, "#fff8c5"], [0.5, "#ffce50"], [1, "#965021"]);
    o.fill(poly([[77, -19], [135, 0], [77, 19], [90, 0]]));
    for (const x of [-122, -94, -66])
      o.fill(poly([[x, -18], [x + 20, -18], [x + 39, 0], [x + 20, 18], [x, 18], [x + 17, 0]]));
    o.restore();
    disc(o, 318, 165, 14, "#7e4610");
    star(o, 318, 165, 14);
    for (let j = 0; j < 4; j++) {
      const at = ((u * 0.21 + 0.28 * j) % 1) * 910 - 210;
      const y = 215 + j * 52;
      const sweep = new Path2D(`M${at - 66} ${y}q52 18 104 -7c49 -20 44 18 22 16`);
      o.lineWidth = 3;
      o.strokeStyle = grad(o, at - 66, y, at + 70, y, [0, "#fffbe400"], [1, "#fffbe4e6"]);
      o.stroke(sweep);
    }
  },
};

/** A layered flame with its root fixed at the wick or among the coals. */
function flame(o: Pen, x: number, y: number, size: number, u: number) {
  o.save();
  o.translate(x, y);
  o.scale(size, size);
  for (let i = 0; i < 3; i++) {
    const d = Math.sin(4 * u + i) * 12 + Math.sin(6.3 * u) * 6;
    o.fillStyle = ["#f26213", "#ffb224", "#fff3ad"][i];
    o.fill(new Path2D(`M0 2 C-49 -6 ${-16 - d} -46 ${d} ${-100 + 12 * Math.sin(5 * u + i)}
      C${d + 1} -67 ${49 + d} -13 0 2Z`));
    o.scale(0.7, 0.72);
  }
  o.restore();
}

const fire: Room = {
  settles: 1.9,
  move(o, t, u) {
    const rise = 0.37 + part(t, 0.12, 1.65, "out") * 0.63;
    const flicker = Math.sin(u * 4) * 0.11;
    lit(o, () => halo(o, 318, 412, 330, "255,122,20", rise * (0.66 + flicker)));
    for (const [j, size] of [[-3, 1.1], [3, 1.3], [-2, 2.1], [2, 1.74], [-1, 1.5], [1, 2.62], [0, 2.1]])
      flame(o, 318 + j * 45, 504 - 2 * Math.abs(j), rise * size, u + j * 3.6);
    lit(o, () => {
      halo(o, 318, 489, 159, "255,165,49", 0.82 + flicker, 1.6, 0.4);
      for (let i = 0; i < 25; i++) {
        const p = (i * 0.77 + u * (0.33 + (i % 5) * 0.059)) % 1;
        const a = 318 + Math.sin(9 * i) * 136 + Math.sin(p * 6 + i) * 19;
        const b = 499 - p * rise * 298;
        disc(o, a, b, (1 - p) * 4, "#ffae44");
      }
    });
  },
};

const lamp: Room = {
  settles: 2.9,
  move(o, t, u) {
    const glow = 0.32 + 0.68 * part(t, 0.1, 0.68);
    lit(o, () => halo(o, 100, 352, 258, "255,152,50", glow * (0.76 + 0.08 * Math.sin(u * 4))));
    flame(o, 83, 431, glow * 1.4, u);
    for (let i = 0; i < 4; i++) {
      const finish = 0.75 + i * 0.52;
      const a = part(t, finish, 0.12);
      const b = part(t, finish + 0.12, 0.26);
      const y = 299 + 56 * i;
      if (a > 0)
        line(o, [[350, y], [350 + a * 7, y + 9 * a], [357 + b * 17, y + 9 - b * 23]], 6, "#106042", "round");
    }
  },
};

const harvest: Room = {
  settles: 2.2,
  move(o, t, u) {
    const fall = track(t, [[0, 0], [0.44, 0], [1.65, 1, "in"], [1.83, 0.93, "out"], [2, 1, "in"]]);
    const x = 298 - Math.sin(fall * Math.PI / 2) * 53;
    const y = 522 + fall * 132;
    o.save();
    o.translate(x, y);
    o.rotate(4 * fall);
    box(o, -14, -16, 28, 32, 10, grad(o, -9, -9, 9, 9, [0, "#ff8e5b"], [0.6, "#e32031"], [1, "#7e1021"]));
    disc(o, -5, -9, 4, "#fff3bf");
    o.restore();
    lit(o, () => {
      halo(o, x, y, 43, "255,165,48", 0.54 + 0.18 * Math.sin(u * 2.8));
      halo(o, 245, 669, 61, "255,205,72", 0.38 * fall);
    });
  },
};

export const gestures = {
  roomie: token,
  vora: blocks,
  "agentrisk-daas": jar,
  "local-rag-api": catalogue,
  weatherise: breeze,
  ignis: fire,
  lantern: lamp,
  diola: harvest,
} satisfies Record<Exhibit, Room>;
