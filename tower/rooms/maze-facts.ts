// The shape of the big labyrinth on the About page. The page needs it as well, so it stands apart from the drawing code.
import type { Point } from "../kit";
import { labyrinth } from "../labyrinth";

/** In units of the page, 1600 across. `r` is half of the picture. */
export const MAZE = { path: 38, hall: 200, r: 512 };
const { way, arcs, rim } = labyrinth({ path: MAZE.path, hall: MAZE.hall, into: 0.045, door: "bottom" });
export const MAZE_ARCS = arcs;
/** From the door to the portrait, seen from the middle. */
export const MAZE_WAY: readonly Point[] = way;
export const MAZE_RIM = rim;
/** Where the thread leaves the picture, seen from its upper left corner. */
export const MAZE_EXIT = { x: MAZE.r + way[0][0], y: 2 * MAZE.r };
