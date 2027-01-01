// Plays the sketch by itself, over and over. Space pauses, the arrow keys step, R starts again.
// Another script can take over by calling window.at(seconds), for example to take pictures of exact moments.
while (!window.ready) await new Promise((r) => setTimeout(r, 30));
const draw = window.at; let t = 0, last = 0, paused = false, taken = false;
window.at = (s) => { taken = true; return draw(s); };
const fit = () => { document.body.style.zoom = Math.min(innerWidth / 1600, innerHeight / 900); }; fit(); addEventListener("resize", fit);
addEventListener("keydown", (e) => { if (e.key === " ") paused = !paused; else if (e.key === "ArrowRight") t += 0.25; else if (e.key === "ArrowLeft") t = Math.max(0, t - 0.25); else if (e.key === "r" || e.key === "R") t = 0; else return; e.preventDefault(); });
requestAnimationFrame(function step(now) { if (taken) return; const d = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; if (!paused) t += d; if (t > window.total + 2) t = 0; draw(Math.min(t, window.total)); requestAnimationFrame(step); });
