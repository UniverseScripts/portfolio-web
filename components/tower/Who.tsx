import type { CSSProperties } from "react";
import { who } from "@/content/about";
import { CV } from "@/content/addresses";
import { EMAIL, GITHUB, LINKEDIN } from "@/content/contact";
import { PICTURES } from "@/content/tower-pictures";
import { MAZE, MAZE_EXIT } from "@/tower/rooms/maze-facts";
import { Cabin } from "./Cabin";
import { To } from "./To";

const SIZE = 2 * MAZE.r;
/** The frame for the portrait, in units of the labyrinth. */
const FRAME = MAZE.hall - 12;
const LOOK = {
  "--size": SIZE,
  "--exit": MAZE_EXIT.x.toFixed(2),
  "--frame": `${(((MAZE.r - FRAME) / SIZE) * 100).toFixed(3)}%`,
} as CSSProperties;

/** The room in the middle of the labyrinth, and who is there. */
export function Who() {
  const [maze, rest, portrait] = [PICTURES.maze, PICTURES["maze-rest"], PICTURES.portrait];
  return (
    <section className="who" aria-labelledby="who" data-t="scene" style={LOOK}>
      <div className="disc">
        {/* eslint-disable @next/next/no-img-element -- painted, see scripts/paint */}
        <img className="maze" src={maze.src} width={maze.width} height={maze.height} style={{ width: `${((MAZE.r * 2 + 96) / SIZE) * 100}%` }} alt="" fetchPriority="high" />
        <img className="rest" src={rest.src} width={rest.width} height={rest.height} alt="" loading="lazy" />
        <canvas className="moving" data-t="moving" data-room="maze" data-wide={SIZE} aria-hidden="true" />
        <span className="portrait">
          <img src={portrait.src} width={portrait.width} height={portrait.height} alt={who.picture} fetchPriority="high" />
        </span>
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <i className="thread out" aria-hidden="true" />
      <div className="says">
        <span className="line first" aria-hidden="true">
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
          <To href={LINKEDIN}>LinkedIn</To>
          <To href={GITHUB}>GitHub</To>
          <To href={CV}>CV (PDF)</To>
        </p>
        <p className="myth">{who.myth}</p>
      </div>
    </section>
  );
}
