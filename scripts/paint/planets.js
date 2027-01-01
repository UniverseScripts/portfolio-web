// The eight planets that carry the letters. They are painted as a sheet: bare balls, Greek letters, Latin letters.
import { say } from "../../tower/pen";
import { SHEET, WORD } from "../../tower/word";
import { ball } from "./sky";

/** Ochre and ivory take dark letters, all others light ones. */
const isLight = (i) => i === 3 || i === 7;

export function paintBall(o, i) {
  const { c, d, l } = WORD[i];
  ball(o, SHEET.ball, { c, d, l, seed: 50 + i * 7, bands: 5, tilt: -0.28 + i * 0.07, dark: 0.66, rough: 0.7 });
}
export function paintLatin(o, i) {
  const t = WORD[i].latin;
  o.save();
  o.shadowColor = isLight(i) ? "rgba(255,255,255,.35)" : "rgba(20,4,10,.55)";
  o.shadowBlur = 10;
  o.shadowOffsetY = 4;
  say(o, t, 0, 41, 118, isLight(i) ? "#2a0d1a" : "#fff6e4", { w: 900, st: t === "I" ? "normal" : "expanded", a: "center" });
  o.restore();
}
/** Cut into the planet and laid out with gold: a dark edge above, a bright edge below. */
function paintGreek(o, i) {
  const f = { f: "'GFS Neohellenic'", w: 700, a: "center" };
  const t = WORD[i].greek;
  say(o, t, -1.5, 42, 142, "rgba(20,4,10,.85)", f);
  say(o, t, 1.5, 49.4, 142, isLight(i) ? "rgba(255,255,255,.85)" : "rgba(255,240,205,.7)", f);
  say(o, t, 0, 46, 142, isLight(i) ? "#7a3d08" : "#ffcf5e", f);
}
export function paintSheet(o) {
  const at = (i, row, paint) => {
    o.save();
    o.translate((i + 0.5) * SHEET.cell, (row + 0.5) * SHEET.cell);
    paint(o, i);
    o.restore();
  };
  WORD.forEach((_, i) => {
    at(i, SHEET.rows.ball, paintBall);
    at(i, SHEET.rows.greek, paintGreek);
    at(i, SHEET.rows.latin, paintLatin);
  });
}
