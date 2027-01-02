// The pages inside the tower. One or two pictures move there, and on the About page a star follows the thread. Whatever is
// missing or too slow leaves the page as it is without motion: still pictures, and a thread that shines all the way.
import { EXAMPLE } from "@/content/tower-facts";
import { clamp, mix } from "./kit";
import { ALONE, AT_REST, BEFORE, ENOUGH, judging, PACE, remember } from "./motion";
import { setFamily } from "./pen";
import type { Facts, Room } from "./rooms/room";

/** The code of a room comes only with a page that shows it. */
const ROOMS: Record<string, () => Promise<Room>> = {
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
  waits: number;
  fresh: boolean;
}

/** A piece of the thread: first along the wall, then down. */
interface Leg {
  e: HTMLElement;
  along: HTMLElement | null;
  down: HTMLElement | null;
  /** from the top of the page */
  top: number;
  height: number;
  /** where the thread comes in, and where it goes down */
  from: number;
  to: number;
  /** how much thread lies before this piece */
  before: number;
}
/** How much of a piece's height one scrolls while the star goes along the wall. On the rest of it, it goes down. */
const ALONG = 0.5;
/** The star is where people read: so far down in the window. */
const READS = 0.62;
/** Seconds that it takes to catch up. */
const LAG = 0.13;

/** The star on the thread. Everything is measured anew when the page changes its size. */
function follow(story: HTMLElement) {
  const walker = story.querySelector<HTMLElement>('[data-t="walker"]')!;
  let legs: Leg[] = [];
  let corner = { x: 0, y: 0 };
  let long = 0;
  /** how far it has come, and how far it should be */
  let at = -1;
  let goal = 0;
  const light = (e: HTMLElement | null, k: number) => e?.style.setProperty("--lit", k.toFixed(4));

  return {
    measure() {
      const wall = story.getBoundingClientRect();
      corner = { x: wall.left, y: wall.top + scrollY };
      long = 0;
      let x: number | undefined;
      legs = [...story.querySelectorAll<HTMLElement>('[data-t="leg"]')].map((e) => {
        const [along, down] = ["along", "down"].map((name) => e.querySelector<HTMLElement>(`[data-t="${name}"]`));
        const box = e.getBoundingClientRect();
        const line = along?.getBoundingClientRect();
        const fall = down!.getBoundingClientRect();
        const to = fall.left + fall.width / 2 - wall.left;
        const from = line?.width ? (x ?? to) : to;
        const leg = { e, along, down, top: box.top + scrollY, height: fall.bottom - box.top, from, to, before: long };
        long += Math.abs(to - from) + leg.height;
        x = to;
        return leg;
      });
    },
    /** Where the star should be at this place of the page. */
    aim(y: number, high: number) {
      const line = y + high * READS;
      const leg = legs.findLast((l) => l.top <= line) ?? legs[0];
      const k = clamp((line - leg.top) / leg.height);
      const wide = Math.abs(leg.to - leg.from);
      const first = wide ? clamp(k / ALONG) : 1;
      const then = wide ? clamp((k - ALONG) / (1 - ALONG)) : k;
      goal = leg.before + wide * first + leg.height * then;
    },
    /** One step. Says whether it is still on its way. */
    step(dt: number) {
      const next = at < 0 || Math.abs(goal - at) < 0.4 ? goal : mix(at, goal, 1 - Math.exp(-dt / LAG));
      if (next === at) return false;
      at = next;
      let place = [0, 0];
      for (const l of legs) {
        const wide = Math.abs(l.to - l.from);
        const gone = at - l.before;
        const [k, d] = [wide ? clamp(gone / wide) : Number(gone > 0), clamp((gone - wide) / l.height)];
        light(l.along, k);
        light(l.down, d);
        l.e.classList.toggle("begun", gone > 0);
        l.e.classList.toggle("turned", gone > wide);
        if (gone >= 0) place = [mix(l.from, l.to, k), l.top - corner.y + d * l.height];
      }
      walker.style.transform = `translate(${place[0].toFixed(1)}px, ${place[1].toFixed(1)}px) rotate(${(at * 0.7).toFixed(1)}deg)`;
      return at !== goal;
    },
    /** The whole thread shines. */
    rest() {
      at = -1;
      for (const l of legs) for (const e of [l.along, l.down]) e?.style.removeProperty("--lit");
      for (const l of legs) l.e.classList.add("begun", "turned");
    },
  };
}

export function start(leave: AbortSignal) {
  const root = document.documentElement;
  const listen = { signal: leave };
  const pauses = [...document.querySelectorAll<HTMLElement>('[data-t="pause"]')];
  const story = document.querySelector<HTMLElement>('[data-t="story"]');
  const thread = story ? follow(story) : undefined;
  const rooms: Moving[] = [...document.querySelectorAll<HTMLCanvasElement>('[data-t="moving"]')].map((canvas) => ({
    canvas,
    o: canvas.getContext("2d")!,
    wide: Number(canvas.dataset.wide),
    scene: canvas.closest('[data-t="scene"]')!,
    top: 0,
    height: 1,
    since: -1,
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
        r.since = 0;
        r.scene.classList.add("here");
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
      ROOMS[r.canvas.dataset.room!]().then(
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
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => e.matches && mode === "plays" && settle("paused"), listen);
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
