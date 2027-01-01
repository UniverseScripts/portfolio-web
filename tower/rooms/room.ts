import type { Pen } from "../pen";

/** What the pictures may say. It comes from the content files, so that nobody types a number into a drawing. */
export interface Facts {
  /** The example on the scales: requests in all, and how many of them pass on the old and on the new model. */
  example: { of: number; before: number; after: number };
}

/** The moving part of a room. Its origin is the upper left corner of the part that moves, see `boxOf` in places.ts. */
export interface Room {
  /** Seconds after the arrival until only the small life goes on. */
  settles: number;
  /** `t` is the time since the lift arrived, `u` a clock that never starts again. */
  move(o: Pen, t: number, u: number, facts: Facts): void;
}
