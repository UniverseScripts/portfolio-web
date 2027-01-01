import type { Box, Camera } from "./kit";

// The tower in its own units, 1600 wide and 844 a floor. The painters, the page and the opening share these places.
// The roof is floor 0, the floors are 1 to 8, and whatever hangs under the last floor is floor 9.

export const WIDTH = 1600;
export const FLOOR = 844;
/** A room, and the open hall beside it. Below them lies the edge of the floor. */
export const ROOM = { w: 636, h: 780 };
/** What somebody who stands in a room calls the floor. */
export const GROUND = 778;
/** The shaft in which the lift runs, and half its width. */
export const SHAFT = { x: 800, half: 128 };
/** Where a floor's planet docks, measured from the top of the floor, and its size there. */
export const DOCK = { y: 178, r: 84 };

/** Odd floors have their room on the right, even ones on the left. */
export const isRight = (floor: number) => floor % 2 === 1;
export const roomLeft = (floor: number) => (floor === 8 || !isRight(floor) ? 36 : 928);

/** The labyrinth on the last floor: its middle, and how far its bronze rim reaches. */
export const MIDDLE = { x: 800, y: 446, r: 326 };
/** The part of a floor in which something moves, seen from the floor's upper left corner: its room, or the labyrinth. */
export const boxOf = (floor: number): Box =>
  floor === 8 ? { x: MIDDLE.x - MIDDLE.r, y: MIDDLE.y - MIDDLE.r, w: 2 * MIDDLE.r, h: 2 * MIDDLE.r } : { x: roomLeft(floor), y: 0, ...ROOM };

/** Where the lift stands: on the roof, and in every floor. */
export const LIFT = { roof: 745, rest: 412, w: 250, h: 66 };
/** The middle of the foot of Alodi's prize. */
export const PRIZE = { x: 214, y: 716 };
/** The stones under the last floor, from left to right. The footer stands on all but the two at the ends, and the star is
 * carved into the one in the middle, right below the labyrinth. */
export const STONES = [36, 394, 315, 110, 281, 168, 260, 36];
/** The whole tower as the camera sees it, from above the prize down to the point under the last floor. */
export const SEE = { y: 440, h: 7986 };
/** The part of it that is painted in one small picture. */
export const SMALL = { y: 700, h: 7726 };
/** A floor on a phone, in units of a window 390 wide: the band with its name, and below it the room. */
export const PHONE = { w: 390, band: 40, room: 360 };
/** A phone's picture is wider than a room is high, so every floor shows the part that tells its story: how big, and down to
 * which place. The lift hides the lowest 12 units of the picture, so most of them reach a little below the floor. */
const CUTS = [[0.62, 719], [0.57, 797], [0.56, 797], [0.54, 800], [0.55, 797], [0.515, 797], [0.525, 797], [0.53, 797]] as const; // prettier-ignore
/** The part of a floor that a phone shows, seen from the floor's upper left corner. */
export const cutOf = (floor: number): Camera => {
  const [z, low] = CUTS[floor - 1];
  const box = boxOf(floor);
  const w = PHONE.w / z;
  return { x: Math.min(WIDTH - w, Math.max(0, box.x + box.w / 2 - w / 2)), y: low - PHONE.room / z, z };
};
