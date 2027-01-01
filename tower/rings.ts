// The star has eight planets, and every planet has a ring. One rule holds in every picture, from the first second of
// the opening down to the floors: the centre of a planet lies exactly on its own ring. So nothing places a planet by
// hand. A place on a ring is an angle: 0 is its right end, a quarter turn is its front, nearest to the visitor.
import { clamp, mix, type Box, type Point } from "./kit";
import { grad, TAU, type Pen } from "./pen";
import { DOCK, FLOOR, SHAFT } from "./places";

export interface Ring {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** how far the whole ring is turned on the screen */
  turn: number;
}
export const FRONT = TAU / 4;

export const onRing = ({ x, y, rx, ry, turn }: Ring, angle: number): Point => {
  const a = Math.cos(angle) * rx;
  const b = Math.sin(angle) * ry;
  return [x + a * Math.cos(turn) - b * Math.sin(turn), y + a * Math.sin(turn) + b * Math.cos(turn)];
};
/** The level ring of that size on which the place `at` is the front. */
export const ringThrough = ([x, y]: Point, rx: number, ry: number): Ring => ({ x, y: y - ry, rx, ry, turn: 0 });
/** Between two rings. Sizes change by equal factors, as they do when a camera comes closer. */
export const between = (a: Ring, b: Ring, k: number): Ring => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
  rx: a.rx * (b.rx / a.rx) ** k,
  ry: a.ry * (b.ry / a.ry) ** k,
  turn: mix(a.turn, b.turn, k),
});

/** Round the tower the rings are the lines of a globe: small at the top and the bottom, wide in the middle. */
export const reach = (floor: number) => 5300 * Math.sqrt(1 - ((floor - 4.5) / 4.75) ** 2);
/** The ring of a floor as a room sees it: its front runs through the dock, its back behind the floor above. */
export const nearRing = (floor: number) => ringThrough([SHAFT.x, floor * FLOOR + DOCK.y], 1480, 188);

export type Half = "back" | "front";
/** Draws half a ring, as far as it can be seen in `window`. `alpha` says how opaque the line is, `shift` how far below the
 * ring it runs. The line consists of short straight pieces: a browser paints a long curve on the processor, which takes
 * milliseconds for every one, but short straight lines go to the graphics chip all together. */
export function strokeHalf(o: Pen, { x, y, rx, ry, turn }: Ring, half: Half, width: number, alpha: number, window: Box, shift = 0) {
  const dots = o.getTransform().a;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const [left, right] = [window.x - width, window.x + window.w + width];
  const [top, bottom] = [window.y - width, window.y + window.h + width];
  // two pieces overlap just so much that the place where they meet is neither lighter nor darker; the edges of a thin line
  // are half transparent, so it needs less
  const solid = alpha * Math.max(0.5, 1 - 1 / (3 * width * dots));
  const lap = solid / (6 - 5 * solid * solid) / dots;
  /** How far a piece may reach from here: it leaves the curve by a sixth of a dot, and its outer edge has no gap. */
  const reachOf = (angle: number) => {
    const speed = Math.hypot(rx * Math.sin(angle), ry * Math.cos(angle));
    return Math.max(0.004, Math.min(Math.sqrt((1.3 * speed) / (dots * rx * ry)), (0.6 * speed * speed) / (dots * width * rx * ry)));
  };
  let angle = half === "back" ? TAU / 2 : 0;
  const end = angle + TAU / 2;
  let x0 = 0;
  let y0 = 0;
  o.lineWidth = width;
  for (let begun = false; ; begun = true) {
    const a = Math.cos(angle) * rx;
    const b = Math.sin(angle) * ry;
    const x1 = x + a * cos - b * sin;
    const y1 = y + a * sin + b * cos + shift;
    if (begun && Math.max(x0, x1) > left && Math.min(x0, x1) < right && Math.max(y0, y1) > top && Math.min(y0, y1) < bottom) {
      const k = lap / Math.hypot(x1 - x0, y1 - y0);
      o.beginPath();
      o.moveTo(x0 - (x1 - x0) * k, y0 - (y1 - y0) * k);
      o.lineTo(x1, y1);
      o.stroke();
    }
    if (angle >= end) return;
    [x0, y0] = [x1, y1];
    const step = reachOf(angle);
    angle = Math.min(end, angle + Math.min(step, reachOf(angle + step)));
  }
}
/** Half a ring as a bronze hoop. `band` is its width. */
export function hoop(o: Pen, ring: Ring, half: Half, band: number, alpha: number, window: Box) {
  const { x, y, rx, ry, turn } = ring;
  const high = Math.hypot(rx * Math.sin(turn), ry * Math.cos(turn)) + band;
  if (alpha <= 0 || y + high < window.y || y - high > window.y + window.h) return;
  const stroke = (shift: number, width: number, opaque: number, c: string | CanvasGradient) => {
    o.strokeStyle = c;
    strokeHalf(o, ring, half, width, opaque * clamp(alpha), window, shift);
  };
  o.save();
  o.globalAlpha *= clamp(alpha);
  o.lineCap = "butt";
  stroke(
    0,
    band,
    1,
    half === "back"
      ? grad(o, x - rx, 0, x + rx, 0, [0, "#f2c98a"], [0.08, "#8a5526"], [0.3, "#5a3318"], [0.52, "#7b4a22"], [0.72, "#5a3318"], [0.92, "#9a6330"], [1, "#ffe2ad"])
      : grad(o, x - rx, 0, x + rx, 0, [0, "#c98c4a"], [0.1, "#d99a52"], [0.24, "#ffe6b4"], [0.36, "#c4853f"], [0.62, "#a06a32"], [0.82, "#f0c07c"], [0.93, "#b87c3c"], [1, "#c98c4a"]),
  );
  if (band > 2.6) {
    stroke(-band * 0.36, band * 0.2, half === "back" ? 0.35 : 0.8, half === "back" ? "rgba(255,226,170,.35)" : "rgba(255,246,214,.8)");
    stroke(band * 0.4, band * 0.2, 0.6, "rgba(30,10,4,.6)");
  }
  o.restore();
}
