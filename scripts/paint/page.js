// Runs in the browser that paints: knows every picture of the tower, and paints one of them when it is asked to.
import { boxOf, cutOf, DOCK, FLOOR, isRight, PHONE, ROOM, SHAFT, SMALL, WIDTH } from "../../tower/places";
import { drawOpening } from "../../tower/opening";
import { disc } from "../../tower/pen";
import { drawPrize, PRIZE_BOX } from "../../tower/prize";
import { SHEET } from "../../tower/word";
import { EXAMPLE } from "../../content/tower-facts";
import { MAZE_BOX, paintBigMaze, paintClew, paintPlaster, paintSky as paintAboutSky, paintTrophy, PLASTER_BOX, SHELF_BOX, SKY_BOX } from "./about";
import { paintBall, paintLatin, paintSheet } from "./planets";
import { paintPrizeSheet } from "./prize";
import { CLOUDS, paintClouds, paintFarPlanet, paintStars } from "./sky";
import { marble } from "./materials";
import { paintRing as paintBinding, paintSchoolWall, paintStylus, paintSun, paintTablet, RING_BOX, STYLUS_BOX, SUN_BOX, TABLET, WALL_BOX } from "./school";
import { paintFloor, paintFoot, paintPhoneRoof, paintRoof, paintRoom } from "./tower";
import { furniture } from "./exhibits";
import { exhibits, gallery, roomFor } from "../../tower/gallery";
import { gestures } from "../../tower/rooms/exhibits";
import { AT_REST } from "../../tower/motion";
import { room as architecture } from "./rooms/architecture";
import { room as services } from "./rooms/services";
import { room as traffic } from "./rooms/traffic";
import { room as evidence } from "./rooms/evidence";
import { room as retrieval } from "./rooms/retrieval";
import { room as inference } from "./rooms/inference";
import { room as operations } from "./rooms/operations";
import { room as middle } from "./rooms/middle";

const ROOMS = [null, architecture, services, traffic, evidence, retrieval, inference, operations, middle];
const FACTS = { example: EXAMPLE };

/** What moves in a room, long after the lift has arrived. The page draws it itself; here it is for everybody who sees the
 * page without motion, and for the small picture of the whole tower. */
function paintRest(o, i) {
  const { x, y, w, h } = boxOf(i);
  o.save();
  o.translate(x, y);
  o.beginPath();
  o.rect(0, 0, w, h);
  o.clip();
  ROOMS[i].move(o, ...AT_REST, FACTS);
  o.restore();
}
/** The planet of a floor in its dock. On the last floor it stands beside the labyrinth. */
function paintDocked(o, i) {
  const [x, y, r] = i < 8 ? [SHAFT.x, DOCK.y, DOCK.r] : [134, 206, 50];
  o.save();
  o.translate(x, y);
  o.scale(r / SHEET.ball, r / SHEET.ball);
  paintBall(o, i - 1);
  paintLatin(o, i - 1);
  o.restore();
}
/** A floor on a phone: a marble band with its planet, and below it the best part of its room. */
function paintPhoneFloor(o, i) {
  const { w, band, room } = PHONE;
  const cut = ({ x, y, z }, top, height) => {
    o.save();
    o.beginPath();
    o.rect(0, top, w, height);
    o.clip();
    o.translate(0, top);
    o.scale(z, z);
    o.translate(-x, -y);
    paintFloor(o, i, ROOMS[i], false);
    o.restore();
  };
  cut(cutOf(i), band, room);
  cut({ x: i === 8 ? 52 : isRight(i) ? 60 : 934, y: 62, z: w / 606 }, 0, band);
  o.fillStyle = "rgba(20,4,12,.5)";
  o.fillRect(0, band, w, 4);
  o.save();
  o.translate(32, band / 2 - 0.5);
  disc(o, 0, 1.4, 17.4, "rgba(60,26,16,.55)");
  disc(o, 0, 0, 17, "#c68a45");
  disc(o, 0, 0, 15.6, "#2a120c");
  o.scale(14.6 / SHEET.ball, 14.6 / SHEET.ball);
  paintBall(o, i - 1);
  paintLatin(o, i - 1);
  o.restore();
}
/** What the opening comes to in the end, for everybody who sees the page without motion. */
async function paintStill(o, stage) {
  const planets = Object.assign(document.createElement("canvas"), { width: 8 * SHEET.cell, height: 3 * SHEET.cell });
  paintSheet(planets.getContext("2d"));
  drawOpening(o, stage, { planets, near: [] }, { t: 99, p: 0, life: 0, dots: 1 });
}
function paintLitPrize(o) {
  const cell = { w: PRIZE_BOX.w * 2, h: PRIZE_BOX.h * 2 };
  const sheet = Object.assign(document.createElement("canvas"), { width: cell.w * 5, height: cell.h });
  const s = sheet.getContext("2d");
  s.scale(2, 2);
  paintPrizeSheet(s);
  drawPrize(o, sheet, cell, 99);
}
/** The whole tower, from the roof (0) to the foot (9). */
function paintTower(o) {
  for (let i = 0; i <= 9; i++) {
    o.save();
    o.translate(0, i * FLOOR);
    if (i === 0) paintRoof(o);
    else if (i < 9) {
      paintFloor(o, i, ROOMS[i]);
      paintRest(o, i);
    } else {
      o.scale(1, 0.9);
      paintFoot(o);
    }
    o.restore();
  }
}

/** A camera that looks at nothing in particular: a still has no tower in it. */
const FLAT = Object.fromEntries(["roof", "whole", "floor"].map((name, i) => [name, { x: 0, y: 0, z: [1, 0.1, 1][i] }]));
/** name, the part of the world it shows, dots per unit, quality */
const PICTURES = {
  clouds: { box: { x: 0, y: 0, ...CLOUDS }, scale: 1, quality: 55, solid: true, paint: paintClouds },
  "stars-small": {
    box: { x: 0, y: 0, w: 760, h: 700 },
    scale: 1.5,
    quality: 55,
    paint: (o) => paintStars(o, { w: 760, h: 700, seed: 77, dust: 620, bright: 20, big: 1.05 }),
  },
  "stars-big": {
    box: { x: 0, y: 0, w: 1130, h: 980 },
    scale: 1.5,
    quality: 55,
    paint: (o) => paintStars(o, { w: 1130, h: 980, seed: 34, dust: 0, bright: 21, big: 1.9 }),
  },
  "far-planet": { box: { x: -322, y: -230, w: 644, h: 460 }, scale: 1, quality: 55, paint: paintFarPlanet },
  planets: { box: { x: 0, y: 0, w: 8 * SHEET.cell, h: 3 * SHEET.cell }, scale: 1, quality: 60, paint: paintSheet },
  "still-row": {
    box: { x: 0, y: -110, w: WIDTH, h: 680 },
    scale: 1.25,
    quality: 58,
    paint: (o) => paintStill(o, { wide: true, w: WIDTH, h: FLOOR, u: 1, star: [148, 226], words: 366, ...FLAT }),
  },
  "still-ring": {
    box: { x: 0, y: -100, w: PHONE.w, h: 430 },
    scale: 2,
    quality: 52,
    paint: (o) => paintStill(o, { wide: false, w: PHONE.w, h: 664, u: 1, star: [195, 112], words: 236, ...FLAT }),
  },
  "still-prize": { box: PRIZE_BOX, scale: 1.75, quality: 60, paint: paintLitPrize },
  prize: { box: { x: 0, y: 0, w: 5 * PRIZE_BOX.w, h: PRIZE_BOX.h }, scale: 1.75, quality: 60, paint: paintPrizeSheet },
  tower: { box: { x: 0, w: WIDTH, ...SMALL }, scale: 0.3, quality: 60, paint: paintTower },
};
/** For stones and plates that the page builds itself: it adds the light, so this has none. */
const SLAB = { x: 0, y: 0, w: 620, h: 480 };
PICTURES.marble = {
  box: SLAB,
  scale: 1.5,
  quality: 50,
  solid: true,
  paint: (o) => marble(o, 0, 0, SLAB.w, SLAB.h, 23, { c: "#d9c8a9", l: "#d9c8a9", d: "#d3c1a1" }),
};
/** The About page: the labyrinth around the portrait, and the school room. */
Object.assign(PICTURES, {
  "about-sky": { box: SKY_BOX, scale: 1, quality: 45, solid: true, paint: paintAboutSky },
  maze: { box: MAZE_BOX, scale: 1.4, quality: 52, paint: paintBigMaze },
  plaster: { box: PLASTER_BOX, scale: 1, quality: 45, paint: paintPlaster },
  clew: { box: SHELF_BOX, scale: 2, quality: 58, paint: paintClew },
  trophy: { box: SHELF_BOX, scale: 2, quality: 58, paint: (o) => paintTrophy(o, paintLitPrize) },
  "trophy-small": { box: SHELF_BOX, scale: 1.2, quality: 58, paint: (o) => paintTrophy(o, paintLitPrize) },
  school: { box: WALL_BOX, scale: 1.25, quality: 52, solid: true, paint: paintSchoolWall },
  "school-sun": { box: SUN_BOX, scale: 1, quality: 55, paint: paintSun },
  tablet: { box: { x: 0, y: 0, w: TABLET.size, h: TABLET.size }, scale: 2, quality: 60, paint: paintTablet },
  binding: { box: RING_BOX, scale: 2, quality: 60, paint: paintBinding },
  stylus: { box: STYLUS_BOX, scale: 2, quality: 60, paint: paintStylus },
});
const ROOF = { x: 0, y: 714, w: WIDTH, h: FLOOR - 714 };
for (const [size, scale, quality] of [
  ["", 1, 60],
  ["-large", 1.5, 54],
]) {
  PICTURES[`roof${size}`] = { box: ROOF, scale, quality, paint: paintRoof };
  for (let i = 1; i <= 8; i++)
    PICTURES[`floor-${i}${size}`] = {
      box: { x: 0, y: 0, w: WIDTH, h: FLOOR },
      scale,
      quality,
      paint: (o) => {
        paintFloor(o, i, ROOMS[i]);
        paintDocked(o, i);
      },
    };
}
PICTURES["roof-phone"] = { box: { x: 610, y: 715, w: 380, h: FLOOR - 715 }, scale: 3, quality: 54, paint: paintPhoneRoof };
for (let i = 1; i <= 8; i++)
  PICTURES[`phone-${i}`] = {
    box: { x: 0, y: 0, w: PHONE.w, h: PHONE.band + PHONE.room },
    scale: 2.5,
    quality: 54,
    paint: (o) => paintPhoneFloor(o, i),
  };
for (let i = 1; i <= 8; i++)
  PICTURES[`rest-${i}`] = {
    box: boxOf(i),
    scale: 1.5,
    quality: 58,
    paint: (o) => paintRest(o, i),
  };

// The same 636 × 780 opening on a phone and on a large screen. The rest of the floor is already in the lift.
for (const id of exhibits) {
  const box = { x: 0, y: 0, ...ROOM };
  PICTURES[`exhibit-${id}`] = {
    box, scale: 1.5, quality: 58, solid: true, paint: (o) => paintRoom(o, roomFor(id), furniture[id]),
  };
  // A flattened still costs less than fetching the wall and a transparent layer of fire or lamplight.
  PICTURES[`pose-${id}`] = {
    ...PICTURES[`exhibit-${id}`],
    paint: (o) => {
      o.save();
      paintRoom(o, roomFor(id), furniture[id]);
      o.restore();
      gestures[id].move(o, ...AT_REST, FACTS);
    },
  };
}

// In the directory each opening is a small, complete view of the same room.
// Flatten the furniture and the moving parts here instead of loading sixteen canvases.
for (const id of gallery.slice(1).flat()) {
  const level = roomFor(id);
  const room = furniture[id] ?? ROOMS[level];
  const motion = gestures[id] ?? room;
  PICTURES[`window-${id}`] = {
    box: { x: 0, y: 0, ...ROOM }, scale: 0.5, quality: 54, solid: true,
    paint: (o) => {
      o.save();
      paintRoom(o, level, room);
      o.restore();
      motion.move(o, ...AT_REST, FACTS);
    },
  };
}

export const names = Object.keys(PICTURES);
/** One picture without any loss. paint.mjs makes it small, at the quality that stands in the list. */
export async function paint(name) {
  const { box, scale, quality, solid, paint: draw } = PICTURES[name];
  const c = Object.assign(document.createElement("canvas"), {
    width: Math.round(box.w * scale),
    height: Math.round(box.h * scale),
  });
  const o = c.getContext("2d", { alpha: !solid });
  // small pictures are painted four times as big and made smaller, so that fine lines stay calm
  const big = scale < 0.5 ? Object.assign(document.createElement("canvas"), { width: c.width * 4, height: c.height * 4 }) : c;
  const b = big === c ? o : big.getContext("2d");
  const s = scale * (big.width / c.width);
  b.scale(s, s);
  b.translate(-box.x, -box.y);
  await draw(b);
  if (big !== c) {
    const half = Object.assign(document.createElement("canvas"), { width: c.width * 2, height: c.height * 2 });
    const h = half.getContext("2d");
    for (const [to, from] of [
      [h, big],
      [o, half],
    ]) {
      to.imageSmoothingQuality = "high";
      to.drawImage(from, 0, 0, to.canvas.width, to.canvas.height);
    }
  }
  const blob = await new Promise((done) => c.toBlob(done, "image/webp", 1));
  const url = await new Promise((done) => {
    const r = new FileReader();
    r.onload = () => done(r.result);
    r.readAsDataURL(blob);
  });
  return { width: c.width, height: c.height, quality, data: url.slice(url.indexOf(",") + 1) };
}
