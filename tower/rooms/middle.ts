// Floor 8: the middle of the labyrinth. A golden thread walks the whole way in, and there stands the one who lives in the
// middle: Asterios, "the starry one". The way is the old Cretan one with eight walls: it has no junctions.
import { clamp, ease, grow, mix, part, trail } from "../kit";
import { labyrinth } from "../labyrinth";
import { disc, halo, line, lit, star, TAU, type Pen } from "../pen";
import { MIDDLE } from "../places";
import type { Room } from "./room";

/** How wide the way is, and how big the round place in the middle. */
export const PATH = 22;
export const HALL = 147;
/** The way from the door to the middle, and the bronze rim. */
export const { way: WAY, rim: RIM } = labyrinth({ path: PATH, hall: HALL });
const THREAD = trail(WAY);
const AROUND = { x: -MIDDLE.r, y: -MIDDLE.r, w: 2 * MIDDLE.r, h: 2 * MIDDLE.r };
/** When the thread is in the middle. */
const ARRIVES = 2;
const ASLEEP = { light: "#b98a5e", mid: "#8d5f3c", dark: "#5b3315", turn: 0.5 };

export const middle: Room = {
  settles: ARRIVES + 0.5,
  move(o: Pen, t, u) {
    const s = THREAD.L * ease.inOut(clamp(t / ARRIVES));
    const on = part(t, ARRIVES - 0.1, 0.5, "out");
    o.save();
    o.translate(MIDDLE.r, MIDDLE.r);
    const piece = (from: number, to: number) => THREAD.piece(Math.max(0, from - 1), to);
    lit(o, () => {
      o.globalAlpha = 0.16;
      grow(o, "shine of the way", AROUND, s, (c, from, to) => line(c, piece(from, to), 11, "#ffaa28"));
    });
    grow(o, "way", AROUND, s, (c, from, to) => {
      const points = piece(from, to);
      line(c, points, 5.4, "#7a4a04");
      line(c, points, 4, "#ffc93a");
      line(c, points.map(([x, y]) => [x - 0.6, y - 0.9] as const), 1.3, "#fff6cf"); // prettier-ignore
    });
    // the end of the thread, and later a light that now and then walks in the same way
    const walks = on < 1 ? s / THREAD.L : ((u - 6) % 12) / 5;
    if (walks > 0 && walks < 1) {
      const [x, y] = THREAD.at(THREAD.L * walks);
      lit(o, () => halo(o, x, y, 46, "255,226,140", 1));
      disc(o, x, y, on < 1 ? 5.5 : 3.6, "#fffbe6");
    }
    lit(o, () => {
      halo(o, 0, 0, MIDDLE.r - 6, "255,170,80", 0.5 * on);
      halo(o, 0, 0, 190, "255,226,150", 0.7 * on);
    });
    star(o, 0, 0, mix(70, 134, on) * (1 + 0.012 * Math.sin(u * 2.4)), on > 0.02 ? { turn: (1 - on) * 0.5 } : ASLEEP);
    o.restore();
  },
};
