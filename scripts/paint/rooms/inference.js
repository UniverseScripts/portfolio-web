// Floor 6: the temple at Delphi. What is behind its doors, and the strip in front of it, belongs to the moving part.
import { random, poly } from "../../../tower/kit";
import { rect, box, disc, line, grad, halo, say, pipe, softly, star, BRONZE } from "../../../tower/pen";
import { GROUND } from "../../../tower/places";
import { DOOR, inference, STRIP } from "../../../tower/rooms/inference";
import { marble, column } from "../materials";

function temple(o) {
  rect(o, 66, 318, 504, 384, "#3a4650");
  const r = random(12);
  for (let y = 318, j = 0; y < 700; y += 32, j++)
    for (let x = 66 - (j % 2) * 34; x < 570; x += 68) {
      const a = Math.max(66, x),
        b = Math.min(570, x + 66);
      if (b > a) {
        o.fillStyle = `rgba(${r() < 0.5 ? "255,240,220" : "0,0,0"},${0.02 + r() * 0.07})`;
        o.fillRect(a, y, b - a, 30);
      }
    }
  for (let y = 318; y < 700; y += 32) rect(o, 66, y + 30, 504, 2, "rgba(0,0,0,.38)");
  o.fillStyle = grad(o, 0, 318, 0, 420, [0, "rgba(0,0,0,.6)"], [1, "rgba(0,0,0,0)"]);
  o.fillRect(66, 318, 504, 110);
  box(o, DOOR.x - 16, DOOR.y - 16, DOOR.w + 32, DOOR.h + 18, 2, "#1b232a");
  marble(o, DOOR.x - 14, DOOR.y - 14, 14, DOOR.h + 14, 3, { c: "#cdbb9c", d: "#8d7a62", across: true });
  marble(o, DOOR.x + DOOR.w, DOOR.y - 14, 14, DOOR.h + 14, 4, { c: "#cdbb9c", d: "#8d7a62", across: true });
  marble(o, DOOR.x - 24, DOOR.y - 32, DOOR.w + 48, 20, 5);
  for (const [i, x, w] of [
    [0, 20, 596],
    [1, 36, 564],
    [2, 52, 532],
  ].reverse()) {
    const y = 754 - i * 26;
    marble(o, x, y, w, 26, 20 + i, { c: "#cdbd9f", d: "#8f7c62" });
    rect(o, x, y, w, 1.8, "#fffaf0");
  }
  for (const x of [104, 180, 456, 532]) column(o, x, 318, 702, 54, -1);
  marble(o, 44, 246, 548, 74, 31, { c: "#dccbab", d: "#a5906f" });
  rect(o, 44, 246, 548, 2, "#fffaf0");
  rect(o, 44, 280, 548, 2, "rgba(60,30,20,.45)");
  rect(o, 44, 318, 548, 3, "rgba(0,0,0,.55)");
  for (let i = 0; i < 14; i++) {
    const x = 52 + i * 40;
    box(o, x, 285, 15, 29, 1, "#b9a27c");
    for (const d of [3, 7, 11]) rect(o, x + d, 287, 1.4, 25, "rgba(70,40,26,.55)");
  }
  say(o, "ΓΝΩΘΙ ΣΑΥΤΟΝ", 319, 273.5, 22, "rgba(255,255,250,.8)", { f: "'GFS Neohellenic'", a: "center", s: 9 });
  say(o, "ΓΝΩΘΙ ΣΑΥΤΟΝ", 318, 272.5, 22, "#6e4a33", { f: "'GFS Neohellenic'", a: "center", s: 9 });
  softly(
    o,
    (c) =>
      c.fill(
        poly([
          [30, 246],
          [318, 122],
          [606, 246],
        ]),
      ),
    0.45,
    18,
  );
  o.save();
  const ped = poly([
    [30, 246],
    [318, 122],
    [606, 246],
  ]);
  o.clip(ped);
  marble(o, 30, 120, 576, 128, 33, { c: "#e3d3b6", d: "#b29d7c" });
  o.fillStyle = "#1f5b70";
  o.fill(
    poly([
      [104, 234],
      [318, 142],
      [532, 234],
    ]),
  );
  o.fillStyle = "rgba(0,0,0,.35)";
  o.fill(
    poly([
      [104, 234],
      [318, 142],
      [532, 234],
      [512, 234],
      [318, 152],
      [124, 234],
    ]),
  );
  o.restore();
  line(
    o,
    [
      [30, 246],
      [318, 122],
      [606, 246],
    ],
    2,
    "#fffaf0",
  );
  line(
    o,
    [
      [104, 234],
      [318, 142],
      [532, 234],
    ],
    1.4,
    "rgba(60,30,20,.6)",
  );
  star(o, 318, 199, 29, { light: "#ffe9b0", mid: "#eab63a", dark: "#8a5f0c" });
  for (const [x, y] of [
    [30, 244],
    [606, 244],
    [318, 122],
  ]) {
    disc(o, x, y - 9, 9, "#8d5727");
    disc(o, x - 1, y - 10, 7, "#eab63a");
    disc(o, x - 3, y - 12, 2.6, "#fff2bd");
  }
}

export const room = {
  lamp: 0,
  still(o) {
    halo(o, 318, 60, 520, "150,230,250", 0.34);
    temple(o);
    for (const x of [13, 619]) pipe(o, x, STRIP.y - 8, x, GROUND, 10, BRONZE);
  },
  move: inference.move,
};
