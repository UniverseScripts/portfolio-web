// Floor 3: the post of Hermes, where every letter takes one of two tubes.
import { clamp, mix, poly, trail, bez } from "../../../tower/kit";
import { rect, box, disc, line, grad, halo, lit, soft, TAU } from "../../../tower/pen";
import { feather } from "../../../tower/rooms/architecture";
import { plate } from "../materials";

const MAIN = bez([-30, 282], [90, 282], [190, 282], [268, 282], 12),
  LEFT = [...bez([268, 282], [196, 300], [118, 340], [118, 452], 26), [118, 600]],
  RIGHT = [...bez([268, 282], [352, 284], [470, 296], [470, 392], 26), [470, 450]],
  GO = { l: trail([...MAIN, ...LEFT.slice(1)]), r: trail([...MAIN, ...RIGHT.slice(1)]) },
  HEAD = trail(MAIN).L;
const tube = (o, pts, w = 42) => {
    line(o, pts, w + 5, "rgba(0,0,0,.34)");
    line(o, pts, w, "rgba(206,232,240,.9)");
    line(o, pts, w - 5, "#27313b");
    line(o, pts, w - 5, "rgba(140,190,205,.16)");
    o.save();
    o.translate(-w * 0.14, -w * 0.18);
    line(o, pts, 5, "rgba(255,255,255,.34)");
    o.restore();
  },
  ringOn = (o, tr, s, w = 54) => {
    const [x, y, a] = tr.at(s);
    o.save();
    o.translate(x, y);
    o.rotate(a);
    o.fillStyle = grad(o, 0, -w / 2, 0, w / 2, [0, "#8d5727"], [0.25, "#ffe6b4"], [0.55, "#c98a45"], [1, "#4b2a12"]);
    o.beginPath();
    o.roundRect(-9, -w / 2, 18, w, 3);
    o.fill();
    rect(o, -1, -w / 2, 2, w, "rgba(40,16,4,.5)");
    o.restore();
  };
const WIN = (i, j) => [366 + i * 42, 520 + j * 40];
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
    box(o, 60, 622, 116, 62, 7, "#143028");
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
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 6; i++) {
        const [x, y] = WIN(i, j);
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
    // glass and brass
    tube(o, MAIN);
    tube(o, RIGHT);
    tube(o, LEFT);
    for (const s of [60, 190]) ringOn(o, trail(MAIN), s);
    ringOn(o, trail(LEFT), 120);
    ringOn(o, trail(LEFT), trail(LEFT).L - 8, 62);
    ringOn(o, trail(RIGHT), 110);
    ringOn(o, trail(RIGHT), trail(RIGHT).L - 8, 62);
    ringOn(o, trail(LEFT), 230);
  },
  move(o, t, u) {
    const speed = 560,
      every = 0.36,
      go = (n) => {
        const m = ((n % 9) + 9) % 9,
          hard = m % 2 === 1;
        return { hard, right: hard || m === 4 };
      };
    let flash = 0,
      flashBig = 0,
      tilt = 0;
    const first = Math.floor((u - 3) / every);
    for (let n = first; n <= first + 9; n++) {
      const age = u - n * every,
        s = age * speed;
      if (age < 0) continue;
      const g = go(n),
        tr = g.right ? GO.r : GO.l,
        near = clamp(1 - Math.abs(s - HEAD) / 110);
      if (near > 0) tilt += (g.right ? 1 : -1) * near;
      const late = s - tr.L;
      if (late > 0) {
        const f = Math.exp(-late / (g.right ? 300 : 110));
        if (g.right) flashBig = Math.max(flashBig, f);
        else flash = Math.max(flash, f);
        continue;
      }
      const [x, y, a] = tr.at(s);
      o.save();
      o.translate(x, y);
      o.rotate(a);
      box(o, -21, -13, 42, 26, 11, "#1a1014");
      box(o, -20, -12, 40, 24, 10, g.hard ? "#e0532e" : "#3fae7a");
      box(o, -16, -9, 32, 5, 2.5, "rgba(255,255,255,.5)");
      for (const d of [-1, 1]) box(o, d * 15 - 4.5, -12.6, 9, 25.2, 3, "#eab63a");
      o.restore();
    }
    // the switch, with the winged cap of Hermes
    o.save();
    o.translate(268, 282);
    disc(o, 4, 9, 56, "rgba(0,0,0,.4)");
    disc(o, 0, 0, 54, "#4b2a12");
    o.fillStyle = grad(o, -50, -50, 50, 50, [0, "#ffe6b4"], [0.45, "#c98a45"], [1, "#6b3f1c"]);
    o.beginPath();
    o.arc(0, 0, 51, 0, 7);
    o.fill();
    disc(o, 0, 0, 38, "#2a171f");
    disc(o, 0, 0, 35, "#1b232b");
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.39;
      disc(o, Math.cos(a) * 44.5, Math.sin(a) * 44.5, 3.2, "#5b3315");
      disc(o, Math.cos(a) * 44.5 - 0.8, Math.sin(a) * 44.5 - 0.8, 1.3, "#ffe9b8");
    }
    o.save();
    o.rotate(clamp(tilt, -1, 1) * 0.66);
    o.fillStyle = grad(o, -8, 0, 8, 0, [0, "#fff2bd"], [0.5, "#eab63a"], [1, "#8a5f0c"]);
    o.fill(
      poly([
        [-6, -24],
        [6, -24],
        [6, 10],
        [15, 10],
        [0, 32],
        [-15, 10],
        [-6, 10],
      ]),
    );
    o.restore();
    disc(o, 0, 0, 5, "#5b3315");
    const flap = 0.5 + 0.5 * Math.sin(u * 17);
    for (const d of [-1, 1]) {
      o.save();
      o.translate(d * 40, -62);
      o.scale(d, 1);
      o.rotate(-0.5 - flap * 0.24);
      for (let j = 5; j >= 0; j--) feather(o, j * 4, j * 4.5, -0.34 + j * 0.16, 74 - j * 7, 15);
      o.restore();
    }
    o.fillStyle = grad(o, -46, 0, 46, 0, [0, "#8d5727"], [0.28, "#ffe6b4"], [0.55, "#c98a45"], [1, "#4b2a12"]);
    o.beginPath();
    o.moveTo(-42, -52);
    o.bezierCurveTo(-44, -98, 44, -98, 42, -52);
    o.fill();
    o.fillStyle = grad(o, -66, 0, 66, 0, [0, "#6b3f1c"], [0.3, "#f6cf8e"], [0.6, "#b0743a"], [1, "#3a1e0d"]);
    o.beginPath();
    o.ellipse(0, -52, 64, 10, 0, 0, 7);
    o.fill();
    o.strokeStyle = "rgba(255,240,205,.7)";
    o.lineWidth = 1.4;
    o.beginPath();
    o.ellipse(0, -53.5, 62, 8, 0, Math.PI, TAU);
    o.stroke();
    disc(o, 0, -87, 5, "#ffe6b4");
    o.restore();
    // both models answer
    const g = flash;
    box(
      o,
      60,
      622,
      116,
      62,
      7,
      `rgb(${Math.round(mix(20, 190, g))},${Math.round(mix(48, 245, g))},${Math.round(mix(40, 205, g))})`,
    );
    for (let i = 0; i < 4; i++)
      rect(o, 72, 634 + i * 11.5, 26 + ((i * 23 + Math.floor(u * 8) * 17) % 62), 5, g > 0.4 ? "#1d7a54" : "#5fb890");
    lit(o, () => {
      halo(o, 118, 650, 130, "110,240,170", 0.34 * g);
      halo(o, 480, 640, 300, "255,150,90", 0.3 * flashBig);
    });
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 6; i++) {
        const [x, y] = WIN(i, j),
          f = clamp(flashBig * 1.5 - 0.18 * ((i * 7 + j * 5 + Math.floor(u * 6)) % 5));
        if (f <= 0.02) continue;
        o.globalAlpha = f;
        box(o, x, y, 33, 31, 4, `rgb(255,${168 + ((i * 31 + j * 17) % 50)},${90 + ((i * 13 + j * 29) % 50)})`);
        box(o, x + 4, y + 4, 25, 10, 3, "rgba(255,255,255,.42)");
        o.globalAlpha = 1;
      }
    disc(o, 590, 478, 7, flashBig > 0.25 ? "#ffb060" : "#4a5866");
  },
};
