import { projectsById } from "@/content/projects";
import { measured, type Floor, type Way } from "@/content/tower";
import { isRight } from "@/tower/places";
import { FloorArt } from "./FloorArt";
import { To } from "./To";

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
      <FloorArt n={n} picture={words.picture} />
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
