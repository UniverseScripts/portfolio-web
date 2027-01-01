// Where everything stands on the page. The styles decide that (app/(tower)/tower.css); this file only reads it, so that
// the drawn tower and the tower made of pictures and words lie exactly on top of each other.
import type { Box, Camera } from "./kit";
import type { Stage } from "./opening";
import { FLOOR, LIFT, PHONE, roomLeft, SEE, SHAFT, WIDTH } from "./places";

export interface Parts {
  tower: HTMLElement;
  opening: HTMLElement;
  stage: HTMLElement;
  /** star and planets: one unit wide for every hundredth of its width, at the place of the star */
  sun: HTMLElement;
  words: HTMLElement;
  roof: HTMLElement;
  stones: HTMLElement;
  see: HTMLElement;
  go: HTMLElement;
  floors: HTMLElement;
  sections: readonly HTMLElement[];
}
export interface Places {
  stage: Stage;
  /** "tower": room, shaft and hall. "beside": a picture and its words next to it. "stack": words below the picture. */
  look: "tower" | "beside" | "stack";
  /** the scroll position at which the opening is over */
  end: number;
  /** until here the browser holds the first floor in its place, then it moves on */
  free: number;
  /** height of the window, without the bars that a phone's browser shows and hides */
  height: number;
  /** where a floor comes to rest in the window */
  rest: number;
  /** pixels per unit of the tower, or of a phone that is 390 wide */
  unit: number;
  /** top and height of every floor on the page */
  floors: readonly { top: number; height: number }[];
  /** the roof on the stage, and the height of the button's middle in the world */
  roof: Box;
  button: Box;
  go: number;
  /** the part of the world that the picture of the roof shows, and the picture of the first floor */
  shown: { roof: Box; floor: Box; cut: number };
}

export function measure({ tower, opening, stage, sun, words, roof, stones, see, go, floors, sections }: Parts): Places {
  const style = getComputedStyle(tower);
  const corner = stage.getBoundingClientRect();
  const on = (e: HTMLElement): Box => {
    const r = e.getBoundingClientRect();
    return { x: r.x - corner.x, y: r.y - corner.y, w: r.width, h: r.height };
  };
  const wide = style.getPropertyValue("--first").trim() === "row";
  const look = style.getPropertyValue("--look").trim() as Places["look"];
  const rest = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(sections[0]).scrollMarginTop);
  const end = opening.getBoundingClientRect().height - corner.height;
  floors.style.position = "relative"; // where they are if nothing holds them
  const tops = sections.map((e) => e.getBoundingClientRect()).map((b) => ({ top: b.top + scrollY, height: b.height }));
  floors.style.setProperty("--h", `${floors.getBoundingClientRect().height}px`);
  const free = tops[0].top - rest;

  const s = on(sun);
  const r = on(stones);
  const shown = wide ? { x: 0, y: 714, w: WIDTH, h: FLOOR - 714 } : { x: 610, y: 715, w: 380, h: FLOOR - 715 };
  const camera = (x: number, y: number, z: number, [wx, wy]: readonly [number, number]): Camera => ({ x: wx - x / z, y: wy - y / z, z });
  const first = camera(r.x, r.y, r.w / shown.w, [shown.x, shown.y]);
  const v = on(see);
  const far = v.h / SEE.h;

  const picture = sections[0].querySelector("img")!.getBoundingClientRect();
  floors.style.position = "";
  const isTower = look === "tower";
  const unit = picture.width / (isTower ? WIDTH : PHONE.w);
  const near = isTower ? unit : unit * PHONE.z;
  const top = picture.top + scrollY - free;
  const cut: Box = isTower
    ? { x: 0, y: FLOOR, w: WIDTH, h: FLOOR }
    : { x: roomLeft(1) + PHONE.from.x, y: FLOOR + PHONE.from.y, w: PHONE.w / PHONE.z, h: PHONE.room / PHONE.z };
  const band = isTower ? 0 : PHONE.band;
  const button = on(go);

  return {
    look,
    end,
    free,
    rest,
    unit,
    height: innerHeight,
    floors: tops,
    roof: on(roof),
    button,
    go: (button.y + button.h / 2) / first.z + first.y - LIFT.roof,
    shown: { roof: shown, floor: cut, cut: band / (PHONE.band + PHONE.room) },
    stage: {
      wide,
      w: corner.width,
      h: corner.height,
      u: s.w / 100,
      lands: isTower ? 1 : 0.9,
      star: [s.x, s.y],
      words: on(words).y,
      roof: first,
      whole: { x: SHAFT.x - (v.x + v.w / 2) / far, y: SEE.y - v.y / far, z: far },
      floor: camera(picture.x, top + band * unit, near, [cut.x, cut.y]),
    },
  };
}
