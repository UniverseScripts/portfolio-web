// The top of the About page: the same labyrinth, much bigger, with a portrait in its middle. The golden thread runs from the
// portrait out of the door, and the page below goes on with it.
import { clamp, ease, grow, trail, type Point } from "../kit";
import { disc, halo, line, lit, type Pen } from "../pen";
import { MAZE, MAZE_WAY } from "./maze-facts";
import type { Room } from "./room";

/** From the portrait to the door and over the rim. */
const OUT: readonly Point[] = [...MAZE_WAY.toReversed(), [MAZE_WAY[0][0], MAZE.r]];
const THREAD = trail(OUT);
const AROUND = { x: -MAZE.r, y: -MAZE.r, w: 2 * MAZE.r, h: 2 * MAZE.r };
const TAKES = 2.4;

export const maze: Room = {
  settles: TAKES + 0.2,
  move(o: Pen, t, u) {
    const s = THREAD.L * ease.inOut(clamp(t / TAKES));
    o.save();
    o.translate(MAZE.r, MAZE.r);
    const piece = (from: number, to: number) => THREAD.piece(Math.max(0, from - 1), to);
    lit(o, () => {
      o.globalAlpha = 0.15;
      grow(o, "shine of the way out", AROUND, s, (c, from, to) => line(c, piece(from, to), 19, "#ffaa28"));
    });
    grow(o, "way out", AROUND, s, (c, from, to) => {
      const points = piece(from, to);
      line(c, points, 8.4, "#6d4104");
      line(c, points, 6.4, "#ffc22e");
      line(c, points.map(([x, y]) => [x - 0.9, y - 1.4] as const), 2, "#fff3c4"); // prettier-ignore
    });
    // the end of the thread, and later a light that now and then walks the same way
    const walks = t < TAKES ? s / THREAD.L : ((u - 7) % 14) / 6;
    if (walks > 0 && walks < 1) {
      const [x, y] = THREAD.at(THREAD.L * walks);
      lit(o, () => halo(o, x, y, 70, "255,226,140", 1));
      disc(o, x, y, t < TAKES ? 8 : 5.4, "#fffbe6");
    }
    o.restore();
  },
};
