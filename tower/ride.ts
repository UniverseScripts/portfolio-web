// The lift rides by scrolling the page, so that wheel, finger and button all move the same thing. As soon as the visitor
// does something, the ride ends where it is.
import { clamp, ease, mix } from "./kit";

const TAKE_OVER = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

/** Resolves with true when it has arrived, and with false when somebody took over. */
export function ride(to: number, seconds: number, how: "linear" | "glide", leave: AbortSignal): Promise<boolean> {
  const from = scrollY;
  const over = new AbortController();
  return new Promise((done) => {
    const stop = (arrived: boolean) => {
      over.abort();
      done(arrived);
    };
    for (const type of TAKE_OVER) addEventListener(type, () => stop(false), { signal: over.signal, passive: true });
    leave.addEventListener("abort", () => stop(false), { signal: over.signal });
    let begin = 0;
    const step = (now: number) => {
      if (over.signal.aborted) return;
      begin ||= now;
      const k = clamp((now - begin) / 1000 / seconds);
      scrollTo(0, mix(from, to, ease[how](k)));
      if (k < 1) requestAnimationFrame(step);
      else stop(true);
    };
    requestAnimationFrame(step);
  });
}
