// Alodi's prize, as it moves: four sparks fly from the star, and each lights one band of the cauldron.
import { clamp, ease, part, type Box, type Point } from "./kit";
import { disc, halo, lit, star, type Pen } from "./pen";
import type { Room } from "./rooms/room";

/** The part of the world that its picture shows, seen from the middle of its foot. */
export const PRIZE_BOX: Box = { x: -140, y: -210, w: 280, h: 230 };
/** The stone it stands on. */
export const STONE = { w: 212, h: 54 };

const SPARK = { first: 3.1, apart: 0.17, flight: 0.56 };
const lands = (i: number) => SPARK.first + i * SPARK.apart + SPARK.flight;
/** When the last band burns. */
export const PRIZE_DONE = lands(3) + 0.3;

/** On Alodi's page the visitor is already on the roof. Start with the first spark. */
export async function rooftop(src: string): Promise<Room> {
  const sheet = new Image();
  sheet.src = src;
  await sheet.decode();
  const cell = { w: sheet.naturalWidth / 5, h: sheet.naturalHeight };
  return {
    settles: PRIZE_DONE - SPARK.first,
    move(o, t) {
      o.save();
      o.translate(-PRIZE_BOX.x, -PRIZE_BOX.y);
      drawPrize(o, sheet, cell, SPARK.first + t);
      drawSparks(o, SPARK.first + t, [111, -197], [49, -201], [0, -180], 0.7);
      o.restore();
    },
  };
}

/** The prize at the second `t`, its foot at the origin. `sheet` holds five pictures in a row. */
export function drawPrize(o: Pen, sheet: CanvasImageSource, cell: { w: number; h: number }, t: number) {
  const { x, y, w, h } = PRIZE_BOX;
  const put = (i: number) => o.drawImage(sheet, i * cell.w, 0, cell.w, cell.h, x, y, w, h);
  put(0);
  const full = [0, 1, 2, 3].map((i) => part(t, lands(i), 0.3, "out"));
  const all = full.reduce((sum, k) => sum + k, 0) / 4;
  if (all <= 0) return;
  lit(o, () => {
    full.forEach((k, i) => {
      if (k <= 0) return;
      const hit = Math.sin(clamp((t - lands(i)) / 0.5) * Math.PI);
      o.globalAlpha = Math.min(1, k * (0.7 + 0.08 * Math.sin(t * 1.6 - i * 0.9)) + hit * 0.3);
      put(i + 1);
    });
    o.globalAlpha = 1;
    halo(o, 0, -STONE.h - 125, 62, "255,206,116", 0.9 * all, 1.05, 0.11);
    halo(o, 0, -STONE.h - 128, 92, "255,180,88", 0.34 * all * (0.9 + 0.1 * Math.sin(t * 1.3)), 0.9, 0.62);
  });
}

/** Four sparks from the star to the mouth of the cauldron, on a way past `bend`. All places are on the screen. */
export function drawSparks(o: Pen, t: number, from: Point, bend: Point, to: Point, size = 1) {
  const at = (k: number): Point => {
    const u = 1 - k;
    return [0, 1].map((c) => u * u * from[c] + 2 * k * u * bend[c] + k * k * to[c]) as unknown as Point;
  };
  for (let i = 0; i < 4; i++) {
    const q = (t - SPARK.first - i * SPARK.apart) / SPARK.flight;
    if (q <= 0 || q >= 1) continue;
    const k = ease.in(q) * 0.45 + q * 0.55;
    const [x, y] = at(k);
    lit(o, () => {
      for (let j = 15; j > 0; j--) {
        const back = k - j * 0.013;
        if (back <= 0) continue;
        const [a, b] = at(back);
        disc(o, a, b, (5 * (1 - j / 15) + 0.6) * size, `rgba(255,196,96,${0.42 * (1 - j / 15)})`);
      }
      halo(o, x, y, 34 * size, "255,214,130", 0.85);
    });
    star(o, x, y, 11 * size, { turn: t * 5 });
  }
}
