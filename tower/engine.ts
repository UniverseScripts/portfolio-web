// Brings the page to life: it draws the opening, takes the lift from floor to floor, and lets a room move when the lift
// arrives. Without it, and for everybody who wants less motion, the same page shows the same words with still pictures.
import { EXAMPLE } from "@/content/tower-facts";
import { PICTURES } from "@/content/tower-pictures";
import { clamp, part, sprite, type Box } from "./kit";
import { measure, type Parts, type Places } from "./measure";
import { ALONE, AT_REST, BEFORE, ENOUGH, judging, PACE, remember, watchMotion } from "./motion";
import { cameraAt, carvedAt, DONE, drawOpening, liftAt, namesAt, planetsAt, WAY, wordsAt, type Pictures, type View } from "./opening";
import { setFamily } from "./pen";
import { boxOf, cutOf, FLOOR, LIFT, PHONE, SHAFT, SMALL, WIDTH } from "./places";
import { ride } from "./ride";
import type { Facts, Room } from "./rooms/room";
import { WORD } from "./word";

const FACTS: Facts = { example: EXAMPLE };
/** Where a floor looks different from the tower, the page appears on top of it, and then the tower goes: how much of the
 * way each of the two takes. Where they look the same, one takes over from the other at once. */
const [COMES, GOES] = [0.045, 0.02];

const find = <T extends HTMLElement = HTMLElement>(name: string) => {
  const e = document.querySelector<T>(`[data-t="${name}"]`);
  if (!e) throw new Error(`The page has no "${name}".`);
  return e;
};
/** A picture that the camera can draw at once, because it is unpacked already, beside the page's own work. An <img> would be
 * unpacked when the camera first sees it, in the middle of the ride, and everything would stop for a moment. */
const load = async (src: string) => {
  const file = await fetch(src);
  if (!file.ok) throw new Error(`${src}: ${file.status}`);
  return createImageBitmap(await file.blob());
};

// The browser remembers a pixel offset. Record only which layout it belongs to on
// this history entry, leaving the browser in charge of the actual reading position.
function shortOpening(short: boolean) {
  try {
    if (Boolean(history.state?.shortOpening) === short) return;
    const state = { ...history.state };
    if (short) state.shortOpening = true;
    else delete state.shortOpening;
    history.replaceState(state, "");
  } catch {
    // A restricted browser can refuse a history update. The page itself still works.
  }
}

// Chrome can restore the old offset again just after pageshow. A retry cancels
// any height change pending from the previous drawing.
function afterRestore(signal: AbortSignal, change: () => void) {
  if (document.readyState === "complete") return change();
  addEventListener("pageshow", () => requestAnimationFrame(() => {
    if (!signal.aborted) change();
  }), { signal, once: true });
}

export function start(leave: AbortSignal) {
  const root = document.documentElement;
  const sections = [...document.querySelectorAll<HTMLElement>('[data-t="floor"]')];
  const keys = [...document.querySelectorAll<HTMLElement>('[data-t="key"]')];
  /** one in the bar, one in the footer */
  const pauses = [...document.querySelectorAll<HTMLElement>('[data-t="pause"]')];
  let floor = -1;
  /** Lights the letter of the floor on which the visitor is. */
  const mark = (i: number) => {
    if (i === floor) return;
    floor = i;
    keys.forEach((key, k) => (k === i ? key.setAttribute("aria-current", "location") : key.removeAttribute("aria-current")));
  };
  const name = (playing: boolean) => pauses.forEach((pause) => pause.setAttribute("aria-label", playing ? "Pause motion" : "Play motion"));
  const onPause = (then: () => void, signal: AbortSignal) => pauses.forEach((pause) => pause.addEventListener("click", then, { signal }));

  /** The page without motion. Play changes it into the other one on the spot. */
  const still = () => {
    const end = new AbortController();
    leave.addEventListener("abort", () => end.abort(), { signal: end.signal });
    name(false);
    const resume = () => {
      end.abort();
      move(true);
    };
    onPause(() => {
      remember("on");
      resume();
    }, end.signal);
    watchMotion(end.signal, (choice) => {
      if (choice === "on") resume();
    });
    const middle = new IntersectionObserver((seen) => seen.forEach((e) => e.isIntersecting && mark(sections.indexOf(e.target as HTMLElement))), {
      rootMargin: "-50% 0px",
    });
    sections.forEach((s) => middle.observe(s));
    end.signal.addEventListener("abort", () => middle.disconnect());
    return end.signal;
  };
  const move = (wanted: boolean) => {
    // Falling back shortens the opening. End this run, including any ride to a coordinate
    // on the old page, before handing control to the still page and its Play button.
    const active = new AbortController();
    leave.addEventListener("abort", () => active.abort(), { signal: active.signal });
    const fallback = () => {
      active.abort();
      return still();
    };
    try {
      play(active.signal, { root, sections, onPause, mark, name, still: fallback, wanted });
    } catch (error) {
      root.classList.remove("tall", "late", "drawn", "paused");
      root.classList.add("still");
      fallback();
      throw error;
    }
  };

  root.classList.add("ready");
  if (root.classList.contains("tall") || root.classList.contains("late")) move(false);
  else still();
}

interface Page {
  root: HTMLElement;
  sections: readonly HTMLElement[];
  onPause: (then: () => void, signal: AbortSignal) => void;
  mark: (floor: number) => void;
  name: (playing: boolean) => void;
  still: () => AbortSignal;
  /** The visitor pressed Play on the page without motion. */
  wanted: boolean;
}
function play(leave: AbortSignal, { root, sections, onPause, mark, name, still, wanted }: Page) {
  const stones = find("roof").querySelector<HTMLImageElement>("img")!;
  const parts: Parts = {
    tower: document.querySelector<HTMLElement>(".tower")!,
    opening: find("opening"),
    stage: find("stage"),
    sun: find("sun"),
    words: find("words"),
    roof: find("roof"),
    stones,
    see: find("see"),
    go: find("go"),
    floors: find("floors"),
    sections,
  };
  const canvas = find<HTMLCanvasElement>("draw");
  const o = canvas.getContext("2d")!;
  const [carved, far, whole, lift] = [find("carved"), find("far"), find("whole"), find<HTMLAnchorElement>("lift")];

  /** There is none until everything that has to be measured is on the page. */
  let places!: Places;
  let begun = false;
  let dots = 1;
  /** becomes smaller on computers that can't keep up */
  let sharpness = 2;
  let paused = root.classList.contains("paused");
  /** seconds since the opening began */
  let t = 0;
  let life = 0;
  /** when the visitor last did something */
  let touched = 0;
  let y = -1;
  let past = false;
  let board = -1;
  let destination: HTMLElement | undefined;
  let changed = true;
  let over = false;

  // ------------------------------------------------ pictures

  const pictures: Pictures & { near: View[] } = { planets: canvas, near: [] };
  const firstTwo = sections.slice(0, 2).map((s) => s.querySelector("img")!);
  /** The page's own pictures once more, for the camera. */
  const copies = new Map<string, ImageBitmap | undefined>();
  const copy = (src: string) => {
    if (src && !copies.has(src)) {
      copies.set(src, undefined);
      load(src).then(
        (picture) => {
          copies.set(src, picture);
          redraw();
        },
        () => copies.delete(src),
      );
    }
    return copies.get(src);
  };
  /** Which large pictures are there, and which part of the world each one shows. */
  const gather = () => {
    const { roof, floor: cut, cut: band } = places.shown;
    pictures.near.length = 0;
    /** x, y, w and h are the part of it that is used, from 0 to 1. `world` is the place of the whole picture. */
    const add = (src: string, world: Box, [x, y, w, h] = [0, 0, 1, 1], aside?: View["aside"]) => {
      const picture = copy(src);
      if (!picture) return;
      const { width: a, height: b } = picture;
      pictures.near.push({
        picture,
        from: { x: x * a, y: y * b, w: w * a, h: h * b },
        world: { x: world.x + x * world.w, y: world.y + y * world.h, w: w * world.w, h: h * world.h },
        aside,
      });
    };
    if (places.stage.wide) add(stones.currentSrc, roof);
    else if (stones.currentSrc) {
      // a phone begins closer to the lift, with a stone on each side of it: they glide to their places on the roof
      const glide = (p: number) => 105.5 * part(p, WAY.pull[0], 0.2, "glide");
      add(PICTURES.roof.src, { x: 0, y: 714, w: WIDTH, h: FLOOR - 714 });
      add(stones.currentSrc, roof, [0, 0.504, 1, 0.496]);
      add(stones.currentSrc, roof, [0, 0, 0.1735, 0.504], (p) => -glide(p));
      add(stones.currentSrc, roof, [0.8265, 0, 0.1735, 0.504], glide);
    }
    const high = cut.h / (1 - band);
    const shadow = band && band + 0.025; // the stone over a phone's room throws one, and here there is no stone
    add(firstTwo[0].currentSrc, { ...cut, y: cut.y - band * high, h: high }, [0, shadow, 1, 1 - shadow]);
    if (places.look === "tower") add(firstTwo[1].currentSrc, { ...cut, y: cut.y + FLOOR });
  };
  /** The roof is already on the page. The overview and the two landing pictures are for the ride. */
  let fetched = false;
  let drawings: readonly Room[] = [];
  const fetchFloors = () => {
    if (fetched || !begun || over || leave.aborted) return;
    fetched = true;
    load(PICTURES.tower.src).then((picture) => {
      if (leave.aborted || over) return;
      pictures.tower = {
        picture,
        from: { x: 0, y: 0, w: picture.width, h: picture.height },
        world: { x: 0, w: WIDTH, ...SMALL },
      };
      redraw();
    }, surrender);
    import("./rooms/floors").then((module) => {
      if (leave.aborted || over) return;
      drawings = module.drawings;
      sharpen();
      wake();
    }, surrender);
    for (const picture of firstTwo) {
      picture.addEventListener("load", redraw, listen);
      picture.loading = "eager";
    }
  };
  /** The first room as the camera sees it: nothing has moved yet. */
  const furnish = () => {
    if (!drawings.length) return;
    const { x, w, h } = boxOf(1);
    const box = { x, y: FLOOR, w, h };
    pictures.room = sprite(box, Math.min(2, places.stage.floor.z * dots), (c) => {
      c.beginPath();
      c.rect(box.x, box.y, box.w, box.h);
      c.clip();
      c.translate(box.x, box.y);
      const [since, now] = paused ? AT_REST : BEFORE;
      drawings[0].move(c, since, now, FACTS);
    });
    pictures.dark = !paused;
  };

  // ------------------------------------------------ rooms

  const rooms = sections.map((section, i) => {
    const moving = section.querySelector<HTMLCanvasElement>('[data-t="moving"]')!;
    const picture = section.querySelector("img")!;
    picture.addEventListener("load", () => wake(), { signal: leave });
    return { section, i, box: boxOf(i + 1), picture, canvas: moving, o: moving.getContext("2d")!, since: -1, waits: 0, fresh: true };
  });
  /** Lights a room when enough of it can be seen, and draws it. Says whether something in it is still on its way. */
  const visit = (dt: number) => {
    if (!drawings.length) return false;
    let busy = false;
    const inTower = places.look === "tower";
    for (const r of rooms) {
      const [above, height] = inTower ? [r.box.y * places.unit, r.box.h * places.unit] : [PHONE.band * places.unit, PHONE.room * places.unit];
      const top = places.floors[r.i].top + above - Math.max(y, places.free);
      const seen = (Math.min(top + height, places.height) - Math.max(top, 0)) / height;
      const appears = !past && !r.i && !inTower && p() > places.stage.lands - 0.02;
      if (!appears && (!past || seen <= 0)) continue;
      // after a jump the picture may be on its way, and without it everything would hang in the sky
      if (!r.picture.complete) continue;
      if (r.since < 0 && ((past && seen > ENOUGH) || paused)) {
        r.since = 0;
        r.section.classList.add("here");
      } else if (r.since >= 0 && !paused) r.since += dt;
      r.waits += dt;
      const runs = !paused && r.since >= 0;
      const room = drawings[r.i];
      const settles = runs && r.since < room.settles;
      busy ||= settles;
      if (!r.fresh && !settles && !(runs && r.waits > PACE.resting)) continue;
      const z = r.canvas.width / r.box.w;
      r.o.setTransform(1, 0, 0, 1, 0, 0);
      r.o.clearRect(0, 0, r.canvas.width, r.canvas.height);
      r.o.setTransform(z, 0, 0, z, 0, 0);
      const clock = Math.max(0, r.since);
      const [since, now] = paused ? AT_REST : [clock, clock];
      room.move(r.o, since, now, FACTS);
      r.fresh = false;
      r.waits = 0;
    }
    return busy;
  };
  /** Back on the roof, everything is as it was before the first ride. */
  const leaveRooms = () => {
    for (const r of rooms) {
      r.since = -1;
      r.fresh = true;
      r.section.classList.remove("here");
    }
  };

  /** The stars twinkle here and not in the stylesheet: an animation there keeps the browser at work for every single picture
   * that the screen can show, and that cost more than all the drawing. */
  const stars = [...parts.tower.querySelectorAll<HTMLElement>(".twinkle")].map((e) => ({ e, wait: Number(e.dataset.wait) }));
  const twinkle = () => {
    for (const { e, wait } of stars) {
      const k = 0.5 - 0.5 * Math.cos(((life + wait) / 4.4) * Math.PI);
      e.style.opacity = (0.15 + 0.85 * k).toFixed(3);
      e.style.transform = `scale(${(0.7 + 0.3 * k).toFixed(3)})`;
    }
  };

  // ------------------------------------------------ the page follows the camera

  /** Turns the sign on the lift. */
  const sign = (cabin: HTMLElement, text: string, next?: string) => {
    const label = cabin.querySelector<HTMLElement>('[data-t="sign"]')!;
    if (label.dataset.to === text) return;
    const first = !label.dataset.to;
    label.dataset.to = text;
    const write = () => {
      label.textContent = text;
      label.classList.toggle("long", text.length > 10);
      const hint = cabin.querySelector('[data-t="next"]');
      if (hint && next !== undefined) hint.textContent = next;
    };
    if (first || paused) return write();
    label.getAnimations().forEach((a) => a.cancel());
    const flat = { transform: "scaleY(0)" };
    label.animate([{ transform: "none" }, flat], { duration: 110, easing: "ease-in" }).onfinish = () => {
      write();
      label.animate([flat, { transform: "none" }], { duration: 160, easing: "ease-out" });
    };
  };
  /** The planets pass in front of the lift. It is an element of the page above the drawing, so it gets holes for them. */
  const pierce = (p: number, x: number, y: number, k: number) => {
    const { stage: s, button: b } = places;
    const [left, top, edge] = [x - (b.w * k) / 2, y - (b.h * k) / 2, 40];
    const holes =
      p > 0 && p < WAY.pull[1]
        ? planetsAt(s, t, p)
            .filter((q) => Math.abs(q.x - x) < (b.w * k) / 2 + q.r + 9 && Math.abs(q.y - y) < (b.h * k) / 2 + q.r + 9)
            .map((q) => `radial-gradient(circle ${(q.r / k).toFixed(2)}px at ${((q.x - left) / k + edge).toFixed(2)}px ${((q.y - top) / k + edge).toFixed(2)}px, #0000 calc(100% - 0.8px), #000)`)
        : [];
    parts.go.style.maskImage = holes.join(",");
  };
  const follow = (p: number, waiting: boolean) => {
    const { stage: s, roof, look } = places;
    const c = cameraAt(s, p);
    const k = c.z / s.roof.z;
    for (const [e, clear] of [
      [parts.words, wordsAt(p)],
      [carved, carvedAt(p)],
    ] as const) {
      // Keep the introduction and its links readable for the whole wait.
      e.style.opacity = waiting ? "1" : String(clear);
      e.style.pointerEvents = !waiting && clear < 0.5 ? "none" : "";
    }
    // what is written on the roof goes where the roof goes
    const at = (x: number, y: number) => `translate(${x}px, ${y}px) scale(${k})`;
    carved.style.transform = p ? at((s.roof.x - c.x) * c.z + roof.x * (k - 1), (s.roof.y - c.y) * c.z + roof.y * (k - 1)) : "";
    const height = liftAt(s, p) + places.go * (1 - part(p, 0, WAY.pull[1]));
    const [x0, y0] = [(SHAFT.x - s.roof.x) * s.roof.z, (LIFT.roof + places.go - s.roof.y) * s.roof.z];
    const [x, y1] = [(SHAFT.x - c.x) * c.z, (height - c.y) * c.z];
    parts.go.style.transform = p ? at(x - x0, y1 - y0) : "";
    pierce(p, x, y1, k);
    const seen = clamp((k - 0.2) / 0.15) * (look === "tower" ? 1 : 1 - part(p, s.lands - 0.1, 0.08));
    parts.go.style.opacity = String(seen);
    parts.go.style.pointerEvents = seen < 0.5 ? "none" : "";
    sign(parts.go, p > 0.93 && look === "tower" ? WORD[0].name : "Go down");
    far.style.transform = `translateY(${-5 * p}vh) scale(${k ** 0.12})`;
    far.style.opacity = String(1 - part(p, 0.78, 0.14));
    const names = namesAt(p);
    whole.style.opacity = String(names);
    whole.style.visibility = names > 0 ? "visible" : "";
    const mixed = past ? 0 : part(p, s.lands, COMES);
    canvas.style.opacity = past ? "" : String(1 - part(p, s.lands + COMES, GOES));
    parts.floors.style.opacity = mixed ? String(mixed) : "";
    parts.floors.style.pointerEvents = mixed > 0.5 ? "auto" : "";
  };
  /** On which floor the lift stands. */
  const arrive = () => {
    const { floors, unit, look } = places;
    const way = Math.max(y, places.free);
    const tower = look === "tower";
    const landing = (i: number) => (look === "beside" ? floors[i].height - 62 : 388 * unit);
    // next to a picture the lift is on its way as soon as its landing can be seen, and it's there before the floor is at rest
    const [line, rest] = [places.height * 0.8, places.height * 0.7 - places.rest];
    const reached = (i: number) => (tower ? places.rest + LIFT.rest * unit >= floors[i].top - way : line >= floors[i].top - way + Math.min(landing(i), rest));
    let i = 0;
    while (i < 7 && reached(i + 1)) i++;
    mark(p() < 0.9 ? -1 : i);
    if (!tower) lift.style.setProperty("--y", `${floors[i].top - floors[0].top + landing(i)}px`);
    if (i === board) return;
    board = i;
    if (i > 0 && i < 7) rooms[i + 1].picture.loading = "eager";
    // further down there is nothing but the visitor's own letter
    const last = i === 7;
    lift.href = last ? sections[i].querySelector<HTMLAnchorElement>('a[href^="mailto:"]')!.href : `#${sections[i + 1].id}`;
    lift.classList.toggle("outside", last);
    if (last) sign(lift, "Email me", "");
    else sign(lift, WORD[i].name, `: go down to ${WORD[i + 1].name}`);
  };

  // ------------------------------------------------ one step after the other

  const p = () => clamp(y / places.end);
  const resize = (c: HTMLCanvasElement, w: number, h: number, scale: number) => {
    const [a, b] = [Math.round(w * scale), Math.round(h * scale)];
    if (c.width !== a || c.height !== b) Object.assign(c, { width: a, height: b });
  };
  const sharpen = () => {
    const { w, h } = places.stage;
    dots = Math.max(1, Math.min(devicePixelRatio, sharpness, Math.sqrt(4.2e6 / (w * h))));
    resize(canvas, w, h, dots);
    changed = true;
    if (!drawings.length) return;
    for (const r of rooms) {
      const zoom = places.unit * (places.look === "tower" ? 1 : cutOf(r.i + 1).z);
      resize(r.canvas, r.box.w * zoom, r.box.h * zoom, Math.max(1, Math.min(devicePixelRatio, sharpness)));
      r.fresh = true;
    }
    furnish();
  };
  /** Shows the same part of the same floor as before, after everything has moved: on a turned phone, or when the long way of
   * the opening comes or goes above the visitor's head. */
  const keepPlace = (old: Places, y: number) => {
    if (y < old.free) {
      const way = old.end > 1 ? clamp(y / old.end) : 0;
      return scrollTo(0, places.end > 1 ? way * places.end : way > 0.3 ? places.free : 0);
    }
    const line = y + old.rest;
    const i = old.floors.findLastIndex((f) => f.top <= line + 1);
    const [f, to] = [old.floors[i], places.floors[i]];
    scrollTo(0, to.top + ((line - f.top) / f.height) * to.height - places.rest);
  };
  const shape = () => {
    const old = begun ? places : undefined;
    parts.go.style.transform = "";
    places = measure(parts);
    begun = changed = true;
    wake();
    if (old && JSON.stringify(old) === JSON.stringify(places)) return;
    if (old && (old.stage.w !== places.stage.w || old.stage.h !== places.stage.h)) keepPlace(old, y);
    gather();
    sharpen();
  };

  const judge = judging({
    began: () => start,
    dots: () => dots,
    sharpen: (to) => {
      sharpness = to;
      sharpen();
    },
    surrender: () => surrender(),
  });
  /** This computer can't do it, or something broke: still pictures, at the same place of the page. */
  const surrender = () => {
    if (over || leave.aborted) return;
    over = true;
    const target = destination;
    parts.roof.removeAttribute("aria-busy");
    root.classList.remove("late", "drawn", "past", "away", "near", "paused");
    root.classList.add("still");
    for (const e of [parts.words, carved, parts.go, far, whole, parts.floors, canvas]) e.removeAttribute("style");
    // Hand both Play buttons to the still page immediately. Only the height change can wait.
    const resting = still();
    const shorten = () => {
      const old = root.classList.contains("tall") ? measure(parts) : undefined;
      const seen = scrollY;
      root.classList.remove("tall");
      shortOpening(true);
      if (target) {
        target.scrollIntoView();
        target.focus({ preventScroll: true });
      } else if (old) {
        places = measure(parts);
        keepPlace(old, seen);
      }
    };
    if (scrollY && root.classList.contains("tall")) afterRestore(resting, shorten);
    else shorten();
  };

  let start = 0;
  let last = 0;
  let request = 0;
  let timer = 0;
  let waits = 0;
  /** whether the last moment had a drawing because something moved */
  let drew = false;
  /** One moment. Says when the next one is due: "now" if something is on its way, "soon" for the small life, or not at all. */
  const step = (dt: number): "now" | "soon" | undefined => {
    if (drew) judge(dt);
    if (over) return;
    const now = Math.max(0, scrollY);
    const moved = now !== y;
    const turned = moved || changed;
    y = now;
    const progress = p();
    const playing = t < DONE;
    past = y >= places.end * (places.stage.lands + (places.look === "tower" ? 0 : COMES + GOES)) - 0.5;
    if (progress > 0) fetchFloors();
    // Start the departure on the real roof. Wait only at the point where the camera would
    // reveal the rest of the tower. Scrolling straight to a room never has to wait.
    const waiting = !pictures.tower && progress > 0 && !past;
    const way = waiting ? Math.min(progress, WAY.pull[0]) : progress;
    if (!paused) life += dt;
    if (playing) t = paused ? DONE : Math.min(DONE, t + dt * (way > 0.02 ? 3 : 1));
    if (turned) {
      if (waiting) parts.roof.setAttribute("aria-busy", "true");
      else parts.roof.removeAttribute("aria-busy");
      root.classList.toggle("past", past);
      root.classList.toggle("away", way > 0 && !past);
      root.classList.toggle("near", way > WAY.dive);
      follow(way, waiting);
      arrive();
      if (way < WAY.dive) leaveRooms();
    }
    waits += dt;
    const due = !paused && waits > PACE.resting;
    const draws = !past && (turned || playing || due);
    if (draws) {
      o.setTransform(1, 0, 0, 1, 0, 0);
      o.clearRect(0, 0, canvas.width, canvas.height);
      o.setTransform(dots, 0, 0, dots, 0, 0);
      drawOpening(o, places.stage, pictures, { t, p: way, life, dots });
    }
    if (due) twinkle();
    if (draws || due) waits = 0;
    changed = false;
    const busy = visit(dt);
    drew = draws && (moved || playing);
    return turned || playing || busy ? "now" : paused ? undefined : "soon";
  };
  const frame = (now: number) => {
    request = 0;
    if (leave.aborted || over) return;
    const dt = (now - last) / 1000;
    if (dt < PACE.moving) return void (request = requestAnimationFrame(frame));
    last = now;
    try {
      const next = step(Math.min(dt, 0.1));
      if (next === "now") ask();
      else if (next && performance.now() - touched < ALONE * 1000) timer = window.setTimeout(ask, 40);
    } catch (error) {
      surrender();
      reportError(error);
    }
  };
  const ask = () => {
    clearTimeout(timer);
    timer = 0;
    request ||= requestAnimationFrame(frame);
  };
  const wake = () => {
    if (request || over || !begun) return;
    if (!timer) last = performance.now() - 16;
    ask();
  };
  leave.addEventListener("abort", () => clearTimeout(timer));

  // ------------------------------------------------ what the visitor does

  const travel = async (i: number, jump: boolean) => {
    if (i >= 0) fetchFloors();
    destination = sections[i];
    const to = i < 0 ? 0 : places.floors[i].top - places.rest;
    history.pushState(null, "", i < 0 ? location.pathname : `#${sections[i].id}`);
    let arrived = true;
    if (jump || paused) scrollTo(0, to);
    else {
      // through the opening at an even speed, because its camera starts and stops by itself
      const left = 1 - scrollY / places.end;
      if (left > 0.001 && i >= 0) arrived = await ride(places.end, left * (i ? 2.4 : 3.3), "linear", leave);
      const way = Math.abs(to - scrollY) / places.floors[0].height;
      if (arrived && way > 0.001) arrived = await ride(to, Math.min(2.2, 0.65 + 0.38 * way), "glide", leave);
    }
    destination = undefined;
    if (arrived && i >= 0) sections[i].focus({ preventScroll: true });
  };
  const listen = { signal: leave };
  parts.tower.addEventListener(
    "click",
    (e) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!begun || over || !link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = link.hash.slice(1);
      const i = sections.findIndex((s) => s.id === id);
      if (i < 0 && id !== "top") return;
      e.preventDefault();
      void travel(i, e.detail === 0); // from the keyboard: at once
    },
    listen,
  );
  // whoever comes back to the first words with the keyboard has to see them
  parts.stage.addEventListener(
    "focusin",
    (e) => {
      const e2 = e.target as Element;
      if (over || whole.contains(e2) || !e2.matches(":focus-visible")) return;
      if (scrollY > places.end * 0.03) scrollTo(0, 0);
    },
    listen,
  );
  const settle = (stop: boolean) => {
    paused = stop;
    root.classList.toggle("paused", stop);
    name(!stop && !root.classList.contains("still"));
    if (!begun) return;
    for (const r of rooms) r.fresh = true;
    furnish();
    changed = true;
    wake();
  };
  onPause(() => {
    if (over) return;
    const stop = !paused && !root.classList.contains("still");
    wanted ||= !stop;
    remember(stop ? "off" : "on");
    settle(stop);
  }, leave);
  watchMotion(leave, (choice) => {
    if (over) return;
    if (choice === "still") return surrender();
    wanted ||= choice === "on";
    settle(choice === "off");
  });
  addEventListener("scroll", wake, { ...listen, passive: true });
  addEventListener("pageshow", wake, listen);
  for (const sign of ["scroll", "pointermove", "pointerdown", "keydown", "focus"])
    addEventListener(
      sign,
      () => {
        touched = performance.now();
        if (!timer) wake();
      },
      { ...listen, passive: true },
    );
  // At once: a moment later the browser has moved a page that became shorter, and nobody knows any more which floor it was.
  const reshape = () => {
    const { clientWidth: w, clientHeight: h } = parts.stage;
    if (begun && !over && (w !== Math.round(places.stage.w) || h !== Math.round(places.stage.h))) shape();
  };
  addEventListener("resize", reshape, listen);

  // ------------------------------------------------ and now everything begins

  name(!paused && !root.classList.contains("still"));
  setFamily(`${getComputedStyle(root).getPropertyValue("--font-archivo")}, sans-serif`);
  const sizes = new ResizeObserver(() => over || shape());
  const redraw = () => {
    if (leave.aborted || over) return;
    gather();
    changed = true;
    wake();
  };
  const begin = ([planets, prize]: [ImageBitmap, ImageBitmap]) => {
    if (leave.aborted || over) return;
    // Either the visitor pressed Play on the page without motion, or this took so long that the page went on without it. The
    // opening gets its way back where nobody notices: at the top, or above the head of somebody who is on a floor.
    const old = root.classList.contains("tall") ? undefined : measure(parts);
    const seen = scrollY;
    if (old && !wanted && seen > 0 && seen < old.free) return surrender();
    pictures.planets = planets;
    pictures.prize = { sheet: prize, cell: { w: prize.width / 5, h: prize.height } };
    root.classList.remove("still", "late");
    root.classList.add("tall", "drawn");
    shortOpening(false);
    start = touched = performance.now();
    shape();
    if (old) keepPlace(old, seen);
    if (scrollY > places.end * 0.04 || (old && !wanted)) t = DONE;
    sizes.observe(parts.stage);
    sizes.observe(parts.floors);
    leave.addEventListener("abort", () => sizes.disconnect());
    stones.addEventListener("load", redraw, listen);
    document.fonts.ready.then(() => !leave.aborted && !over && settle(paused));
  };
  Promise.all([load(PICTURES.planets.src), load(PICTURES.prize.src)]).then((pictures) => {
    if (leave.aborted || over) return;
    if (!wanted && !root.classList.contains("tall")) afterRestore(leave, () => begin(pictures));
    else begin(pictures);
  }, surrender);
}
