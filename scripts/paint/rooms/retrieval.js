// Floor 5: Ariadne’s thread, which runs to the right drawer.
import { bez, clamp, ease, mix, part, random, trail } from "../../../tower/kit";
import { rect, box, disc, line, grad, halo, lit, say, soft } from "../../../tower/pen";
import { ground, round, wood } from "../materials";

const C = { x: 170, y: 198, w: 86, h: 74, n: 5, m: 7 },
  slot = (c, r) => ({ x: C.x + c * C.w, y: C.y + r * C.h, w: C.w, h: C.h }),
  ring = (c, r) => [C.x + (c + 0.5) * C.w, C.y + (r + 0.5) * C.h + 15];
function front(o, { x, y, w, h }, seed) {
  const r = random(seed + 3);
  box(o, x + 2, y + 2, w - 4, h - 4, 3, "#3b200c");
  o.fillStyle = grad(o, 0, y, 0, y + h, [0, "#dca560"], [0.5, "#bb8040"], [1, "#8d5a27"]);
  o.beginPath();
  o.roundRect(x + 3, y + 3, w - 6, h - 7, 3);
  o.fill();
  o.save();
  o.beginPath();
  o.roundRect(x + 3, y + 3, w - 6, h - 7, 3);
  o.clip();
  for (let i = 0; i < 15; i++) {
    const yy = y + 4 + r() * (h - 8);
    o.strokeStyle = `rgba(74,38,10,${0.08 + r() * 0.2})`;
    o.lineWidth = 0.7 + r();
    o.beginPath();
    o.moveTo(x, yy);
    o.bezierCurveTo(x + w * 0.3, yy + r() * 6 - 3, x + w * 0.7, yy + r() * 6 - 3, x + w, yy + r() * 4 - 2);
    o.stroke();
  }
  o.restore();
  rect(o, x + 4, y + 3, w - 8, 1.8, "rgba(255,240,205,.8)");
  o.strokeStyle = "rgba(60,28,6,.5)";
  o.lineWidth = 1.4;
  o.strokeRect(x + 9.5, y + 9.5, w - 19, h - 20);
  o.strokeStyle = "rgba(255,235,190,.35)";
  o.lineWidth = 1;
  o.strokeRect(x + 11, y + 11, w - 19, h - 20);
  box(o, x + 20, y + 15, w - 40, 20, 2, "#6b3f1c");
  box(o, x + 21, y + 16, w - 42, 18, 2, "#e9b876");
  rect(o, x + 23.5, y + 18.5, w - 47, 13, "#fbf3df");
  rect(o, x + 27, y + 22, 20 + r() * 12, 2, "rgba(60,40,30,.6)");
  rect(o, x + 27, y + 26, 12 + r() * 16, 2, "rgba(60,40,30,.45)");
  const [cx, cy] = [x + w / 2, y + h / 2 + 15];
  disc(o, cx, cy - 8, 4.4, "#6b3f1c");
  disc(o, cx - 0.6, cy - 8.6, 3.2, "#ffe6b4");
  o.strokeStyle = "#4b2a12";
  o.lineWidth = 4.4;
  o.beginPath();
  o.arc(cx, cy, 8.4, 0, 7);
  o.stroke();
  o.strokeStyle = "#e9b876";
  o.lineWidth = 2.6;
  o.beginPath();
  o.arc(cx, cy - 0.4, 8.4, 0, 7);
  o.stroke();
}
function sheet(o, x, y, w, h, word, c, k) {
  o.fillStyle = grad(o, x, y, x + w, y + h, [0, "#fffdf6"], [1, "#eadfc8"]);
  o.fillRect(x, y, w, h);
  rect(o, x, y, w, 1.4, "#fff");
  rect(o, x + 10, y + 11, w * 0.52, 5, "rgba(40,30,26,.75)");
  for (let i = 0; i < 9; i++)
    rect(o, x + 10, y + 25 + i * 9, (w - 20) * [1, 0.94, 0.98, 0.6, 1, 0.9, 0.97, 0.8, 0.5][i], 2.4, "rgba(40,30,26,.34)");
  if (k > 0) {
    o.save();
    o.translate(x + w / 2, y + 50);
    o.rotate(-0.16);
    o.scale(1 + (1 - k) * 0.9, 1 + (1 - k) * 0.9);
    o.globalAlpha = k;
    const W = word.length > 4 ? w - 4 : w * 0.66;
    o.strokeStyle = c;
    o.lineWidth = 2.6;
    o.beginPath();
    o.roundRect(-W / 2, -14, W, 28, 3);
    o.stroke();
    o.fillStyle = "rgba(255,253,246,.72)";
    o.fill();
    say(o, word, 0, 7.5, 21, c, {
      w: 850,
      st: word.length > 4 ? "extra-condensed" : "normal",
      a: "center",
      s: word.length > 4 ? 0 : 1,
    });
    o.restore();
  }
}
function pulled(o, c, r, k, h, word, col, stampAt) {
  if (k <= 0) return;
  const s = slot(c, r),
    [px, py] = ring(c, r),
    z = 1 + 0.1 * k;
  box(o, s.x + 3, s.y + 1, s.w - 6, 20, 2, "#1d0f06");
  o.save();
  o.beginPath();
  o.rect(s.x - 30, s.y - 300, s.w + 60, 300 + 12);
  o.clip();
  o.fillStyle = `rgba(20,8,2,${0.35 * k})`;
  o.fillRect(s.x + 13, s.y + 16 - h * k, s.w - 14, h);
  sheet(o, s.x + 6, s.y + 10 - h * k, s.w - 12, h + 14, word, col, stampAt);
  o.restore();
  o.save();
  o.translate(px, py);
  o.scale(z, z);
  o.translate(-px, -py);
  soft(o, s.x + 4, s.y + 6, s.w - 8, s.h - 8, 0.6 * k, 20);
  front(o, s, c * 7 + r * 31);
  o.restore();
}
const BALL = { x: 88, y: 714 },
  THREAD = trail([
    ...bez([BALL.x + 26, BALL.y - 46], [BALL.x + 34, 560], [BALL.x + 66, 690], ring(0, 5), 24),
    ...round(
      [
        ring(0, 5),
        ring(1, 5),
        ring(1, 3),
        ring(0, 3),
        ring(0, 1),
        ring(2, 1),
        ring(2, 3),
        ring(3, 3),
        ring(3, 5),
        ring(4, 5),
        ring(4, 1),
      ],
      15,
    ),
  ]),
  HITS = [
    [1, 3],
    [3, 3],
    [4, 1],
  ].map(([c, r]) => {
    const [x, y] = ring(c, r);
    let best = 0,
      d = 1e9;
    for (let s = 0; s <= THREAD.L; s += 4) {
      const p = THREAD.at(s),
        e = Math.hypot(p[0] - x, p[1] - y);
      if (e < d - 0.01) {
        d = e;
        best = s;
      }
    }
    return { c, r, s: best };
  });
function ball(o, x, y, r, turn) {
  o.fillStyle = "rgba(8,16,2,.45)";
  o.beginPath();
  o.ellipse(x + 8, ground - 2, r * 1.02, 9, 0, 0, 7);
  o.fill();
  o.save();
  o.translate(x, y);
  o.beginPath();
  o.arc(0, 0, r, 0, 7);
  o.clip();
  rect(o, -r, -r, 2 * r, 2 * r, "#7a4c08");
  const wind = (ang, from, to, n, bow) => {
    o.save();
    o.rotate(ang + turn);
    for (let i = 0; i <= n; i++) {
      const e = mix(from, to, i / n),
        pts = Array.from({ length: 15 }, (_, k) => {
          const q = -1 + k / 7;
          return [q * r * 1.04, e * r + bow * r * (1 - q * q)];
        });
      line(o, pts, r * 0.15, "#6b4204", "round");
      line(o, pts, r * 0.116, "#dda428", "round");
      line(
        o,
        pts.map(([c, d]) => [c - 0.6, d - 1.5]),
        r * 0.035,
        "#ffe895",
        "round",
      );
    }
    o.restore();
  };
  wind(0.5, -1.1, 1, 15, 0.16);
  wind(-0.85, -0.5, 0.2, 5, 0.26);
  wind(1.75, 0.02, 0.66, 5, -0.22);
  wind(0.1, -0.84, -0.42, 3, 0.12);
  const v = o.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.3, 0, 0, r);
  v.addColorStop(0, "rgba(255,250,210,.28)");
  v.addColorStop(0.5, "rgba(120,70,0,0)");
  v.addColorStop(1, "rgba(50,24,0,.72)");
  o.fillStyle = v;
  o.fillRect(-r, -r, 2 * r, 2 * r);
  o.restore();
}
export const room = {
  lamp: 318,
  glow: 0.9,
  still(o) {
    soft(o, C.x - 16, C.y - 18, C.w * C.n + 32, ground - C.y + 10, 0.6, 34);
    wood(o, C.x - 14, C.y - 12, C.w * C.n + 28, ground - C.y + 12, 8);
    box(o, C.x - 22, C.y - 26, C.w * C.n + 44, 18, 3, "#6b3f1c");
    rect(o, C.x - 22, C.y - 26, C.w * C.n + 44, 2.4, "#f0cf98");
    rect(o, C.x - 3, C.y - 3, C.w * C.n + 6, C.h * C.m + 6, "#2a1608");
    for (let r = 0; r < C.m; r++) for (let c = 0; c < C.n; c++) front(o, slot(c, r), c * 7 + r * 31);
    rect(o, C.x - 14, ground - 32, C.w * C.n + 28, 2, "rgba(255,235,190,.5)");
  },
  move(o, t) {
    const k = ease.inOut(clamp((t + 0.5) / 1.55)),
      s = THREAD.L * k,
      t3 = -0.5 + 1.55;
    const open = HITS.map((h, i) => (i < 2 ? clamp((s - h.s + 10) / 190) : part(t, t3 - 0.1, 0.34, "out")));
    const glow = part(t, t3 + 0.05, 0.4);
    if (glow > 0) lit(o, () => halo(o, slot(4, 1).x + 43, slot(4, 1).y - 30, 210, "255,214,120", 0.5 * glow));
    pulled(o, HITS[0].c, HITS[0].r, ease.out(open[0]), 92, "OLD", "#9a4434", clamp((s - HITS[0].s - 90) / 80));
    pulled(o, HITS[1].c, HITS[1].r, ease.out(open[1]), 92, "OLD", "#9a4434", clamp((s - HITS[1].s - 90) / 80));
    pulled(o, HITS[2].c, HITS[2].r, open[2], 128, "IN FORCE", "#1f7a3d", part(t, t3 + 0.22, 0.16, "in"));
    ball(o, BALL.x + Math.sin(k * 3) * 3, BALL.y + 8 * k, 62 - 9 * k, -k * 7);
    const pts = THREAD.upto(s);
    o.save();
    o.translate(3, 7);
    line(o, pts, 5, "rgba(20,8,0,.42)", "round");
    o.restore();
    line(o, pts, 6, "#6b4204", "round");
    line(o, pts, 4.4, "#ffc93a", "round");
    o.save();
    o.translate(-0.7, -1);
    line(o, pts, 1.5, "#fff6cf", "round");
    o.restore();
    const e = THREAD.at(s);
    lit(o, () => halo(o, e[0], e[1], 40, "255,220,120", 0.7 * (1 - glow)));
    if (k < 1) disc(o, e[0], e[1], 5, "#fff6cf");
  },
};
