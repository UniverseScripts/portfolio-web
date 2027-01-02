import type { CSSProperties, ReactNode } from "react";
import { contests, internship, pyrium, solo, story } from "@/content/about";
import { certificateRegistry } from "@/content/certifications";
import { PICTURES } from "@/content/tower-pictures";
import { MAZE, MAZE_EXIT } from "@/tower/rooms/maze-facts";
import { To } from "./To";

const LOOK = { "--size": 2 * MAZE.r, "--exit": MAZE_EXIT.x.toFixed(2), "--marble": `url(${PICTURES.marble.src})` } as CSSProperties;
type Name = keyof typeof story.chapters;

/** The thread comes in on one side, runs over the chapter, goes around a peg and down to the next one. */
function Line() {
  return (
    <span className="line" aria-hidden="true">
      <i className="thread along" data-t="along" />
      <i className="thread down" data-t="down" />
      <i className="turn in" />
      <i className="turn off" />
      <i className="peg in" />
      <i className="peg off" />
    </span>
  );
}
function Chapter({ name, children }: { name: Name; children: ReactNode }) {
  const { when, title, text, ...rest } = story.chapters[name];
  const more = "more" in rest ? rest.more : undefined;
  return (
    <li className={`chapter ${name}`} data-t="leg">
      <Line />
      <div className="told">
        <p className="tag">
          <span>{when}</span>
        </p>
        <h3>{title}</h3>
        {text.map((t) => (
          <p key={t}>{t}</p>
        ))}
        {more && (
          <p className="more">
            <To href={more.href}>{more.text}</To>
          </p>
        )}
      </div>
      <div className="thing">{children}</div>
    </li>
  );
}

/* eslint-disable @next/next/no-img-element -- painted or small already, see scripts/paint */
function Shelf({ picture, alt }: { picture: "trophy" | "clew"; alt: string }) {
  const { src, width, height } = PICTURES[picture];
  const small = picture === "trophy" ? PICTURES["trophy-small"] : undefined;
  return (
    <img
      className="shelf"
      src={src}
      srcSet={small && `${small.src} ${small.width}w, ${src} ${width}w`}
      sizes={small && "auto, (min-width: 640px) 32.5vw, 300px"}
      width={width}
      height={height}
      alt={alt}
      loading="lazy"
    />
  );
}

/** What he did, from the newest to the oldest, along the thread that leads out of the labyrinth. */
export function Story() {
  return (
    <section className="story" aria-labelledby="story" data-t="story" style={LOOK}>
      <div className="intro" data-t="leg">
        <i className="thread down" data-t="down" aria-hidden="true" />
        <h2 id="story">{story.title}</h2>
        <p>{story.text}</p>
      </div>
      <ol>
        <Chapter name="prize">
          <Shelf picture="trophy" alt="A bronze cauldron on a marble shelf. Its four bands glow, one for each of us." />
        </Chapter>
        <Chapter name="pyrium">
          <To className="slab logo" href={pyrium.url} aria-label="Pyrium’s website">
            <img src="/brand/pyrium/pyrium-primary.png" width={640} height={150} alt="Pyrium. Private AI. Real-world impact." loading="lazy" />
          </To>
        </Chapter>
        <Chapter name="internship">
          <ul className="frames">
            {internship.map((id) => {
              const scan = PICTURES[`scan-${id}-small`];
              return (
                <li key={id}>
                  <To className="frame" href={`/certificates/${id}/`}>
                    <img src={scan.src} width={scan.width} height={scan.height} alt={`Certificate: ${certificateRegistry[id]!.title}`} loading="lazy" />
                  </To>
                </li>
              );
            })}
          </ul>
        </Chapter>
        <Chapter name="contests">
          <ul className="slab list">
            {contests.map(({ id, title, event, when, href }) => (
              <li key={id}>
                <To href={href}>
                  <b>{title}</b>
                  <span>{event}</span>
                  <small>{when}</small>
                </To>
              </li>
            ))}
          </ul>
        </Chapter>
        <Chapter name="solo">
          <ul className="tiles">
            {solo.map(({ id, title, oneLine, period, contentFunnelRoute }) => (
              <li key={id}>
                <To className="slab" href={contentFunnelRoute}>
                  <b>{title}</b>
                  <span>{oneLine}</span>
                  <small>{period}</small>
                </To>
              </li>
            ))}
          </ul>
        </Chapter>
        <Chapter name="degree">
          <Shelf picture="clew" alt="The end of the thread: a ball of golden thread on a marble shelf." />
          <p className="myth">{story.myth}</p>
        </Chapter>
      </ol>
      <i className="walker" data-t="walker" aria-hidden="true">
        <svg viewBox="-20 -20 40 40">
          <path fill="#ffd23c" d="M0-19 2.2-5.3 8-8 5.3-2.2 19 0 5.3 2.2 8 8 2.2 5.3 0 19-2.2 5.3-8 8-5.3 2.2-19 0-5.3-2.2-8-8-2.2-5.3z" />
          <path fill="#fff6d2" d="M0-19V0l-2.2-5.3zM19 0H0l5.3-2.2zM0 19V0l2.2 5.3zM-19 0H0l-5.3 2.2z" />
        </svg>
      </i>
    </section>
  );
}
