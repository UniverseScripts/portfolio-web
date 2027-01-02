"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { PlayerRef } from "@remotion/player";
import type { ThesisFilmProps } from "@/remotion/ThesisFilm";
import { cueAt, FPS } from "@/remotion/timeline";

export interface TranscriptLine {
  text: string;
  figure?: { value: string; condition: string };
}

interface ShowcaseProps {
  /** On the projects page the visitor can read the entire directory without fetching a player. */
  onDemand?: boolean;
  /** The film's props, resolved from content on the server. */
  film: Omit<ThesisFilmProps, "portrait" | "sceneHeight">;
  total: number;
  transcript: TranscriptLine[];
  /** Whether narration audio exists yet. Until then the film plays with captions only. */
  hasAudio: boolean;
  /** Shown until the film is played, and instead of it under reduced motion or without JS. */
  children: ReactNode;
}

type Loaded = {
  Player: typeof import("@remotion/player").Player;
  Film: ComponentType<ThesisFilmProps>;
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

const reducedMotion = "(prefers-reduced-motion: reduce)";
// The native controls are about 68 CSS pixels tall even when the film shrinks.
const controlsHeight = 76;
function pauseReason(onDemand: boolean) {
  if (window.matchMedia(reducedMotion).matches) return "device";
  if (onDemand && document.documentElement.matches(".paused, .still")) return "page";
  return null;
}

// Importing the code and starting the film are separate. A download may outlive Play.
async function loadFilm(): Promise<Loaded | null> {
  try {
    const [{ Player }, { ThesisFilm }] = await Promise.all([import("@remotion/player"), import("@/remotion/ThesisFilm")]);
    return { Player, Film: ThesisFilm };
  } catch {
    return null;
  }
}

/**
 * A narrated film whose figures light up the page's own Measured rows as they are spoken —
 * the figure and its condition stay in HTML, never only inside the video.
 *
 * The directory loads the player only on Play. The homepage preloads it near the diagram.
 * Under prefers-reduced-motion the film is not offered; the diagram and the transcript
 * carry everything it says.
 */
export function Showcase({ film, total, transcript, hasAudio, children, onDemand = false }: ShowcaseProps) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [autoplayFallback, setAutoplayFallback] = useState(false);
  const [failed, setFailed] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState<ReturnType<typeof pauseReason>>(null);
  const pendingPlay = useRef(false);
  const [portrait, setPortrait] = useState(false);
  const player = useRef<PlayerRef>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [screenWidth, setScreenWidth] = useState(0);

  useEffect(() => {
    const rm = window.matchMedia(reducedMotion);
    const ph = window.matchMedia(onDemand ? "(max-width: 640px) and (orientation: portrait)" : "(max-width: 640px)");
    const stop = () => {
      pendingPlay.current = false;
      player.current?.pause();
    };
    const sync = () => {
      const reason = pauseReason(onDemand);
      if (reason) stop();
      setPaused(reason);
      setPortrait(ph.matches);
    };
    const motion = onDemand ? new MutationObserver(sync) : null;
    motion?.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    // Back may restore this very player. Do not count time away as time watching.
    window.addEventListener("pagehide", stop);
    sync();
    rm.addEventListener("change", sync);
    ph.addEventListener("change", sync);
    return () => {
      pendingPlay.current = false;
      motion?.disconnect();
      window.removeEventListener("pagehide", stop);
      rm.removeEventListener("change", sync);
      ph.removeEventListener("change", sync);
    };
  }, [onDemand]);

  const light = useCallback((key: string | undefined) => {
    const previous = document.querySelector<HTMLElement>('[data-metric][aria-current="true"]');
    if (previous?.dataset.metric === key) return;
    previous?.removeAttribute("aria-current");
    if (key) document.querySelector(`[data-metric="${CSS.escape(key)}"]`)?.setAttribute("aria-current", "true");
  }, []);

  // Wire the player's frame events to the page's rows once it exists.
  useEffect(() => {
    const p = player.current;
    if (!loaded || !p) return;
    // A frame delivered after Pause must not light the row again.
    const onFrame = (e: { detail: { frame: number } }) =>
      light(p.isPlaying() ? cueAt(film.cues, e.detail.frame / FPS).metricKey : undefined);
    const onStop = () => light(undefined);
    p.addEventListener("frameupdate", onFrame);
    p.addEventListener("pause", onStop);
    p.addEventListener("ended", onStop);
    return () => {
      p.removeEventListener("frameupdate", onFrame);
      p.removeEventListener("pause", onStop);
      p.removeEventListener("ended", onStop);
      onStop();
    };
  }, [loaded, film.cues, light]);

  // The Play button goes away. Keep keyboard focus and the controls in view on short screens.
  useEffect(() => {
    if (!onDemand || !started || !screen.current) return;
    const frame = screen.current;
    const column = frame.closest<HTMLElement>("#idea");
    if (!column) return;
    // Text wrapping and font changes can change the column height without a window resize.
    // Outside the two-column layout top is auto, so there is no sticky inset to fit below.
    const fit = () => {
      const top = parseFloat(getComputedStyle(column).top);
      column.toggleAttribute("data-fits", top + column.getBoundingClientRect().height <= document.documentElement.clientHeight);
    };
    const sizes = new ResizeObserver(() => {
      setScreenWidth(frame.getBoundingClientRect().width);
      fit();
    });
    sizes.observe(frame);
    sizes.observe(column);
    window.addEventListener("resize", fit);
    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", fit);
      column.removeAttribute("data-fits");
    };
  }, [onDemand, started]);

  const measured = screenWidth > 0;
  useEffect(() => {
    if (!measured || !screen.current) return;
    screen.current.focus({ preventScroll: true });
    screen.current.scrollIntoView({ block: "nearest" });
  }, [measured]);

  // Fetch the player once the film is near the viewport, so pressing Play can start it inside
  // the click itself — browsers only allow sound from a direct user gesture, and a player that
  // mounts after an await has lost it (Remotion then mutes itself).
  useEffect(() => {
    const el = figure.current;
    if (onDemand || paused || loaded || !el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        void loadFilm().then((film) => setLoaded((current) => current ?? film));
      }
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [paused, loaded, onDemand]);

  const play = async (e: React.MouseEvent) => {
    if (pauseReason(onDemand)) return;
    // The bundler caches a failed chunk load for the life of the page, so a second import()
    // fails instantly (measured). A reload is the retry that works: it refetches after a network
    // blip, and after a redeploy it fetches HTML that points at the new chunk names.
    if (failed) {
      window.location.reload();
      return;
    }
    if (loaded && player.current) {
      setStarted(true);
      player.current.play(e);
      return;
    }
    // Pressed before the player arrived (or after a failed prefetch): load it, then autoplay.
    // It may start muted; the player's own controls can unmute it.
    pendingPlay.current = true;
    setLoading(true);
    setFailed(false);
    try {
      const ready = await loadFilm();
      if (!pendingPlay.current || pauseReason(onDemand)) return;
      if (ready) {
        setLoaded(ready);
        setAutoplayFallback(true);
        setStarted(true);
      } else {
        setFailed(true);
      }
    } finally {
      pendingPlay.current = false;
      setLoading(false);
    }
  };

  const Player = loaded?.Player;
  const width = portrait ? 720 : 960;
  const sceneHeight = portrait ? 900 : 540;
  // Convert the fixed control strip into composition pixels at this display scale.
  const height = sceneHeight + (measured ? Math.round(controlsHeight * width / screenWidth) : 0);

  return (
    <figure ref={figure} className="showcase m-0" aria-label="Narrated film: a cheap decision first">
      {/* Controls first: the figure can be taller than the window while pinned, so the
          Play button must never sit below the diagram. */}
      <div className="film-controls flex flex-wrap items-center gap-x-4 gap-y-2 px-3 pb-3 pt-2 text-[13px] text-ink-2">
        {!started && !paused && (
          <button
            type="button"
            onClick={play}
            disabled={loading}
            className="rounded-pill bg-ink px-4 py-1.5 text-[13.5px] font-medium text-sheet hover:bg-cond disabled:cursor-wait"
          >
            {loading ? "Loading the film…" : failed ? "Couldn’t load the film — reload to try again" : `Play the film · ${fmt(total)}`}
          </button>
        )}
        <span role="status" className="sr-only">
          {failed ? "The film couldn’t load. Press the button to reload the page and try again." : ""}
        </span>
        <span>
          {hasAudio ? "Narration: synthetic voice (Kokoro)." : "Captions only — narration to follow."}
          {paused === "device" && " Motion is off on this device. The diagram and transcript cover the same material."}
          {paused === "page" && !started && " Resume page motion to play the film."}
        </span>
      </div>
      {Player && loaded && (
        <div
          ref={screen}
          tabIndex={onDemand ? -1 : undefined}
          data-film-player
          style={onDemand ? { maxWidth: `calc((var(--space) - ${controlsHeight}px) * ${width} / ${sceneHeight})` } : undefined}
          className="overflow-hidden rounded-[14px] bg-sheet"
          hidden={!started}
        >
          <Player
            ref={player}
            component={loaded.Film}
            inputProps={{ ...film, portrait, sceneHeight }}
            durationInFrames={Math.ceil(total * FPS)}
            fps={FPS}
            compositionWidth={width}
            compositionHeight={height}
            controls
            alwaysShowControls={onDemand}
            autoPlay={autoplayFallback}
            clickToPlay
            initialVolume={1} // without it the player would save the visitor's volume in their browser
            acknowledgeRemotionLicense
            style={{ width: "100%" }}
          />
        </div>
      )}
      {!started && children}

      <figcaption className="px-3 pb-2 pt-3 text-[13px] text-ink-2">
        {started && onDemand && <details><summary>Pipeline diagram</summary>{children}</details>}
        <details>
          <summary className="cursor-pointer text-cond">Transcript</summary>
          <ol className="m-0 mt-2 grid gap-1.5 pl-5 text-[14px] text-ink">
            {transcript.map((l, i) => (
              <li key={i}>
                {l.text}
                {l.figure && (
                  <span className="mt-1 block w-fit rounded-[8px] bg-cond-bg px-2 py-0.5 text-[13px] text-cond">
                    <span className="fig text-ink">{l.figure.value}</span> — {l.figure.condition}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </details>
      </figcaption>
    </figure>
  );
}
