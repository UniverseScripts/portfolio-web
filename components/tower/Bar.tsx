import { ABOUT, CV, HOME, PROJECTS } from "@/content/addresses";
import { GITHUB } from "@/content/contact";
import { floors } from "@/content/tower";
import { WORD } from "@/tower/word";
import { PauseIcon } from "./PauseIcon";
import { To } from "./To";

interface Props {
  /** This page isn't the lift: the letters lead back to it. */
  inside?: boolean;
  /** the page on which the visitor is */
  at?: "projects" | "about";
  /** the floor to which this page belongs, counted from 1 */
  floor?: number;
}
/** Always there: who this is, the eight floors, the other pages, and the button that stops everything that moves. */
export function Bar({ inside = false, at, floor }: Props) {
  const lift = inside ? HOME : "";
  return (
    <header className="bar">
      <To className="me" href={inside ? HOME : "#top"}>
        Yoshio Nomura
      </To>
      <nav className="keys" aria-label="Floors">
        {floors.map(({ id }, i) => (
          <To key={id} href={`${lift}#${id}`} aria-label={WORD[i].name} aria-current={floor === i + 1 ? "location" : undefined} data-t="key">
            {WORD[i].latin}
            <span className="tip" aria-hidden="true">
              {WORD[i].name}
            </span>
          </To>
        ))}
      </nav>
      <nav className="pages" aria-label="Pages">
        <To href={PROJECTS} aria-current={at === "projects" ? "page" : undefined}>
          Projects
        </To>
        <To href={ABOUT} aria-current={at === "about" ? "page" : undefined}>
          About
        </To>
        <To className="extra" href={GITHUB}>
          GitHub
        </To>
        <To href={CV}>CV</To>
      </nav>
      <button type="button" className="pause" data-t="pause" aria-label="Pause motion">
        <PauseIcon />
      </button>
    </header>
  );
}
