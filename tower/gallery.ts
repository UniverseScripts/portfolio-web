import type { ProjectIdentifier } from "../content/types";

/** In walking order. The first door on a floor uses the lift's own room. The roof is level zero. */
export const gallery = [
  ["alodi"],
  ["architecturelab"],
  ["llmops", "roomie", "vora"],
  ["develarper"],
  ["shiftlock", "agentrisk-daas"],
  ["lexvi", "local-rag-api", "weatherise"],
  ["pulsemind", "ignis", "lantern"],
  ["weat", "diola"],
] as const satisfies readonly (readonly [ProjectIdentifier, ...ProjectIdentifier[]])[];

export type Level = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
type Doors = (typeof gallery)[number];
export type Exhibit = Exclude<Doors[number], Doors[0]>;

/** The painter and the page agree on which wall to use. */
export const exhibits = gallery.flatMap((doors) => doors.slice(1)) as Exhibit[];

// Keep the keys narrow. Adding a project without assigning it a door must fail at positions.get(id).
const positions = new Map<Doors[number], Level>();
for (const [level, doors] of gallery.entries()) {
  for (const door of doors) {
    if (positions.has(door)) throw new Error(`Two rooms for ${door}`);
    positions.set(door, level as Level);
  }
}

export function roomFor(id: ProjectIdentifier): Level {
  const level = positions.get(id);
  if (level === undefined) throw new Error(`No room for ${id}`);
  return level;
}

export function isExhibit(id: ProjectIdentifier): id is Exhibit {
  return gallery[roomFor(id)][0] !== id;
}

/** A circuit within this floor. Where there's only one project, take the stairs down one floor. */
export function nextDoor(id: ProjectIdentifier) {
  const level = roomFor(id);
  const doors: readonly ProjectIdentifier[] = gallery[level];
  if (doors.length === 1) return gallery[(level + 1) % gallery.length][0];
  return doors[(doors.indexOf(id) + 1) % doors.length];
}
