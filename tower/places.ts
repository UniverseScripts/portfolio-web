// The tower in its own units, 1600 wide and 844 a floor. The painters, the page and the opening share these places.
// The roof is floor 0, the floors are 1 to 8, and whatever hangs under the last floor is floor 9.

export const WIDTH = 1600;
export const FLOOR = 844;
/** A room, and the open hall beside it. Below them lies the edge of the floor. */
export const ROOM = { w: 636, h: 780 };
/** The shaft in which the lift runs, and half its width. */
export const SHAFT = { x: 800, half: 128 };
/** Where a floor's planet docks, measured from the top of the floor, and its size there. */
export const DOCK = { y: 178, r: 84 };

/** Odd floors have their room on the right, even ones on the left. */
export const isRight = (floor: number) => floor % 2 === 1;
export const roomLeft = (floor: number) => (floor === 8 || !isRight(floor) ? 36 : 928);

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
/** A floor on a phone, in units of a window 390 wide: the band with its name, and the part of the room below it that
 * begins at `from` (seen from the corner of the room) and is shown `z` times as big. */
export const PHONE = { w: 390, band: 40, room: 360, z: 0.62, from: { x: 3.5, y: 138 } };
