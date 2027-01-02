import type { Way } from "@/content/tower";
import { PICTURES } from "@/content/tower-pictures";
import { Cabin } from "./Cabin";
import { To } from "./To";

const LOOK = { "--stars-small": `url(${PICTURES["stars-small"].src})`, "--stars-big": `url(${PICTURES["stars-big"].src})` } as React.CSSProperties;

/** Below the last room one is outside again. The lift waits there, and beside it are the other ways on. */
export function Ending({ title, lift, ways }: { title?: string; lift: Way; ways: readonly Way[] }) {
  return (
    <nav className="ending" aria-label={title ?? "Where to go from here"} style={LOOK}>
      <i className="backdrop" aria-hidden="true" />
      {title && <h2>{title}</h2>}
      <To className="cabin" href={lift.href}>
        <Cabin label={lift.text} />
      </To>
      <ul>
        {ways.map(({ text, href, note }) => (
          <li key={href}>
            <To href={href}>{text}</To>
            {note && <small>{note}</small>}
          </li>
        ))}
      </ul>
    </nav>
  );
}
