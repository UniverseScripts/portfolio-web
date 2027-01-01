// The frame around the sketch: a short title card, the page itself, and the strip below. Seconds in, one picture out.
import { clamp, part } from "./kit.js";
export const W = 1600, H = 844, DOTS = devicePixelRatio || 1, CARD = 1.3;
export const canvas = document.querySelector("canvas"), ctx = canvas.getContext("2d", { alpha: false });
canvas.width = Math.round(W * DOTS); canvas.height = Math.round(H * DOTS);
const $ = (s) => document.querySelector(s);
/** Words of the page: { html, x, y, w, in, out, css }. They come and go by time; `rise` is how far they travel. */
export function film(o) {
  const scene = o.dur, total = CARD + scene, root = document.documentElement;
  for (const [k, v] of Object.entries(o.look)) root.style.setProperty("--" + k, v);
  $("#words").innerHTML = o.words.map((w, i) => `<div class="w ${w.cls ?? ""}" id="w${i}" style="left:${w.x}px;top:${w.y}px;width:${w.w}px;${w.css ?? ""}">${w.html}</div>`).join("");
  $("#card").innerHTML = `<b class="no">${o.no}</b><div class="ti"><h1>${o.name}</h1><p>${o.idea}</p></div>`;
  $("#strip").innerHTML = `<i></i><span><b>${o.name}</b> kept as the second design</span><span>Archivo</span><span>Sketch, not built</span>`;
  const bars = $("#strip i"); bars.innerHTML = "<u><s></s></u>"; const bar = bars.firstChild.firstChild;
  window.total = total;
  window.at = (sec) => {
    const u = sec - CARD, away = part(u, -0.18, 0.62, "inOut"), card = $("#card");
    card.style.transform = `translateY(${-away * 101}%)`; card.style.visibility = away >= 1 ? "hidden" : "visible";
    const a = part(sec, 0, 0.5, "out"), b = part(sec, 0.08, 0.5, "out"); card.querySelector(".no").style.transform = `translateY(${(1 - a) * 34}%)`; card.querySelector(".ti").style.transform = `translateY(${(1 - b) * 46}px)`; card.querySelector(".ti").style.opacity = b;
    o.words.forEach((w, i) => { const el = $("#w" + i), p = part(u, w.in, w.slow ?? 0.5, "out"), q = part(u, w.out ?? 999, 0.3, "in"); el.style.opacity = p * (1 - q); el.style.transform = `translateY(${(1 - p) * (w.rise ?? 18) - q * 14}px)`; w.each?.(el, u, p * (1 - q)); });
    bar.style.width = `${clamp(sec / total) * 100}%`; o.each?.(u); o.draw(clamp(u, 0, scene), u); return sec;
  };
}
export const fonts = (list) => Promise.all(list.map((f) => document.fonts.load(f, /Neohellenic/.test(f) ? "ΑΣΤΕΡΙΟΣ" : "Aaăữ 0123"))).then(() => document.fonts.ready);
