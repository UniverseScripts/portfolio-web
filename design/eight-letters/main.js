// SKETCH for the plan, throwaway: round two, eight letters. One star, the request, walks through the whole name.
import { mix, part, ease, clamp, track } from "./kit.js";
import { W, H, DOTS, ctx as o, film, fonts } from "./film.js";
import { INK, PAPER, COBALT, BUTTER, PINK, TOMATO, GREEN, SKY, MINT, rect, disc, pill, line, card, say, trail, sticker, pointer, paintGrain, drawGrain, TAU } from "./paper.js";
import { LETTER, LAMPS, ring, sPath, flow, S2, S8 } from "./letters.js";

const TILES = [["A", COBALT, BUTTER, "Architecture"], ["S", PINK, TOMATO, "Services"], ["T", INK, PAPER, "Traffic"], ["E", BUTTER, INK, "Evidence"], ["R", GREEN, PINK, "Retrieval"], ["I", SKY, COBALT, "Inference"], ["O", TOMATO, PAPER, "Operations"], ["S", "#e3eaee", GREEN, "Say hello"]];
const TOP = 58, SHUT = 76, WIDE = W - 7 * SHUT, S0 = 4.0, STEP = 2.45, SWING = 0.62, start = (i) => S0 + i * STEP, END = start(7) + 4.4;
const openness = (i, u) => part(u, start(i), SWING, "inOut") * (i < 7 ? 1 - part(u, start(i + 1), SWING, "inOut") : 1), low = (u) => mix(mix(668, H, part(u, S0, SWING, "inOut")), 700, part(u, start(7), SWING, "inOut"));
const pass = (i) => 0.34 + i * 0.1; // when the star draws column i
function columns(u) { const k = TILES.map((_, i) => openness(i, u)), sum = k.reduce((a, b) => a + b, 0), wave = (i) => { const d = (u - 2.15 - i * 0.1) / 0.5; return d > 0 && d < 1 ? Math.sin(d * Math.PI) ** 2 * 0.5 : 0; }, raw = k.map((v, i) => mix(mix((W / 8) * (1 + wave(i)), SHUT, sum), WIDE, v)), all = raw.reduce((a, b) => a + b, 0); let x = 0; return { k, sum, c: raw.map((v) => { const w = (v / all) * W, r = { x, w }; x += w; return r; }) }; }

function draw(u) {
  o.setTransform(DOTS, 0, 0, DOTS, 0, 0); rect(0, 0, W, H, PAPER); const { k, sum, c } = columns(u), bottom = low(u);
  TILES.forEach(([l, ground, col, name], i) => {
    const { x, w } = c[i], a = part(u, pass(i), 0.46, "brake"), h = (bottom - TOP) * a; if (h < 1) return; o.save(); o.beginPath(); o.rect(x - 0.3, TOP, w + 0.6, h); o.clip(); rect(x - 0.3, TOP, w + 0.6, h, ground);
    const g = o.createLinearGradient(x, 0, x + 26, 0); g.addColorStop(0, "rgba(8,10,20,.2)"); g.addColorStop(0.3, "rgba(8,10,20,.08)"); g.addColorStop(1, "rgba(8,10,20,0)"); if (i) { o.fillStyle = g; o.fillRect(x, TOP, 26, h); }
    const hh = bottom - TOP, lab = 1 - sum, pad = Math.max(8, w * 0.1), B = { L: pad, R: w - pad, y0: 46, y1: hh - 46 - 36 * lab, s: clamp((w - 2 * pad) * 0.3, 13, 60) }, pop = part(u, pass(i) + 0.2, 0.5, "out"), up = (1 - pop) * 60 - (i < 7 ? Math.sin(clamp((u - start(7) - 2.3 - (7 - i) * 0.055) / 0.38) * Math.PI) * 15 : 0), latin = ease.inOut(part(u, 1.5 + i * 0.05, 0.42));
    o.translate(x, TOP + up); o.globalAlpha = clamp(pop * 2); LETTER[l](w, hh, k[i], u - start(i), u, col, B, { latin, last: i === 7 }); o.globalAlpha = clamp(lab * 2 - 1) * part(u, 1.75 + i * 0.04, 0.35); if (o.globalAlpha > 0.01) say(name, w / 2, hh - 26, 20, col === PAPER || ground === INK ? PAPER : col, { w: 700, a: "center", st: "normal" }); o.restore();
  });
  if (k[7] > 0.5) { o.save(); o.globalAlpha = (k[7] - 0.5) * 2; say("hello", c[7].x + 330, TOP + 228, 74, GREEN, { a: "center", w: 850 }); o.restore(); }
  const arrive = u - start(7); if (arrive > 0.6) { const a = part(arrive, 0.7, 0.35), e = arrive - 2.22, z = e > 0 && e < 0.7 ? 1 + 0.06 * Math.sin(e * 15) * Math.exp(-e * 6) : 1, bx = c[7].x + 680, by = TOP + 420 + (1 - a) * 20; o.save(); o.globalAlpha = a; o.translate(bx + 125, by + 33); o.scale(z, z); o.translate(-125, -33); card(pill(0, 0, 250, 66, 10), COBALT, 1); if (arrive < 2.2) { o.setLineDash([6, 5]); o.strokeStyle = "rgba(255,255,255,.6)"; o.lineWidth = 2.5; o.beginPath(); o.arc(42, 33, 19, 0, 7); o.stroke(); o.setLineDash([]); } say("Email me", 78, 43, 28, PAPER, { w: 800, st: "semi-expanded" }); o.restore(); }
  drawGrain(); const s = star(u, c, bottom); if (s) { const now = [s.x, s.y]; for (let i = 7; i > 0; i--) { const q = star(u - i * 0.018, columns(u - i * 0.018).c, low(u - i * 0.018)); if (!q) continue; const d = Math.hypot(q.x - now[0], q.y - now[1]); if (d > 26) { o.globalAlpha = 0.1 + 0.06 * (7 - i); disc(q.x, q.y, s.r * (0.32 - i * 0.028), "#fff"); o.globalAlpha = 1; } } sticker(s.x, s.y, s.r, s.turn); }
  if (u > 2.5 && u < S0 + 0.3) { const q = part(u, 2.6, 0.9, "inOut"), press = Math.sin(clamp((u - 3.72) / 0.26) * Math.PI), gone = part(u, 3.98, 0.3); pointer(mix(760, 118, q), mix(880, 420, q) + gone * 90, 1.3 - press * 0.12, part(u, 2.5, 0.2) * (1 - gone)); if (u > 3.76 && u < 4.2) { const e = (u - 3.76) / 0.44; o.strokeStyle = `rgba(255,255,255,${1 - e})`; o.lineWidth = 7 * (1 - e); o.beginPath(); o.arc(118, 420, 10 + e * 90, 0, 7); o.stroke(); } }
}

// ------------------------------------------------ where the star is
const DECK = 62 + 662 * 0.62, hop = (t, list) => { for (let i = 1; i < list.length; i++) { const [t0, x0, y0] = list[i - 1], [t1, x1, y1, up = 0] = list[i]; if (t <= t1 || i === list.length - 1) { const q = clamp((t - t0) / (t1 - t0)); return [mix(x0, x1, q), mix(y0, y1, up ? q : ease.inOut(q)) - Math.sin(q * Math.PI) * up]; } } }; const S_WAY = trail(sPath(...S2)), S_END = trail(sPath(...S8)), O_WAY = ring(64, 628, 62, 724, 104, Math.min(282, 331) * 0.86), barEnd = (v) => 64 + 96 + (WIDE - 128 - 96) * v;
const WALK = [
  (t) => hop(t, [[0.5, 42, DECK - 34], [1.56, 42, DECK - 34], [1.78, 300, DECK - 34, 120], [1.96, 520, DECK - 34, 70], [2.12, 730, DECK - 34, 70], [2.4, 1010, DECK - 34, 110]]),
  (t) => S_WAY.at(S_WAY.L * track(t, [[0.5, 0], [2.0, 1, "inOut"]])).slice(0, 2),
  (t) => { const d = flow(Math.max(0.42, t)) + 208; return d < 704 ? [WIDE / 2, 816 - d] : [WIDE / 2 + d - 704, 112]; },
  (t) => hop(t, [[0.5, 120, 50], [0.94, barEnd(711 / 800), 62 + 50, 30], [1.22, barEnd(21 / 24), 62 + 183 + 50, 40], [1.52, barEnd(1) - 6, 62 + 366 + 50, 40], [2.4, barEnd(1) - 6, 62 + 366 + 50]]),
  (t) => hop(t, [[0.5, 120, 250], [0.64, 200, 150], [0.77, 250, 150], [0.9, 300, 150], [1.05, 347, 168], [1.1, 347, 190], [1.72, 926, 372, 40], [2.4, 926, 372]]),
  (t) => hop(t, [[0.5, 380 - 212 * 0.46, 548], [0.96, 380, 548], [1.1, 626, 540, 40], [1.9, 626, 540], [2.4, 980, 520, 40]]),
  (t) => O_WAY.at(O_WAY.L * track(t, [[0.5, 0], [2.0, 1, "inOut"]])).slice(0, 2),
  (t) => (t < 1.72 ? S_END.at(S_END.L * (1 - track(t, [[0.55, 0], [1.72, 1, "inOut"]]))).slice(0, 2) : hop(t, [[1.72, ...S_END.at(0)], [1.98, 612, 318, 30], [2.24, 722, 453, 70]])),
];
function star(u, c, bottom) {
  const turn = u * 0.9; if (u < 0.2) return { x: -60, y: 360, r: 34, turn }; if (u < 1.3) { const q = ease.inOut(clamp((u - 0.2) / 1.1)); return { x: mix(-50, W - 90, q), y: 360 - Math.sin(q * Math.PI) * 210, r: 34, turn: u * 5 }; }
  if (u < S0 - 0.2) { const q = ease.inOut(clamp((u - 1.3) / 0.75)); return { x: mix(W - 90, 549, q), y: mix(360, 795, q) - Math.sin(q * Math.PI) * 60, r: mix(34, 21, q), turn: 6.5 + (q < 1 ? q * 5 : 5) }; }
  const i = clamp(Math.floor((u - S0 + 0.2) / STEP), 0, 7), t = u - start(i), here = (j, t) => { const [x, y] = WALK[j](t); return [c[j].x + x, TOP + y]; }, [x, y] = here(i, Math.max(t, 0.5)), q = ease.inOut(clamp((t + 0.2) / 0.7)); if (q >= 1) return { x, y, r: i === 7 ? mix(34, 21, part(t, 1.98, 0.26)) : 34, turn: i === 7 ? mix(turn, 0, part(t, 2.0, 0.24)) : turn }; const [fx, fy] = i ? here(i - 1, STEP - 0.2) : [549, 795]; return { x: mix(fx, x, q), y: mix(fy, y, q) - Math.sin(q * Math.PI) * (i === 7 ? 190 : 90), r: mix(i ? 34 : 21, 34, q), turn };
}

await fonts(["850 88px Archivo", "800 88px Archivo", "780 30px Archivo", "750 20px Archivo", "700 20px Archivo", "650 20px Archivo", "500 20px Archivo", "450 20px Archivo"]); paintGrain(W, H);
const nav = `<div class="nav"><b>Yoshio Nomura</b><span class="keys">${TILES.map((t) => `<i>${t[0]}</i>`).join("")}</span><span><u>GitHub</u><u>CV</u></span></div>`;
const text = (i, x, y, w, c, h, p, s, size = 50) => ({ html: `<h2 style="font-size:${size}px">${h}</h2><p style="margin-top:18px;font-size:22px">${p}</p>${s ? `<p class="s" style="margin-top:12px;font-size:17.5px;opacity:.85">${s}</p>` : ""}`, x: i * SHUT + x, y: TOP + y, w, in: start(i) + 0.42, out: start(i + 1) + 0.34, slow: 0.4, rise: 22, css: `color:${c}`, each: (el, u) => { const q = columns(u).c[i]; el.style.clipPath = `inset(-30px ${Math.max(-30, i * SHUT + x + w - q.x - q.w)}px -30px -30px)`; } });
film({
  no: 2, name: "Eight letters", idea: "Every letter of the name opens into a system that works. One star, the request, walks through all eight.", dur: END, draw,
  look: { head: "Archivo", headw: 850, headst: "125%", text: "Archivo", ink: INK, btn: COBALT, btnink: PAPER, ground: COBALT, groundink: PAPER, mark: BUTTER, cardh: "118px", numst: "80%", rad: "10px", headls: "-.03em" },
  words: [
    { html: nav, x: 84, y: 0, w: 1432, in: -2, rise: 0, each: (el, u) => { const n = u < S0 ? -1 : clamp(Math.floor((u - S0) / STEP), 0, 7); [...el.querySelectorAll(".keys i")].forEach((a, i) => { a.style.background = i === n ? TILES[i][1] : ""; a.style.color = i === n ? TILES[i][2] : ""; }); } },
    { html: `<div class="heroband"><h1 style="font-size:66px">Systems,<br>spelled out</h1><div><p>I’m Yoshio Nomura, alias Asterios. I like the part behind the screen: systems, architecture and DevOps, with some AI.</p><p class="pick">Start with <a>shiftlock</a> <a>llmops</a> <a>ArchitectureLab</a> <a>LexVi</a></p></div></div>`, x: 84, y: 668, w: 1432, in: 1.25, out: S0 - 0.05, rise: 24 },
    text(0, 640, 62, 380, PAPER, "It suggests.<br>You decide.", "In ArchitectureLab a person and an agent share one live model. Only the person can apply a change.", "", 46),
    text(1, 676, 84, 356, INK, "One<br>machine,<br>seven<br>services.", "llmops runs its own small model behind a proxy and a rate limit. One caller too many gets a 429.", "Solo, March 2026. Docker Compose."),
    text(2, 64, 484, 390, PAPER, "Easy ones<br>turn left.", "Develarper sends each task to the model that is big enough for it.", "Team of 4."),
    text(3, 64, 606, 910, INK, "Every number keeps its conditions.", "The red line marks where it stood before. Without conditions a figure doesn’t go on this page.", "", 44),
    text(4, 640, 62, 380, PAPER, "Which law<br>applied<br>that day?", "LexVi finds the version in force on the day you ask about.", "", 46),
    text(5, 640, 62, 396, INK, "Only when<br>something<br>looks wrong.", "In Pulsemind a small classifier checks every reading. The language model only comes down for the odd one.", "About 43 ms per reading, 7 readings in the demo service. Team project.", 48),
    text(6, 690, 206, 330, PAPER, "Green<br>before go.", "I set up the automatic checks in five repositories. The star only gets round when all five are green."),
    { html: `<div class="ways"><a>All 16 projects</a><a>GitHub</a><a>LinkedIn</a><a>CV</a></div>`, x: 7 * SHUT + 680, y: TOP + 70, w: 300, in: start(7) + 0.5, rise: 20, css: `color:${INK}` },
    { html: `<p style="font-size:20px">Asterios, “the starry one”, is the Minotaur’s own name.</p>`, x: 7 * SHUT + 680, y: TOP + 528, w: 320, in: start(7) + 1.0, rise: 16, css: `color:${INK}` },
    { html: `<div class="foot"><span>© 2027 Yoshio Nomura</span><span>Ho Chi Minh City</span><span>Sources</span><span class="pause"><i></i><i></i>Pause motion</span></div>`, x: 84, y: 744, w: 1432, in: start(7) + 0.6, rise: 16, css: `color:${INK}` },
  ],
});
window.at(0); window.ready = true;
