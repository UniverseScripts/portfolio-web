// The opening. A star and its eight planets stand in one line; the camera pulls back until the whole tower can be seen,
// where every planet has become a floor, and then it dives to the first floor. Two things drive it: `t`, the seconds
// since it began, and `p`, how far the visitor has scrolled through it, from 0 to 1.
import { drawConstellations } from "./constellations";
import { clamp, ease, fly, mix, part, type Box, type Camera, type Point, type Sprite } from "./kit";
import { disc, halo, lit, rect, star, type Pen } from "./pen";
import { DOCK, FLOOR, LIFT, PRIZE, ROOM, roomLeft, SHAFT, WIDTH } from "./places";
import { drawPrize, drawSparks, PRIZE_BOX, PRIZE_DONE, STONE } from "./prize";
import { between, FRONT, hoop, nearRing, onRing, reach, ringThrough, strokeHalf, type Half, type Ring } from "./rings";
import { SHEET, WORD } from "./word";

/** What the opening has to know about the page. All places are in CSS pixels, measured from the corner of the canvas. */
export interface Stage {
  /** Star and planets side by side. Otherwise (phones) the planets share one ring below the star. */
  wide: boolean;
  w: number;
  h: number;
  /** pixels per unit of the first picture */
  u: number;
  /** When the camera has arrived. Where the floors look different from the tower, the rest of the way belongs to them. */
  lands: number;
  star: Point;
  /** where the heading begins: below it the rings are faint */
  words: number;
  /** the cameras: first picture, whole tower, first floor */
  roof: Camera;
  whole: Camera;
  floor: Camera;
}

/** How long the way is, in windows, and when the camera moves on it. In between it rests, and words can be read. */
export const WAY = { windows: 2.2, pull: [0.04, 0.39], dive: 0.64 } as const;
/** When the star flares and the Greek letters turn into Latin ones. */
const FLASH = { at: 2, wave: 0.088, turn: 0.46 };
/** After so many seconds only the small life goes on. */
export const DONE = PRIZE_DONE + 0.1;

const along = (p: number, [from, to]: readonly [number, number]) => clamp((p - from) / (to - from));
export const cameraAt = (s: Stage, p: number): Camera =>
  p < WAY.dive
    ? fly(s.roof, s.whole, ease.glide(along(p, WAY.pull)))
    : fly(s.whole, s.floor, ease.glide(along(p, [WAY.dive, s.lands])));
const onScreen = (c: Camera, x: number, y: number): Point => [(x - c.x) * c.z, (y - c.y) * c.z];

// ------------------------------------------------ rings and planets

/** Distances in units: of the planets from the star, and from each other. */
const ROW = { first: 192, apart: 152, r: 62 };
/** How round the rings look from here, and the place on them where the planets stand in line with the star. */
const VIEW = { round: 0.42, at: 0.8 };
const PHONE = { rx: 258, ry: 93, apart: 45.5, r: 21.5 };
const SPIN = [2.6, 2.25, 1.95, 1.7, 1.5, 1.35, 1.2, 1.1];

/** The ring of planet `i` (0 to 7) in the first picture. */
function firstRing({ wide, u, star: [x, y] }: Stage, i: number): Ring {
  if (!wide) return { x, y, rx: PHONE.rx * u, ry: PHONE.ry * u, turn: 0 };
  const away = (ROW.first + i * ROW.apart) * u;
  const rx = away / Math.hypot(Math.cos(VIEW.at), VIEW.round * Math.sin(VIEW.at));
  return { x, y, rx, ry: rx * VIEW.round, turn: -Math.atan(VIEW.round * Math.tan(VIEW.at)) };
}
/** Its place on that ring: it rolls in and comes to rest. */
function firstAngle({ wide }: Stage, i: number, t: number) {
  const rest = wide ? VIEW.at : Math.acos(((i - 3.5) * PHONE.apart) / PHONE.rx);
  const spin = wide ? SPIN[i] : 2.6;
  return rest - spin * (1 - part(t, 0.25 + (wide ? i : 7 - i) * 0.04, 1.75, "brake"));
}

/** 1 when the whole tower is in view, 0 on the first floor. */
const farOf = (s: Stage, z: number) => clamp(Math.log(z / s.floor.z) / Math.log(s.whole.z / s.floor.z));
/** The ring of planet `i` on the tower, as the camera sees it. Its front runs through the dock. */
function towerRing(s: Stage, i: number, c: Camera): Ring {
  const far = farOf(s, c.z);
  const near = nearRing(i + 1);
  const rx = near.rx ** (1 - far) * reach(i + 1) ** far;
  // from far away the backs of the rings pass half way between the names of the floors
  const ry = near.ry ** (1 - far) * (0.76 * FLOOR) ** far;
  return ringThrough(onScreen(c, SHAFT.x, (i + 1) * FLOOR + DOCK.y), rx * c.z, ry * c.z);
}

export interface Planet {
  i: number;
  ring: Ring;
  x: number;
  y: number;
  r: number;
  /** from -1, the back of its ring, to 1, the front */
  depth: number;
  /** how far it has come from the first picture to the tower */
  k: number;
}
/** Where the planets are. There is only one way to place a planet: a ring, and an angle on it. */
export function planetsAt(s: Stage, t: number, p: number): Planet[] {
  const c = cameraAt(s, p);
  const [from, to] = WAY.pull;
  return WORD.map((_, i) => {
    const k = ease.inOut(clamp((p - from - i * 0.008) / (to - from - 0.07)));
    const ring = between(firstRing(s, i), towerRing(s, i, c), k);
    const angle = mix(firstAngle(s, i, t), FRONT, k);
    const [x, y] = onRing(ring, angle);
    const depth = Math.sin(angle);
    const first = (s.wide ? ROW.r : PHONE.r) * s.u * (1 + 0.2 * (depth - Math.sin(firstAngle(s, i, 99))));
    return { i, ring, x, y, r: mix(first, Math.max(DOCK.r * c.z, 0.4 * FLOOR * s.whole.z), k), depth, k };
  });
}

function drawPlanet(o: Pen, sheet: CanvasImageSource, { i, x, y, r, k }: Planet, t: number) {
  const { cell, ball, rows } = SHEET;
  const z = r / ball;
  const put = (row: number, dx = 0, squeeze = 1) => {
    const w = cell * z * squeeze;
    o.drawImage(sheet, i * cell, row * cell, cell, cell, x + dx - w / 2, y - (cell * z) / 2, w, cell * z);
  };
  put(rows.ball);
  // a letter turns with its planet: the Greek one goes round the edge, the Latin one comes in on the other side
  const q = k > 0.6 ? 1 : clamp((t - FLASH.at - 0.16 - i * FLASH.wave) / FLASH.turn);
  const a = ease.inOut(q) * Math.PI;
  const greek = a < FRONT;
  const side = greek ? a : a - Math.PI;
  put(greek ? rows.greek : rows.latin, Math.sin(side) * r * 0.86, Math.max(0.02, Math.cos(side)));
  const flash = Math.sin(q * Math.PI);
  if (flash < 0.01) return;
  lit(o, () => {
    halo(o, x, y, r * 2.1, "255,214,130", 0.46 * flash);
    o.lineWidth = r * 0.055;
    o.strokeStyle = `rgba(255,240,200,${0.9 * flash})`;
    o.beginPath();
    o.arc(x, y, r * 1.01, 0, 7);
    o.stroke();
  });
}

/** In the first picture a ring is a fine line that is faint behind the words. On the tower it is a bronze hoop. */
function drawRing(o: Pen, s: Stage, { ring, k }: Planet, half: Half, z: number, t: number, p: number) {
  const window = { x: 0, y: 0, w: s.w, h: s.h };
  const thin = (1 - k) * part(t, 0, 0.5);
  if (thin > 0.01) {
    const c = half === "back" ? "166,104,54" : "226,164,92";
    const g = o.createLinearGradient(0, s.words - 62 * s.u, 0, s.words + 8 * s.u);
    g.addColorStop(0, `rgba(${c},${0.85 * thin})`);
    g.addColorStop(1, `rgba(${c},${mix(0.85, 0.13, wordsAt(p)) * thin})`);
    o.strokeStyle = g;
    strokeHalf(o, ring, half, (s.wide ? 2.2 : 1.8) * Math.max(s.u, 0.7), 0.85 * thin, window);
  }
  // the pictures of the floors have the ring painted in, so it goes when the camera comes close to them
  const near = p > WAY.dive ? clamp((z - 0.24) / 0.3) : 0;
  const alpha = k * (half === "back" ? clamp(2.4 * farOf(s, z) - 0.9) : 1 - near);
  if (k > 0.01) hoop(o, ring, half, mix(2.2 * s.u, Math.max(40 * z, 4.2), k), alpha, window);
}

// ------------------------------------------------ the tower

/** A picture of a part of the tower, and the part of the world that it shows. */
export interface View {
  picture: CanvasImageSource;
  /** the part of the picture that is used */
  from: Box;
  world: Box;
  /** how far it has moved to the side, for the way `p` */
  aside?: (p: number) => number;
}
export interface Pictures {
  planets: CanvasImageSource;
  prize?: { sheet: CanvasImageSource; cell: { w: number; h: number } };
  /** the whole tower, small */
  tower?: View;
  /** roof and first floor, large */
  near: readonly View[];
  /** what moves in the first room, before the lift has arrived */
  room?: Sprite;
  /** whether the room waits in the dark */
  dark?: boolean;
}
/** How dark a room is before the lift arrives: the same as .dark in tower.css. */
const DARK = "rgba(16,4,14,.62)";
const put = (o: Pen, { picture, from: f, world: w }: View, dx = 0) => o.drawImage(picture, f.x, f.y, f.w, f.h, w.x + dx, w.y, w.w, w.h);

function drawTower(o: Pen, c: Camera, { tower, near, room, dark }: Pictures, dots: number, p: number) {
  // the small picture is sharp enough as long as it is shown in its own size; then the large ones fade in
  const sharp = tower ? clamp(((c.z * dots) / (tower.from.w / tower.world.w) - 1) / 0.5) : 1;
  if (tower) {
    const full = sharp < 1 ? [] : near.filter((v) => v.world.w === WIDTH);
    o.save();
    o.beginPath();
    o.rect(-1e4, Math.max(-1e4, ...full.map((v) => v.world.y + v.world.h - 1)), 3e4, 1e5);
    o.clip();
    put(o, tower);
    o.restore();
  }
  if (sharp <= 0) return;
  o.globalAlpha = sharp;
  for (const v of near) put(o, v, v.aside?.(p));
  if (room) o.drawImage(room.c, room.x, room.y, room.w, room.h);
  o.globalAlpha = dark ? sharp * part(p, WAY.dive + 0.14, 0.12) : 0;
  rect(o, roomLeft(1), FLOOR, ROOM.w, ROOM.h, DARK);
  o.globalAlpha = 1;
  // in the large pictures the planets are in their docks already; here they are still on their way
  if (p < WAY.dive)
    for (const v of near) if (v.world.h === FLOOR) disc(o, SHAFT.x, v.world.y + DOCK.y, 89, "#170c12");
}

/** Where the lift stands on its way from the roof to the first floor, in the world. */
export const liftAt = ({ lands }: Stage, p: number) => mix(LIFT.roof, FLOOR + LIFT.rest, ease.inOut(along(p, [WAY.dive + 0.06, lands - 0.02])));
/** The prize stands on its parapet. On a phone there is no room for that, so it begins next to the button. */
function prizeAt(s: Stage, p: number): { x: number; y: number; size: number } {
  const k = s.wide ? 1 : ease.inOut(clamp(along(p, WAY.pull) * 1.6));
  return { x: mix(656, PRIZE.x, k), y: mix(733.5, PRIZE.y, k), size: 0.35 ** (1 - k) };
}

// ------------------------------------------------ everything, back to front

export interface Moment {
  t: number;
  p: number;
  /** a clock for the small life, which never starts again */
  life: number;
  /** dots per CSS pixel */
  dots: number;
}
export function drawOpening(o: Pen, s: Stage, pictures: Pictures, { t, p, life, dots }: Moment) {
  const c = cameraAt(s, p);
  const planets = planetsAt(s, t, p);
  const inWorld = (paint: () => void) => {
    o.save();
    o.scale(c.z, c.z);
    o.translate(-c.x, -c.y);
    paint();
    o.restore();
  };
  o.imageSmoothingQuality = "high";
  const night = part(p, WAY.pull[1] - 0.13, 0.13) * (1 - part(p, WAY.dive, 0.05));
  if (s.wide && night > 0) {
    o.save();
    o.globalAlpha = night;
    o.translate(s.w / 2 - 800 * s.roof.z, (s.h - 844 * s.roof.z) * 0.25);
    o.scale(s.roof.z, s.roof.z);
    drawConstellations(o, night * 1.1);
    o.restore();
  }
  for (const q of planets) drawRing(o, s, q, "back", c.z, t, p);
  for (const q of planets) if (q.depth < 0) drawPlanet(o, pictures.planets, q, t);

  // the star: it flies to the top of the tower, and with the dive into the lift
  const away = ease.inOut(clamp(along(p, WAY.pull) * 1.25));
  const [tx, ty] = onScreen(c, SHAFT.x, PRIZE.y - 2);
  const first = (s.wide ? 82 : 52) * s.u;
  const size = mix(first, 150 * c.z, away) * (1 - along(p, [WAY.dive, WAY.dive + 0.1]));
  const x = mix(s.star[0], tx, away);
  const y = mix(s.star[1], ty - 165 * c.z, away);
  if (size > 0.5) {
    const flare = Math.sin(clamp((t - FLASH.at) / 0.55) * Math.PI);
    const wide = (size / first) ** 0.6 * (first / 82);
    lit(o, () => {
      halo(o, x, y, 330 * wide, "255,170,80", 0.62);
      halo(o, x, y, 130 * wide, "255,226,150", 0.7);
      halo(o, x, y, 420 * wide, "255,206,120", 0.6 * flare);
    });
    star(o, x, y, size * (1 + 0.02 * Math.sin(life * 3) + 0.3 * flare), { turn: 0.1 + life * 0.05 });
  }

  const prize = prizeAt(s, p);
  inWorld(() => {
    if (p > 0 && pictures.tower) drawTower(o, c, pictures, dots, p);
    o.translate(prize.x, prize.y);
    o.scale(prize.size, prize.size);
    if (pictures.prize) drawPrize(o, pictures.prize.sheet, pictures.prize.cell, t < DONE ? t : DONE + life);
  });

  for (const q of planets) drawRing(o, s, q, "front", c.z, t, p);
  if (t < DONE && p < WAY.pull[0] + 0.1) {
    const [mx, my] = onScreen(c, prize.x, prize.y - (STONE.h + 126) * prize.size);
    drawSparks(o, t, [x, y], [x - 60 * s.u, mix(y, my, 0.6)], [mx, my], s.wide ? s.u : 0.5);
    // a glint runs along the letters before they turn
    const q = (t - FLASH.at - 0.1) / (FLASH.wave * 8 + 0.12);
    if (q > 0 && q < 1) {
      const at = q * 7;
      const [a, b] = [planets[Math.floor(at)], planets[Math.min(7, Math.floor(at) + 1)]];
      const k = Math.sin(q * Math.PI);
      lit(o, () => halo(o, mix(a.x, b.x, at % 1), mix(a.y, b.y, at % 1), a.r * 3.6, "255,226,160", 0.5 * k, 1.5, 0.34));
    }
  }
  for (const q of planets) if (q.depth >= 0) drawPlanet(o, pictures.planets, q, t);
}

/** How clearly the names of the floors can be read beside the tower. */
export const namesAt = (p: number) => part(p, WAY.pull[1] - 0.05, 0.05) * (1 - part(p, WAY.dive, 0.04));
/** How clearly the words of the first picture can be read. They stand still until they are gone. */
export const wordsAt = (p: number) => 1 - part(p, 0.03, 0.055);
/** What is written on the roof moves with the roof, so it goes before the roof does. */
export const carvedAt = (p: number) => 1 - part(p, 0.015, 0.04);
export { PRIZE_BOX };
