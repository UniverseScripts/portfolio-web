import type { CSSProperties } from "react";
import Link from "next/link";
import { projectsById } from "@/content/projects";
import { measured, type Floor, type Way } from "@/content/tower";
import { PICTURES } from "@/content/tower-pictures";
import { boxOf, cutOf, isRight } from "@/tower/places";
import { Picture } from "./Picture";

/** Inside the site without a second loading of the page where that's possible. */
function To({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith("/") && !href.includes(".")) {
    return (
      <Link href={href} prefetch={false}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} rel={href.startsWith("http") ? "me noopener" : undefined}>
      {children}
    </a>
  );
}

function Ways({ ways }: { ways: readonly Way[] }) {
  if (ways.length === 1) {
    return (
      <p className="more">
        <To href={ways[0].href}>{ways[0].text}</To>
      </p>
    );
  }
  return (
    <ul className="ways">
      {ways.map(({ text, href, note }) => (
        <li key={href}>
          <To href={href}>
            {text} {note && <small>{note}</small>}
          </To>
        </li>
      ))}
    </ul>
  );
}

/** Floor `n`, counted from 1. An ordinary section of the page: a picture of the floor, what moves in it, and its words. */
export function FloorSection({ floor: { id, words }, n }: { floor: Floor; n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 }) {
  const rest = PICTURES[`rest-${n}`];
  // where a phone's picture shows the part that moves
  const [box, cut] = [boxOf(n), cutOf(n)];
  const place = {
    "--cut-x": ((box.x - cut.x) * cut.z).toFixed(2),
    "--cut-y": ((box.y - cut.y) * cut.z).toFixed(2),
    "--cut-w": (box.w * cut.z).toFixed(2),
    "--cut-h": (box.h * cut.z).toFixed(2),
  } as CSSProperties;
  const project = "project" in words ? projectsById[words.project] : null;
  const metric = "project" in words && words.measured ? measured(words.project, words.measured) : null;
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
        alt={words.picture}
      />
      <div className="room" style={place}>
        {/* Painted, see scripts/paint: what moves here, at rest. For everybody without motion. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="rest" src={rest.src} width={rest.width} height={rest.height} alt="" loading="lazy" />
        <canvas className="moving" data-t="moving" data-floor={n} aria-hidden="true" />
        <span className="dark" />
      </div>
      <div className="hall">
        <div className="words">
          <h2 id={`${id}-title`}>
            {words.title[0]} <br />
            {words.title[1]}
          </h2>
          <p>{words.text}</p>
          {metric && (
            <p className="measured">
              {/* some conditions go on where the value ends, others are sentences of their own */}
              <b>{metric.label}</b> <strong>{metric.value + (/^[A-Z]/.test(metric.condition) ? "." : "")}</strong> {metric.condition}
            </p>
          )}
          {words.made && <p className="small">{words.made}</p>}
          {project && <Ways ways={[{ text: `More about ${project.title}`, href: project.contentFunnelRoute }]} />}
          {"ways" in words && <Ways ways={words.ways} />}
          <p className="myth">{words.myth}</p>
        </div>
      </div>
    </section>
  );
}
