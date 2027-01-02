/** The rail and all the entries scroll together. Measure once per layout, then move only the car. */
export function directory(stops: HTMLElement, signal: AbortSignal) {
  const car = stops.querySelector<HTMLElement>('[data-t="carriage"]')!;
  const rail = car.parentElement!;
  const bar = document.querySelector<HTMLElement>(".tower .bar")!;
  const rows = Array.from(stops.querySelectorAll<HTMLElement>("[data-door]"));
  let positions: { centre: number; half: number }[] = [];
  let top = 0;
  let barBottom = 0;
  let active = -1;
  let pointed = -1;
  let focused = -1;

  function arrive(index: number, reflow = false) {
    if (index !== active) {
      rows[active]?.removeAttribute("data-arrived");
      active = index;
      rows[index].setAttribute("data-arrived", "");
    } else if (!reflow) return;
    car.style.transform = `translateY(${positions[index].centre}px)`;
  }

  function aim(reflow = false) {
    if (!positions.length || !document.documentElement.matches(".drawn")) return;
    // Keep the same stop when text wraps differently, even across the phone breakpoint.
    if (document.documentElement.matches(".paused")) {
      if (reflow) arrive(Math.max(0, active), true);
      return;
    }
    const visible = (i: number) => {
      if (i < 0) return false;
      const { centre, half } = positions[i];
      const y = centre + top - scrollY;
      return y + half > barBottom && y - half < innerHeight;
    };
    if (visible(focused)) return arrive(focused, reflow);
    if (visible(pointed)) return arrive(pointed, reflow);
    const line = scrollY + innerHeight * 0.4 - top;
    const next = positions.findIndex(({ centre }, i) => i === positions.length - 1 || (centre + positions[i + 1].centre) / 2 > line);
    arrive(next, reflow);
  }

  function measure() {
    barBottom = bar.getBoundingClientRect().bottom;
    const track = rail.getBoundingClientRect();
    const origin = track.top + rail.clientTop;
    top = origin + scrollY;
    positions = track.width ? rows.map((row) => {
      const box = row.getBoundingClientRect();
      return { centre: box.top + box.height / 2 - origin, half: box.height / 2 };
    }) : [];
    aim(true);
  }

  const indexOf = (target: EventTarget | null) => {
    const row = target instanceof Element && target.closest<HTMLElement>("[data-door]");
    return row ? rows.indexOf(row) : -1;
  };
  // A fragment can give a row focus before the directory starts listening.
  focused = indexOf(document.activeElement);
  stops.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const next = indexOf(e.target);
    if (pointed === next) return;
    pointed = next;
    aim();
  }, { signal });
  // Scrolling under a stationary pointer fires pointerover, even during keyboard navigation.
  stops.addEventListener("pointermove", (e) => {
    if (focused < 0 || e.pointerType === "touch") return;
    focused = -1;
    aim();
  }, { signal });
  stops.addEventListener("pointerleave", () => { pointed = -1; aim(); }, { signal });
  stops.addEventListener("focusin", (e) => { focused = indexOf(e.target); aim(); }, { signal });
  stops.addEventListener("focusout", () => { focused = -1; }, { signal });
  return { aim, measure };
}
