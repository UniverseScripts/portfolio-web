// What the lift and the pages inside the tower have in common: when something moves, how often it is drawn, what happens
// on a computer that can't keep up, and what the browser remembers of all this.

/** A room at rest, for everybody who has stopped the motion: [seconds since the arrival, clock]. */
export const AT_REST = [99, 1.2] as const;
/** A room into which nobody has come yet. */
export const BEFORE = [0, 0] as const;
/** Seconds between two drawings. Fast screens don't need more, and while nobody scrolls, much less is enough. */
export const PACE = { moving: 0.0065, resting: 0.036 };
/** After so many seconds without a sign of the visitor the small life rests as well. */
export const ALONE = 60;
/** How much of a room has to be in the window before its light goes on. */
export const ENOUGH = 0.55;

type Motion = "on" | "off" | "still";

/** What the visitor chose, or that this computer is too slow. For this visit only: whatever stays in a browser for longer would
 * need an explanation beside the button, or a question (read by the small script in app/(tower)/layout.tsx). */
export const remember = (motion: Motion) => {
  try {
    sessionStorage.setItem("motion", motion);
  } catch {
    // private windows may refuse; then the choice lasts as long as the page
  }
};

/** Back and Forward can revive the entire page. Only apply a preference changed while it was away.
 * Chrome can drop and reinstate a media query in its page cache. That pair of events is not a new
 * request to reduce motion, and must not undo a visitor's explicit Play on the intervening page. */
export function watchMotion(signal: AbortSignal, apply: (motion: Motion) => void) {
  const read = () => {
    try {
      return sessionStorage.getItem("motion");
    } catch {
      return null;
    }
  };
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = media.matches;
  let away = false;
  let previous: string | null = null;
  const hide = () => {
    away = true;
    previous = read();
  };
  const show = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    away = false;
    // The query can switch off just before pagehide. On return it already has its
    // restored value, but Chrome may deliver the change event after pageshow.
    const wasReduced = reduced;
    reduced = media.matches;
    const choice = read();
    if (choice !== previous && (choice === "on" || choice === "off" || choice === "still")) apply(choice);
    else if (choice === null && reduced && !wasReduced) apply("off");
  };
  const change = () => {
    if (away || reduced === media.matches) return;
    reduced = media.matches;
    if (reduced) apply("off");
  };
  addEventListener("pagehide", hide, { signal });
  addEventListener("pageshow", show, { signal });
  media.addEventListener("change", change, { signal });
}

interface Drawing {
  /** When it began, on the clock of performance.now(). Nothing counts while the page still loads. */
  began: () => number;
  /** How many points it has on every pixel of the page. */
  dots: () => number;
  sharpen: (dots: number) => void;
  surrender: () => void;
}
/** Draws less sharply if more than half of the drawings take too long, and gives up if they take far too long for a while.
 * One slow moment doesn't count, for another program may have caused it. */
export function judging({ began, dots, sharpen, surrender }: Drawing) {
  let times: number[] = [];
  let strikes = 0;
  let hints = 0;
  /** how sharp the drawing was at first, and how long it took */
  let first: [sharp: number, time: number] | undefined;
  let sure = false;
  /** `took`: the seconds from the last drawing until now */
  return (took: number) => {
    if (performance.now() - began() < 1500) return;
    times.push(took);
    if (times.length < 10 || times.reduce((a, b) => a + b) < 0.7) return;
    const usual = times.sort((a, b) => a - b)[times.length >> 1];
    times = [];
    strikes = usual > 1 / 24 ? strikes + 1 : 0;
    if (strikes > 3) {
      remember("still");
      surrender();
    } else if (usual < 1 / 46 || sure) hints = 0;
    else if (!first && ++hints < 2) return;
    else if (dots() > 1) {
      first ??= [dots(), usual];
      sharpen(Math.max(1, dots() * 0.8));
    } else if (first && usual > 0.85 * first[1]) {
      // It wasn't the sharpness: to save power, some phones draw 30 pictures a second, however small they are.
      sure = true;
      sharpen(first[0]);
    }
  };
}
