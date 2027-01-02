import type { CSSProperties } from "react";
import { who } from "@/content/about";
import { CV } from "@/content/addresses";
import { EMAIL, GITHUB, LINKEDIN } from "@/content/contact";
import { PICTURES } from "@/content/tower-pictures";
import type { Point } from "@/tower/kit";
import { MAZE, MAZE_ARCS, MAZE_WAY } from "@/tower/rooms/maze-facts";
import { Cabin } from "./Cabin";
import { To } from "./To";

const SIZE = 2 * MAZE.r;
/** The frame for the portrait, in units of the labyrinth. */
const FRAME = MAZE.hall - 12;
const LOOK = {
  "--frame": `${(((MAZE.r - FRAME) / SIZE) * 100).toFixed(3)}%`,
} as CSSProperties;

/** A static copy of the gold thread. Use the very same turns as the canvas, from the door to the portrait. */
const point = ([x, y]: Point) => `${x.toFixed(3)} ${y.toFixed(3)}`;
const THREAD = [
  `M${point([MAZE_WAY[0][0], MAZE.r])} L${point(MAZE_WAY[0])} L${point(MAZE_ARCS[0].from)}`,
  ...MAZE_ARCS.map(({ to, radius, large, clockwise }) => `A${radius} ${radius} 0 ${+large} ${+clockwise} ${point(to)}`),
  `L${point(MAZE_WAY.at(-1)!)}`,
].join(" ");

/** The room in the middle of the labyrinth, and who is there. */
export function Who() {
  const [maze, portrait] = [PICTURES.maze, PICTURES.portrait];
  return (
    <section className="who" aria-labelledby="who" data-t="scene" style={LOOK}>
      <div className="disc">
        {/* eslint-disable @next/next/no-img-element -- painted, see scripts/paint */}
        <img className="maze" src={maze.src} width={maze.width} height={maze.height} style={{ width: `${((MAZE.r * 2 + 96) / SIZE) * 100}%` }} alt="" fetchPriority="high" />
        <svg className="rest" aria-hidden="true" viewBox={`-${MAZE.r} -${MAZE.r} ${SIZE} ${SIZE}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <path id="maze-way" d={THREAD} />
          </defs>
          <use href="#maze-way" stroke="#ffaa28" strokeWidth="19" strokeOpacity=".15" />
          <use href="#maze-way" stroke="#6d4104" strokeWidth="8.4" />
          <use href="#maze-way" stroke="#ffc22e" strokeWidth="6.4" />
          <use href="#maze-way" stroke="#fff3c4" strokeWidth="2" transform="translate(-.9 -1.4)" />
        </svg>
        <canvas className="moving" data-t="moving" data-room="maze" data-wide={SIZE} aria-hidden="true" />
        <span className="portrait">
          <img src={portrait.src} width={portrait.width} height={portrait.height} alt={who.picture} fetchPriority="high" />
        </span>
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <i className="thread out" aria-hidden="true" />
      <div className="says">
        <span className="line door" aria-hidden="true">
          <i className="thread along" />
          <i className="thread down" />
          <i className="turn in" />
          <i className="turn off" />
          <i className="peg in" />
          <i className="peg off" />
        </span>
        <h1 id="who">
          {who.title[0]} <br />
          {who.title[1]}
        </h1>
        <p>{who.text}</p>
        <dl>
          {who.facts.map(([what, which]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{which}</dd>
            </div>
          ))}
        </dl>
        <p className="reach">
          <To className="cabin" href={`mailto:${EMAIL}`}>
            <Cabin label="Email me" />
          </To>
          <span className="profiles">
            <To href={LINKEDIN}>LinkedIn</To>
            <To href={GITHUB}>GitHub</To>
            <To href={CV}>CV (PDF)</To>
          </span>
        </p>
        <p className="myth">{who.myth}</p>
      </div>
    </section>
  );
}
