import Link from "next/link";
import { projectsById } from "@/content/projects";
import { PICTURES, type PictureName } from "@/content/tower-pictures";
import type { Floor } from "@/content/tower";
import { isRight } from "@/tower/places";
import { WORD } from "@/tower/word";
import { Picture } from "./Picture";

/** Rooms whose moving parts are drawn by the page. For everybody without motion there is a picture of them at rest. */
const MOVING: Partial<Record<string, PictureName>> = { architecture: "rest-1", evidence: "rest-4" };

/** Floor `n`, counted from 1. An ordinary section of the page: a picture of the floor, and its words. */
export function FloorSection({ floor: { id, words }, n }: { floor: Floor; n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 }) {
  const project = words && projectsById[words.project];
  const rest = MOVING[id];
  return (
    <section
      className={`floor ${n === 8 ? "middle" : isRight(n) ? "right" : "left"}`}
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      data-t="floor"
    >
      <Picture
        className="picture"
        wide={[`floor-${n}`, `floor-${n}-large`]}
        phone={`phone-${n}`}
        phoneSize="min(100vw, max(390px, 58.7vh))"
        alt={words?.picture ?? ""}
      />
      {rest && (
        <div className="room">
          {/* eslint-disable-next-line @next/next/no-img-element -- painted, see scripts/paint */}
          <img className="rest" src={PICTURES[rest].src} width={PICTURES[rest].width} height={PICTURES[rest].height} alt="" loading="lazy" />
          <canvas className="moving" data-t="moving" data-floor={n} aria-hidden="true" />
          <span className="dark" />
        </div>
      )}
      <div className="hall">
        <div className="words">
          {words && project ? (
            <>
              <h2 id={`${id}-title`}>
                {words.title[0]} <br />
                {words.title[1]}
              </h2>
              <p>{words.text}</p>
              <p className="small">{words.made}</p>
              <p className="more">
                <Link href={project.contentFunnelRoute} prefetch={false}>
                  More about {project.title}
                </Link>
              </p>
              <p className="myth">{words.myth}</p>
            </>
          ) : (
            <>
              <h2 id={`${id}-title`}>{WORD[n - 1].name}</h2>
              <p>This floor isn’t furnished yet. Its words and its motion come in the next step.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
