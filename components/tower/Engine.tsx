"use client";

import { useEffect } from "react";

/** Everything can be read without it. It loads the code that draws and moves, once the page stands. */
export function Engine() {
  useEffect(() => {
    const leave = new AbortController();
    import("@/tower/engine").then(
      ({ start }) => !leave.signal.aborted && start(leave.signal),
      () => document.documentElement.classList.add("still"),
    );
    return () => leave.abort();
  }, []);
  return null;
}
