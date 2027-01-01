"use client";
import { useSyncExternalStore } from "react";

const never = () => () => {};

/** The year of the copyright line. The page is built once and read for a long time, so the year comes from the visitor's
 * clock, unless that is slow: then it is the year in which the page was built. */
export function Year({ built }: { built: number }) {
  return useSyncExternalStore(
    never,
    () => Math.max(built, new Date().getFullYear()),
    () => built,
  );
}
