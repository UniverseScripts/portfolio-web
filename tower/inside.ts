// The pages inside the tower. One or two pictures move there, and on the About page a star follows the thread. Whatever is
// missing or too slow leaves the page as it is without motion: still pictures, and a thread that shines all the way.
import { EXAMPLE } from "@/content/tower-facts";
import { directory } from "./directory";
import { exhibits } from "./gallery";
import { clamp, mix } from "./kit";
import { ALONE, AT_REST, BEFORE, ENOUGH, judging, PACE, remember, watchMotion } from "./motion";
import { setFamily } from "./pen";
import type { Facts, Room } from "./rooms/room";

/** The code of a room comes only with a page that shows it. */
const ROOMS: Record<string, (canvas: HTMLCanvasElement) => Promise<Room>> = {
  prize: (canvas) => import("./prize").then((m) => m.rooftop(canvas.dataset.sheet!)),
  ...Object.fromEntries(exhibits.map((id) => [id, () => import("./rooms/exhibits").then((m) => m.gestures[id])])),
  maze: () => import("./rooms/maze").then((m) => m.maze),
  architecture: () => import("./rooms/architecture").then((m) => m.architecture),
  services: () => import("./rooms/services").then((m) => m.services),
  traffic: () => import("./rooms/traffic").then((m) => m.traffic),
  evidence: () => import("./rooms/evidence").then((m) => m.evidence),
  retrieval: () => import("./rooms/retrieval").then((m) => m.retrieval),
  inference: () => import("./rooms/inference").then((m) => m.inference),
  operations: () => import("./rooms/operations").then((m) => m.operations),
};
const FACTS: Facts = { example: EXAMPLE };

interface Moving {
  canvas: HTMLCanvasElement;
  o: CanvasRenderingContext2D;
  /** how many units wide its drawing is */
  wide: number;
  /** gets the class "here" when the visitor has come */
  scene: Element;
  room?: Room;
  /** on the page, in pixels */
  top: number;
  height: number;
  since: number;
  steady: number;
  waits: number;
  fresh: boolean;
}

/** A piece of the thread: first along the wall, then down. */
interface Leg {
  e: HTMLElement;
  along: HTMLElement | null;
  down: HTMLElement;
  /** top of the first bend on the page, and length of the straight drop after the last bend */
  top: number;
  height: number;
  /** where the thread comes in, and where it goes down */
  from: number;
  to: number;
  /** radius of each turn, and distance across the wall including the two quarter circles */
  bend: number;
  across: number;
  /** how much thread lies before this piece */
  before: number;
}
/** The star is where people read: so far down in the window. */
const READS = 0.62;
/** Seconds that it takes to catch up. */
const LAG = 0.13;

/** Centre of the thread, following the same two quarter circles as the pegs on the wall. */
function onThread({ from, to, top, bend, across }: Leg, distance: number) {
  if (distance >= across) return [to, top + 2 * bend + distance - across];
  const way = Math.sign(to - from);
  const turn = (Math.PI / 2) * bend;
  if (distance < turn) {
    const angle = distance / bend;
    return [from + way * bend * (1 - Math.cos(angle)), top + bend * Math.sin(angle)];
  }
  if (distance > across - turn) {
    const angle = (across - distance) / bend;
    return [to - way * bend * (1 - Math.cos(angle)), top + bend * (2 - Math.sin(angle))];
  }
  return [from + way * (bend + distance - turn), top + bend];
}

/** The star on the thread. Everything is measured anew when the page changes its size. */
function follow(story: HTMLElement) {
  const walker = story.querySelector<HTMLElement>('[data-t="walker"]')!;
  const bar = document.querySelector<HTMLElement>(".tower .bar")!;
  const star = walker.querySelector("svg")!;
  let legs: Leg[] = [];
  let origin = 0;
  let clearance = 0;
  /** Ease the reading position in page pixels. A long horizontal run uses more thread per pixel. */
  let reading = -1;
  let goal = 0;
  let lag = 0;
  let crossing = 0;
  let litTo = -1;
  const light = (e: HTMLElement | null, k: number) => e?.style.setProperty("--lit", k.toFixed(4));

  return {
    measure() {
      const wall = story.getBoundingClientRect();
      origin = wall.top + scrollY;
      // Allow for the star's corners even when it rotates to 45 degrees.
      clearance = bar.getBoundingClientRect().bottom + star.clientWidth / Math.SQRT2;
      reading = litTo = -1;
      let long = 0;
      let x: number | undefined;
      const pieces = [...story.querySelectorAll<HTMLElement>('[data-t="leg"]')].filter((e) => e.getClientRects().length);
      legs = pieces.map((e) => {
        const along = e.querySelector<HTMLElement>('[data-t="along"]');
        const down = e.querySelector<HTMLElement>('[data-t="down"]')!;
        const fall = down.getBoundingClientRect();
        const to = fall.left + fall.width / 2 - wall.left;
        const from = along?.offsetWidth ? (x ?? to) : to;
        const bend = from === to ? 0 : fall.top - e.getBoundingClientRect().top;
        const across = Math.abs(to - from) - 2 * bend + Math.PI * bend;
        const top = fall.top + scrollY - 2 * bend;
        const leg = { e, along, down, top, height: fall.height, from, to, bend, across, before: long };
        long += across + fall.height;
        x = to;
        return leg;
      });
    },
    /** Where the star should be at this place of the page. */
    aim(y: number, high: number) {
      const end = legs[legs.length - 1];
      goal = clamp(y + high * READS, origin, end.top + 2 * end.bend + end.height);
      lag = high * 0.1;
      // Finish crossing before the header can catch the star, even in short landscape windows.
      crossing = Math.max(1, high * READS - lag - clearance - 4);
    },
    /** One step. Says whether it is still on its way. */
    step(dt: number) {
      if (reading === goal) return false;
      reading = reading < 0 || Math.abs(goal - reading) < 0.05
        ? goal
        : clamp(mix(reading, goal, 1 - Math.exp(-dt / LAG)), goal - lag, goal + lag);
      const leg = legs.findLast((l) => l.top <= reading) ?? legs[0];
      const span = leg.height + 2 * leg.bend;
      const across = leg.across ? Math.min(span / 2, crossing) : 0;
      const travel = reading - leg.top;
      const distance = across > 0 && travel < across
        ? leg.across * (travel / across)
        : leg.across + leg.height * clamp((travel - across) / (span - across));
      const at = leg.before + distance;
      for (const l of legs) {
        // Avoid writing styles on chapters that remain entirely dark or entirely lit.
        const end = l.before + l.across + l.height;
        if (litTo >= 0 && ((litTo < l.before && at < l.before) || (litTo >= end && at >= end))) continue;
        const gone = at - l.before;
        if (l.across) {
          const turn = (Math.PI / 2) * l.bend;
          light(l.along, clamp((gone - turn) / (l.across - 2 * turn)));
          l.e.classList.toggle("begun", gone > 0);
          l.e.classList.toggle("turned", gone >= l.across - turn);
        }
        light(l.down, clamp((gone - l.across) / l.height));
      }
      litTo = at;
      const [x, y] = onThread(leg, distance);
      walker.style.transform = `translate(${x.toFixed(1)}px, ${(y - origin).toFixed(1)}px) rotate(${(at * 0.7).toFixed(1)}deg)`;
      return reading !== goal;
    },
    /** The whole thread shines. */
    rest() {
      reading = litTo = -1;
      // A turn hidden in landscape can be visible again if the phone turns while paused.
      for (const e of story.querySelectorAll<HTMLElement>(".thread")) e.style.removeProperty("--lit");
    },
  };
}

export function start(leave: AbortSignal) {
  const root = document.documentElement;
  const listen = { signal: leave };
  const pauses = [...document.querySelectorAll<HTMLElement>('[data-t="pause"]')];
  const story = document.querySelector<HTMLElement>('[data-t="story"]');
  const thread = story ? follow(story) : undefined;
  const stops = document.querySelector<HTMLElement>('[data-t="stops"]');
  const lift = stops ? directory(stops, leave) : undefined;
  const rooms: Moving[] = [...document.querySelectorAll<HTMLCanvasElement>('[data-t="moving"]')].map((canvas) => ({
    canvas,
    o: canvas.getContext("2d")!,
    wide: Number(canvas.dataset.wide),
    scene: canvas.closest('[data-t="scene"]')!,
    top: 0,
    height: 1,
    since: -1,
    steady: 0,
    waits: 0,
    fresh: true,
  }));

  let mode: "plays" | "paused" | "still" = "still";
  /** becomes smaller on computers that can't keep up */
  let sharpness = 2;
  let [y, high] = [-1, 1];
  let changed = true;
  let drew = false;
  /** when the visitor last did something */
  let touched = performance.now();
  let begun = Infinity;

  // ------------------------------------------------ one step after the other

  const shape = () => {
    high = innerHeight;
    thread?.measure();
    lift?.measure();
    for (const r of rooms) {
      const box = r.canvas.getBoundingClientRect();
      r.top = box.top + scrollY;
      r.height = box.height || 1;
      const dots = Math.max(1, Math.min(devicePixelRatio, sharpness));
      const [a, b] = [Math.round(box.width * dots), Math.round(box.height * dots)];
      if (r.canvas.width !== a || r.canvas.height !== b) Object.assign(r.canvas, { width: a, height: b });
      r.fresh = true;
    }
    changed = true;
    wake();
  };
  const visit = (dt: number) => {
    let busy = false;
    for (const r of rooms) {
      const seen = (Math.min(r.top + r.height, y + high) - Math.max(r.top, y)) / r.height;
      if (seen <= 0 || !r.room) continue;
      if (r.since < 0 && (seen > ENOUGH || mode === "paused")) {
        // Let the portrait and the first canvas paint before starting the thread's clock. On a cold
        // browser the first few frames can be long. A pause or a slow screen must never leave it waiting.
        r.steady = !r.fresh && dt <= 1 / 30 ? r.steady + 1 : 0;
        if (mode === "plays" && r.steady < 3 && performance.now() - begun < 450) {
          busy = true;
        } else {
          r.since = 0;
          r.scene.classList.add("here");
        }
      } else if (r.since >= 0 && mode === "plays") r.since += dt;
      r.waits += dt;
      const runs = mode === "plays" && r.since >= 0;
      const settles = runs && r.since < r.room.settles;
      busy ||= settles;
      if (!r.fresh && !settles && !(runs && r.waits > PACE.resting)) continue;
      const z = r.canvas.width / r.wide;
      r.o.setTransform(1, 0, 0, 1, 0, 0);
      r.o.clearRect(0, 0, r.canvas.width, r.canvas.height);
      r.o.setTransform(z, 0, 0, z, 0, 0);
      r.room.move(r.o, ...(mode === "paused" ? AT_REST : r.since < 0 ? BEFORE : ([r.since, r.since] as const)), FACTS);
      r.fresh = false;
      r.waits = 0;
    }
    return busy;
  };
  const judge = judging({
    began: () => begun,
    dots: () => Math.max(1, Math.min(devicePixelRatio, sharpness)),
    sharpen: (to) => {
      sharpness = to;
      shape();
    },
    surrender: () => settle("still"),
  });
  const step = (dt: number): "now" | "soon" | undefined => {
    if (drew) judge(dt);
    if (mode === "still") return;
    const now = Math.max(0, scrollY);
    const turned = now !== y || changed;
    y = now;
    changed = false;
    let busy = visit(dt);
    drew = busy;
    if (turned && mode === "plays") lift?.aim();
    if (thread && mode === "plays") {
      if (turned) thread.aim(y, high);
      busy = thread.step(dt) || busy;
    }
    return turned || busy ? "now" : mode === "plays" && rooms.length ? "soon" : undefined;
  };

  let last = 0;
  let request = 0;
  let timer = 0;
  const frame = (now: number) => {
    request = 0;
    if (leave.aborted) return;
    const dt = (now - last) / 1000;
    if (dt < PACE.moving) return void (request = requestAnimationFrame(frame));
    last = now;
    try {
      const next = step(Math.min(dt, 0.1));
      if (next === "now") ask();
      else if (next && performance.now() - touched < ALONE * 1000) timer = window.setTimeout(ask, 40);
    } catch (error) {
      settle("still");
      reportError(error);
    }
  };
  const ask = () => {
    clearTimeout(timer);
    timer = 0;
    request ||= requestAnimationFrame(frame);
  };
  const wake = () => {
    if (request || mode === "still") return;
    if (!timer) last = performance.now() - 16;
    ask();
  };
  leave.addEventListener("abort", () => clearTimeout(timer));

  // ------------------------------------------------ what the visitor does

  const settle = (to: typeof mode) => {
    mode = to;
    root.classList.remove("late");
    root.classList.toggle("still", to === "still");
    root.classList.toggle("paused", to === "paused");
    root.classList.toggle("drawn", to !== "still");
    pauses.forEach((pause) => pause.setAttribute("aria-label", to === "plays" ? "Pause motion" : "Play motion"));
    if (to !== "plays") thread?.rest();
    if (to === "still") return;
    furnish();
    begun = performance.now();
    shape();
  };
  /** Gets the drawing code of the rooms on this page. */
  let furnished = false;
  const furnish = () => {
    if (furnished) return;
    furnished = true;
    for (const r of rooms)
      ROOMS[r.canvas.dataset.room!](r.canvas).then(
        (room) => {
          r.room = room;
          changed = true;
          wake();
        },
        () => settle("still"),
      );
  };
  pauses.forEach((pause) =>
    pause.addEventListener(
      "click",
      () => {
        const plays = mode !== "plays";
        remember(plays ? "on" : "off");
        settle(plays ? "plays" : "paused");
      },
      listen,
    ),
  );
  watchMotion(leave, (choice) => {
    if (choice === "off" && mode !== "plays") return;
    settle(choice === "on" ? "plays" : choice === "off" ? "paused" : "still");
  });
  for (const sign of ["scroll", "pointermove", "pointerdown", "keydown", "focus", "pageshow"])
    addEventListener(
      sign,
      () => {
        touched = performance.now();
        if (!timer) wake();
      },
      { ...listen, passive: true },
    );
  addEventListener("scroll", wake, { ...listen, passive: true });

  setFamily(`${getComputedStyle(root).getPropertyValue("--font-archivo")}, sans-serif`);
  root.classList.add("ready");
  const asked = root.classList.contains("still") && !root.classList.contains("late");
  settle(asked ? "still" : root.classList.contains("paused") ? "paused" : "plays");
  // the page gets longer when a picture or a typeface arrives
  const sizes = new ResizeObserver(() => mode !== "still" && shape());
  sizes.observe(document.querySelector(".tower")!);
  addEventListener("resize", () => mode !== "still" && shape(), listen);
  leave.addEventListener("abort", () => sizes.disconnect());
  document.fonts.ready.then(() => !leave.aborted && mode !== "still" && shape());
}
