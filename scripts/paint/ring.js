// The ring of a planet, seen from its floor: a bronze hoop like those of an armillary sphere, with marks and the names
// of the zodiac. It runs through the building at the height of the dock, so that the planet sits on it.
import { grad, line, say, TAU } from "../../tower/pen";
import { nearRing, onRing } from "../../tower/rings";
import { FLOOR } from "../../tower/places";

const ZODIAC = ["ΚΡΙΟΣ", "ΤΑΥΡΟΣ", "ΔΙΔΥΜΟΙ", "ΚΑΡΚΙΝΟΣ", "ΛΕΩΝ", "ΠΑΡΘΕΝΟΣ", "ΧΗΛΑΙ", "ΣΚΟΡΠΙΟΣ"];
export const BAND = 40;

/** The front of the ring of floor `i`, in the picture of that floor. `fade`: where it dissolves, from and to. */
export function paintRing(o, i, fade) {
  const ring = nearRing(i);
  const { x, rx, ry } = ring;
  const y = ring.y - i * FLOOR;
  const arc = (dy, w, c) => {
    o.strokeStyle = c;
    o.lineWidth = w;
    o.beginPath();
    o.ellipse(x, y + dy, rx, ry, 0, 0, TAU / 2);
    o.stroke();
  };
  o.save();
  const metal = grad(
    o,
    x - rx,
    0,
    x + rx,
    0,
    [0, "#c98a45"],
    [0.24, "#8d5727"],
    [0.36, "#d9a05a"],
    [0.46, "#a06a35"],
    [0.56, "#8d5727"],
    [0.66, "#e3ae68"],
    [0.78, "#8d5727"],
    [1, "#c98a45"],
  );
  arc(BAND * 0.5 + 5, 10, "rgba(10,2,8,.4)");
  arc(0, BAND, metal);
  arc(-BAND * 0.47, BAND * 0.07, "rgba(255,226,170,.75)");
  arc(BAND * 0.47, BAND * 0.07, "rgba(30,10,4,.75)");
  const at = (px) => onRing({ ...ring, y }, Math.acos((px - x) / rx));
  for (let n = -24; n <= 24; n++) {
    const [px, py] = at(x + n * 38);
    line(
      o,
      [
        [px, py - BAND * 0.3],
        [px, py + BAND * (n % 6 ? -0.06 : 0.24)],
      ],
      n % 6 ? 2 : 3.6,
      "rgba(36,14,4,.75)",
    );
  }
  const side = i % 2 ? -1 : 1;
  const [px, py] = at(x + side * 390);
  o.translate(px, py);
  o.rotate(Math.atan2(at(x + side * 390 + 1)[1] - py, 1));
  const s = BAND * 0.44;
  const cut = { f: "'GFS Neohellenic'", w: 700, a: "center", s: s * 0.3 };
  say(o, ZODIAC[i - 1], 0.7, BAND * 0.37, s, "rgba(255,236,190,.5)", cut);
  say(o, ZODIAC[i - 1], 0, BAND * 0.355, s, "rgba(44,16,4,.92)", cut);
  o.restore();
  if (!fade) return;
  const [from, to] = fade;
  o.save();
  o.globalCompositeOperation = "destination-out";
  o.fillStyle = grad(o, from, 0, to, 0, [0, "rgba(0,0,0,0)"], [1, "#000"]);
  o.fillRect(Math.min(from, to), y, Math.abs(from - to) + 1, ry + BAND);
  o.restore();
}
