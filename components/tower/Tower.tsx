import type { CSSProperties } from "react";
import Link from "next/link";
import { projectsById } from "@/content/projects";
import { first, floors } from "@/content/tower";
import { PICTURES } from "@/content/tower-pictures";
import { FLOOR, SEE } from "@/tower/places";
import { WORD } from "@/tower/word";
import { Bar } from "./Bar";
import { Cabin } from "./Cabin";
import { Engine } from "./Engine";
import { FloorSection } from "./FloorSection";
import { Footer } from "./Footer";
import { Picture } from "./Picture";

const url = (name: keyof typeof PICTURES) => `url(${PICTURES[name].src})`;
const SKY = {
  "--clouds": url("clouds"),
  "--stars-small": url("stars-small"),
  "--stars-big": url("stars-big"),
  "--far-planet": url("far-planet"),
} as CSSProperties;
/** The first picture is arranged for a wide window or for a tall one. */
const TALL = "not all and (min-aspect-ratio: 11/10)";

/** Stars that twinkle: place in percent of the window, size in pixels, and when. */
const TWINKLE = [
  [7, 31, 15, 0],
  [22, 12, 10, 1.9],
  [31, 64, 12, 3.1],
  [44, 8, 13, 0.8],
  [57, 71, 10, 2.4],
  [66, 17, 15, 3.7],
  [73, 52, 10, 1.3],
  [84, 33, 12, 2.9],
  [91, 9, 11, 0.4],
  [95, 66, 14, 2.1],
  [14, 82, 12, 1.1],
  [49, 40, 9, 3.4],
] as const;

/** Where the name of a floor stands beside the whole tower. */
const beside = (floor: number, y: number) => ({ top: `${(((floor * FLOOR + y - SEE.y) / SEE.h) * 100).toFixed(3)}%` });

export function Tower() {
  const prize = projectsById[first.prize.project];
  return (
    <div className="tower ride" style={SKY} id="top">
      <a className="skip" href="#architecture">
        Skip to the first floor
      </a>
      <div className="sky" aria-hidden="true">
        <i className="clouds" />
        <i className="small" />
        <i className="big" />
        {TWINKLE.map(([x, y, size, wait]) => (
          <i key={`${x} ${y}`} className="twinkle" data-wait={wait} style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }} />
        ))}
      </div>
      <Bar />
      <main>
        <section className="opening" aria-labelledby="first-title" data-t="opening">
          <div className="stage" data-t="stage">
            <i className="far" data-t="far" aria-hidden="true" />
            <canvas className="draw" data-t="draw" aria-hidden="true" />
            <div className="hero" data-t="hero">
              <div className="orbits" data-t="orbits">
                <Picture
                  className="still"
                  wide={["still-row", "still-row"]}
                  phone="still-ring"
                  when={TALL}
                  alt="A star with eight planets. On the planets are the letters A S T E R I O S."
                />
                <i className="sun" data-t="sun" />
              </div>
              <div className="first" data-t="words">
                <h1 id="first-title">{first.title}</h1>
                <p>
                  {first.text[0]} <br />
                  {first.text[1]}
                </p>
                <p className="start">
                  <span>Start with</span>
                  {first.start.map((id) => (
                    <Link key={id} href={projectsById[id].contentFunnelRoute} prefetch={false}>
                      {projectsById[id].title}
                    </Link>
                  ))}
                </p>
              </div>
              <div className="roof" data-t="roof">
                <Picture className="stones" wide={["roof", "roof-large"]} phone="roof-phone" when={TALL} alt="" now />
                {/* eslint-disable-next-line @next/next/no-img-element -- painted, see scripts/paint */}
                <img
                  className="still cauldron"
                  src={PICTURES["still-prize"].src}
                  width={PICTURES["still-prize"].width}
                  height={PICTURES["still-prize"].height}
                  alt="A bronze cauldron on a plinth, with four glowing bands."
                  loading="lazy"
                />
                <div className="carved" data-t="carved">
                  <p className="plinth">
                    <Link href={prize.contentFunnelRoute} prefetch={false}>
                      {prize.title}
                    </Link>{" "}
                    <span>{first.prize.place}</span>
                  </p>
                  <p className="stone">
                    <b>{first.prize.event}</b> <br />
                    {first.prize.made}
                  </p>
                  <p className="saying">
                    {first.prize.myth.map((line) => (
                      <span key={line}>{line} </span>
                    ))}
                  </p>
                </div>
                <a className="go cabin" href="#architecture" data-t="go">
                  <Cabin label="Go down" />
                </a>
              </div>
            </div>
            <nav className="whole" data-t="whole" aria-label="The whole tower">
              <div className="see" data-t="see">
                <Link className="top" style={beside(0, 620)} href={prize.contentFunnelRoute} prefetch={false}>
                  {prize.title}, {first.prize.place}
                </Link>
                {floors.map(({ id }, i) => (
                  <a key={id} style={beside(i + 1, 92)} href={`#${id}`}>
                    {WORD[i].name}
                  </a>
                ))}
              </div>
            </nav>
          </div>
        </section>
        <div className="floors" data-t="floors">
          <div className="roofstrip" aria-hidden="true">
            <Picture wide={["roof", "roof-large"]} phone="roof-phone" when="not all" alt="" />
          </div>
          {floors.map((floor, i) => (
            <FloorSection key={floor.id} floor={floor} n={(i + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8} />
          ))}
          <div className="shaft">
            <a className="lift cabin" href="#services" data-t="lift">
              <Cabin label={WORD[0].name} next={`go down to ${WORD[1].name}`} />
            </a>
          </div>
        </div>
      </main>
      <Footer />
      <Engine />
    </div>
  );
}
