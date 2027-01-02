"use client";

import { useEffect } from "react";

/** Everything can be read without it. It loads the code that moves the pages inside the tower, once the page stands. */
export function Inside() {
  useEffect(() => {
    const leave = new AbortController();
    import("@/tower/inside").then(
      ({ start }) => !leave.signal.aborted && start(leave.signal),
      () => document.documentElement.classList.add("still"),
    );
    return () => leave.abort();
  }, []);
  return null;
}
