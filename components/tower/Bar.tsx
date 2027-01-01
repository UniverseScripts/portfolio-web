import Link from "next/link";
import { floors } from "@/content/tower";
import { WORD } from "@/tower/word";
import { PauseIcon } from "./PauseIcon";

/** Always there: who this is, the eight floors, the other pages, and the button that stops everything that moves. */
export function Bar() {
  return (
    <header className="bar">
      <a className="me" href="#top">
        Yoshio Nomura
      </a>
      <nav className="keys" aria-label="Floors">
        {floors.map(({ id }, i) => (
          <a key={id} href={`#${id}`} aria-label={WORD[i].name} data-t="key">
            {WORD[i].latin}
            <span className="tip" aria-hidden="true">
              {WORD[i].name}
            </span>
          </a>
        ))}
      </nav>
      <nav className="pages" aria-label="Pages">
        <Link href="/#work" prefetch={false}>
          Projects
        </Link>
        <Link href="/#credentials" prefetch={false}>
          About
        </Link>
        <a className="extra" href="https://github.com/UniverseScripts" rel="me noopener">
          GitHub
        </a>
        <a href="/cv.pdf">CV</a>
      </nav>
      <button type="button" className="pause" data-t="pause" aria-label="Pause motion">
        <PauseIcon />
      </button>
    </header>
  );
}
