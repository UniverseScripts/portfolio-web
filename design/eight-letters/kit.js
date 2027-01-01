// Helpers for scenes that are drawn from code on a canvas. No dependencies, nothing about any one scene.
// Whatever moves takes its progress as a number, so that a still picture, a scroll position and a video frame
// all come from the same drawing.

// ---------------------------------------------------------------- numbers and time

export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const mix = (a, b, k) => a + (b - a) * k;

export const ease = {
  linear: (k) => k,
  in: (k) => k ** 3, // leaving
  out: (k) => 1 - (1 - k) ** 3, // arriving
  brake: (k) => 1 - (1 - k) ** 5, // something heavy that comes to a stop
  inOut: (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2), // from one place to another
  glide: (k) => k * k * (3 - 2 * k), // cameras, and whatever the visitor's finger drives
};

/** The value at time `t` of a track of keys: [[time, value], [time, value, "ease of the way there"], …]. */
export function track(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [end, to, how = "glide"] = keys[i], [start, from] = keys[i - 1];
    if (t < end) return mix(from, to, ease[how]((t - start) / (end - start)));
  }
  return keys[keys.length - 1][1];
}

/** How far a part is that starts at `start` and takes `length`: 0 before, 1 after. */
export const part = (t, start, length, how = "linear") => ease[how](clamp((t - start) / length));

/** Random numbers that are the same every time. */
export function random(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// ---------------------------------------------------------------- colour

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function blend(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const p = channels(a), q = channels(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k))).join(",")})`;
}

// ---------------------------------------------------------------- camera

/**
 * A camera is { x, y, z }: the place in the world that sits in the upper left corner, and the zoom.
 * `frame` makes one for a window of any shape. `shot` is the part of the world that must be visible;
 * `ax` and `ay` say where the room that is left over goes (0: to the right or below, 0.5: to both sides).
 */
export function frame({ x, y, w, h, ax = 0, ay = 0 }, W, H) {
  const z = Math.min(W / w, H / h); return { x: x - ax * (W / z - w), y: y - ay * (H / z - h), z };
}
/** From one camera to another, the way a real zoom moves: by equal factors, around one fixed point. */
export function fly(a, b, k) {
  const far = Math.abs(Math.log(b.z / a.z)) > 1e-3, z = a.z * (b.z / a.z) ** k;
  const m = far ? (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z) : k;
  return { x: mix(a.x, b.x, m), y: mix(a.y, b.y, m), z };
}
/** What a camera sees of the world. */
export const seen = (camera, W, H) => ({ x: camera.x, y: camera.y, w: W / camera.z, h: H / camera.z });

// ---------------------------------------------------------------- shapes

export const poly = (points) => { const p = new Path2D(); points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
export const rounded = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
/** A gradient along a line: stops as [[place, colour], …]. */
export function shade(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [at, colour] of stops) g.addColorStop(at, colour); return g; }

// ---------------------------------------------------------------- pictures that are drawn once and used often

/** `box` is the part of the world it shows, `scale` its sharpness in dots per world pixel. */
export function sprite(box, scale, paint) {
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(box.w * scale)); c.height = Math.max(1, Math.ceil(box.h * scale));
  const o = c.getContext("2d"); o.scale(scale, scale); o.translate(-box.x, -box.y); paint(o);
  return { c, x: box.x, y: box.y, w: c.width / scale, h: c.height / scale };
}
/** The same with soft edges, for shadows. (`ctx.filter` doesn't exist in every browser, a canvas shadow does.) */
export function softSprite(box, scale, blur, colour, paint) {
  const hard = sprite(box, scale, paint).c, c = document.createElement("canvas"), aside = hard.width * 2;
  c.width = hard.width; c.height = hard.height; const o = c.getContext("2d");
  o.shadowColor = colour; o.shadowBlur = 2 * blur * scale; o.shadowOffsetX = aside; o.drawImage(hard, -aside, 0);
  return { c, x: box.x, y: box.y, w: c.width / scale, h: c.height / scale };
}
export const stamp = (ctx, s, dx = 0, dy = 0) => ctx.drawImage(s.c, s.x + dx, s.y + dy, s.w, s.h);

/** The shadow of something solid that stands on the ground. `light`: where a shadow falls, per metre of height. */
export function cast(o, light, height, paint, steps = Math.ceil(height * 9)) {
  for (let i = 0; i <= steps; i++) { const k = (height * i) / steps; o.save(); o.translate(light.x * k, light.y * k); paint(o); o.restore(); }
}
/** Rubs small holes into paint: call it last on a sprite that holds only the paint. */
export function wear(o, box, seed, much = 1) {
  const r = random(seed), n = Math.round((box.w * box.h * much) / 48); o.save(); o.globalCompositeOperation = "destination-out";
  for (let i = 0; i < n; i++) { o.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.6})`; const d = 0.6 + r() * 1.9; o.fillRect(box.x + r() * box.w, box.y + r() * box.h, d, d); }
  o.restore();
}

// ---------------------------------------------------------------- following the visitor

/**
 * Lets `paint(value)` run after `read()` with a little weight, and only while something moves.
 * Call the function that it returns whenever the target may have changed, for example on scroll. `.jump()` skips the way.
 */
export function follow(read, paint, slack = 0.085) {
  let shown = read(), last = 0, running = false;
  const tick = (now) => {
    const dt = clamp((now - last) / 1000, 0.001, 0.05), to = read(); last = now;
    shown += (to - shown) * (1 - Math.exp(-dt / slack)); if (Math.abs(to - shown) < 2e-4) shown = to;
    paint(shown); if (shown !== to) requestAnimationFrame(tick); else running = false;
  };
  const wake = () => { if (!running && read() !== shown) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
  wake.jump = () => { shown = read(); paint(shown); }; wake.moving = () => running;
  return wake;
}

// ---------------------------------------------------------------- a track without stops

/** Like `track`, but the speed never jumps: a smooth curve through all keys that never runs backwards between two of them. */
export function flow(t, keys) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const slope = keys.slice(1).map(([x, y], i) => (y - keys[i][1]) / (x - keys[i][0]));
  const at = keys.map((_, i) => (i === 0 || i === n - 1 ? 0 : slope[i - 1] * slope[i] <= 0 ? 0 : (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i])));
  const i = keys.findIndex(([x], j) => j > 0 && t < x) - 1, h = keys[i + 1][0] - keys[i][0], k = (t - keys[i][0]) / h, a = keys[i][1], b = keys[i + 1][1];
  return a * (1 + 2 * k) * (1 - k) ** 2 + h * at[i] * k * (1 - k) ** 2 + b * k * k * (3 - 2 * k) + h * at[i + 1] * k * k * (k - 1);
}
