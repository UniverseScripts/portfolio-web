// Floor 8: the middle of the labyrinth.
import { clamp, mix, ease, part, random, trail } from "../../../tower/kit";
import { disc, line, halo, lit, softly, star, TAU } from "../../../tower/pen";
import { marble } from "../materials";

export const MID = { x: 800, y: 446 },
  L = { P: 22, C: 147 };
const Rk = (k) => L.C + (8 - k) * L.P,
  OUTER = Rk(0.5);
const way = [];
{
  const P = L.P,
    put = (x, y) => {
      const X = -x,
        Y = -y,
        l = way[way.length - 1];
      if (!l || Math.hypot(X - l[0], Y - l[1]) > 0.8) way.push([X, Y]);
    },
    polar = (r, a) => [r * Math.sin(a), r * Math.cos(a)],
    TH = (r) => Math.asin((2 * P) / r),
    side = { A: -TH(Rk(1.5)), B: -TH(Rk(5.5)), C: TH(Rk(2.5)), D: TH(Rk(6.5)) };
  const around = (k, from, to) => {
      const a1 = from < to ? to - TAU : to + TAU,
        n = 420;
      for (let i = 0; i <= n; i++) put(...polar(Rk(k), mix(from, a1, i / n)));
    },
    uturn = (s, a, b, f0 = 0) => {
      const th = side[s],
        rc = (Rk(a) + Rk(b)) / 2,
        rho = Math.abs(Rk(a) - Rk(b)) / 2,
        [cx, cy] = polar(rc, th),
        er = [Math.sin(th), Math.cos(th)],
        d = th > 0 ? 1 : -1,
        et = [-Math.cos(th) * d, Math.sin(th) * d],
        sign = Rk(a) > Rk(b) ? 1 : -1;
      for (let i = Math.round(f0 * 60); i <= 60; i++) {
        const q = (i / 60) * Math.PI;
        put(
          cx + er[0] * Math.cos(q) * rho * sign + et[0] * Math.sin(q) * rho,
          cy + er[1] * Math.cos(q) * rho * sign + et[1] * Math.sin(q) * rho,
        );
      }
    };
  const th = side.A,
    rc = Rk(1.5),
    [cx, cy] = polar(rc, th),
    er = [Math.sin(th), Math.cos(th)],
    et = [Math.cos(th), -Math.sin(th)],
    rho = 1.5 * P;
  for (let s = 62; s >= 0; s -= 2) put(cx + et[0] * rho + er[0] * s, cy + et[1] * rho + er[1] * s);
  uturn("A", 0, 3, 0.5);
  around(3, side.A, side.C);
  uturn("C", 3, 2);
  around(2, side.C, side.A);
  uturn("A", 2, 1);
  around(1, side.A, side.C);
  uturn("C", 1, 4);
  around(4, side.C, side.B);
  uturn("B", 4, 7);
  around(7, side.B, side.D);
  uturn("D", 7, 6);
  around(6, side.D, side.B);
  uturn("B", 6, 5);
  around(5, side.B, side.D);
  uturn("D", 5, 8);
  for (let i = 1; i <= 30; i++) {
    const k = i / 30;
    put(...polar(L.C * (1 - 0.45 * k), side.D + 0.5 * k));
  }
}
const WAY = trail(way);
export const room = {
  lamp: 0,
  still(o) {
    // coordinates of the whole floor, 0 to 1600
    const X = MID.x,
      Y = MID.y;
    halo(o, X, Y, 720, "255,150,90", 0.4);
    const r = random(21);
    for (let i = 0; i < 150; i++) {
      const x = 60 + r() * 1480,
        y = 150 + r() * 600;
      if (Math.hypot(x - X, y - Y) < OUTER + 26) continue;
      o.globalAlpha = 0.16 + r() * 0.2;
      star(o, x, y, 4 + r() * 5, { light: "#f2c987", mid: "#d99a4e", dark: "#8d5727" });
    }
    o.globalAlpha = 1;
    softly(
      o,
      (c) => {
        c.beginPath();
        c.arc(X, Y, OUTER + 12, 0, 7);
        c.fill();
      },
      0.6,
      46,
    );
    disc(o, X, Y, OUTER + 14, "#5b3315");
    disc(o, X, Y, OUTER + 12, "#c98a45");
    disc(o, X - 1, Y - 1.5, OUTER + 10, "#ffe6b4");
    disc(o, X, Y, OUTER + 8.5, "#a86c34");
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      line(
        o,
        [
          [X + Math.cos(a) * (OUTER + 3), Y + Math.sin(a) * (OUTER + 3)],
          [X + Math.cos(a) * (OUTER + 9), Y + Math.sin(a) * (OUTER + 9)],
        ],
        i % 15 ? 1 : 2.6,
        "rgba(50,20,4,.7)",
      );
    }
    o.save();
    o.beginPath();
    o.arc(X, Y, OUTER + 1, 0, 7);
    o.clip();
    marble(o, X - OUTER - 2, Y - OUTER - 2, 2 * OUTER + 4, 2 * OUTER + 4, 51, { c: "#e6d7ba", d: "#bda684" });
    o.translate(X, Y);
    const W = L.P - 7;
    o.save();
    o.translate(1.3, 1.6);
    line(o, way, W + 1.6, "rgba(255,255,250,.9)");
    o.restore();
    line(o, way, W + 1, "#2a0f18");
    o.save();
    o.translate(1.4, 2.2);
    line(o, way, W - 4.5, "#5c2b36");
    o.restore();
    disc(o, 1.3, 1.6, L.C - 9, "rgba(255,255,250,.9)");
    disc(o, 0, 0, L.C - 10, "#2a0f18");
    const g = o.createRadialGradient(0, 0, 10, 0, 0, L.C - 10);
    g.addColorStop(0, "#7d3a3c");
    g.addColorStop(0.7, "#4a1f2c");
    g.addColorStop(1, "#260c15");
    disc(o, 1, 2, L.C - 13, g);
    o.restore();
  },
  move(o, t, u) {
    const k = ease.inOut(clamp((t + 0.35) / 1.75)),
      s = WAY.L * k,
      on = part(t, 1.3, 0.5, "out");
    o.save();
    o.translate(MID.x, MID.y);
    const pts = WAY.upto(s);
    lit(o, () => line(o, pts, 11, "rgba(255,170,40,.16)", "round"));
    line(o, pts, 5.4, "#7a4a04", "round");
    line(o, pts, 4, "#ffc93a", "round");
    o.save();
    o.translate(-0.6, -0.9);
    line(o, pts, 1.3, "#fff6cf", "round");
    o.restore();
    const [x, y] = WAY.at(s);
    if (k < 1) lit(o, () => halo(o, x, y, 46, "255,226,140", 1));
    if (k > 0.02 && k < 1) disc(o, x, y, 5.5, "#fffbe6");
    lit(o, () => {
      halo(o, 0, 0, 480, "255,170,80", 0.5 * on);
      halo(o, 0, 0, 190, "255,226,150", 0.7 * on);
    });
    star(
      o,
      0,
      0,
      mix(70, 134, on) * (1 + 0.012 * Math.sin(u * 2.4)),
      on > 0.02 ? { turn: (1 - on) * 0.5 } : { light: "#b98a5e", mid: "#8d5f3c", dark: "#5b3315", turn: 0.5 },
    );
    o.restore();
  },
};
