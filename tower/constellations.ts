// Two constellations beside the tower: Taurus, the bull, and Corona Borealis, the crown of Ariadne. Each star has its
// real place in the sky: right ascension in hours, declination in degrees, and the size in which it is drawn.
import { clamp, mix, type Point } from "./kit";
import { disc, halo, line, type Pen } from "./pen";

type Star = readonly [hours: number, degrees: number, size: number];
const BULL = {
  aldebaran: [4.599, 16.51, 3.6],
  elnath: [5.438, 28.61, 2.8],
  zeta: [5.627, 21.14, 2.2],
  gamma: [4.33, 15.63, 1.9],
  delta: [4.382, 17.54, 1.9],
  epsilon: [4.477, 19.18, 2],
  theta: [4.478, 15.87, 2],
  lambda: [4.011, 12.49, 2],
  xi: [3.453, 9.73, 1.8],
  omicron: [3.414, 9.03, 1.9],
  tau: [4.704, 22.96, 1.7],
} as const satisfies Record<string, Star>;
const HORNS = ["elnath", "tau", "epsilon", "delta", "gamma", "theta", "aldebaran", "zeta"] as const;
const CHEST = ["gamma", "lambda", "xi", "omicron"] as const;
const PLEIADES: Star = [3.791, 24.11, 2.3];
const CROWN: readonly Star[] = [
  [15.549, 31.36, 1.8],
  [15.464, 29.11, 1.8],
  [15.578, 26.71, 3],
  [15.712, 26.3, 1.8],
  [15.827, 26.07, 1.8],
  [15.96, 26.88, 1.8],
  [16.024, 29.85, 1.8],
];

/** Hours grow to the left. 15 degrees are an hour, and the further from the equator, the closer together they lie. */
const chart =
  (x: number, y: number, hours: number, degrees: number, scale: number) =>
  ([h, d]: Star): Point => [x - (h - hours) * 15 * Math.cos((degrees * Math.PI) / 180) * scale, y - (d - degrees) * scale];

/** `k` is how far the lines are drawn. The sky is 1600 wide and 844 high. */
export function drawConstellations(o: Pen, k: number) {
  const trace = (points: readonly Point[]) => {
    const q = clamp(k) * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(q));
    const tip: Point = [mix(points[i][0], points[i + 1][0], q - i), mix(points[i][1], points[i + 1][1], q - i)];
    line(o, [...points.slice(0, i + 1), tip], 1.5, "rgba(255,217,160,.62)");
  };
  const dot = ([x, y]: Point, size: number, warm = false) => {
    halo(o, x, y, size * 8, warm ? "255,150,90" : "255,236,200", 0.6);
    disc(o, x, y, size, warm ? "#ffb27a" : "#fff6e0");
  };
  const bull = chart(196, 196, 4.52, 18.6, 10.2);
  trace(HORNS.map((name) => bull(BULL[name])));
  trace(CHEST.map((name) => bull(BULL[name])));
  for (const [name, place] of Object.entries(BULL)) dot(bull(place), place[2], name === "aldebaran");
  const [x, y] = bull(PLEIADES);
  dot([x, y], PLEIADES[2]);
  for (const [dx, dy] of [[5, -4], [-5, -3], [4, 4], [-3, 5], [9, 1]]) disc(o, x + dx, y + dy, 1.1, "#e8f0ff"); // prettier-ignore
  const crown = chart(1420, 212, 15.75, 28.6, 17);
  trace(CROWN.map(crown));
  for (const place of CROWN) dot(crown(place), place[2]);
}
