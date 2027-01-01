import { EMAIL } from "@/content/contact";
import { sources } from "@/content/sources";
import { PICTURES } from "@/content/tower-pictures";
import { STONES } from "@/tower/places";
import { PauseIcon } from "./PauseIcon";
import { Opener, Plate } from "./Plate";
import { Year } from "./Year";

const BUILT = new Date().getFullYear();
const LOOK = {
  "--stones": STONES.slice(1, -1)
    .map((width) => `${width}fr`)
    .join(" "),
  "--marble": `url(${PICTURES.marble.src})`,
} as React.CSSProperties;

/**
 * The last row of stones. In the tower they are painted, and only the words stand here; on smaller screens the page builds
 * the stones itself.
 */
export function Footer() {
  return (
    <footer className="foot" style={LOOK}>
      <div className="row">
        <p>
          © <Year built={BUILT} /> Yoshio Nomura
        </p>
        <p>Ho Chi Minh City</p>
        <i className="star" aria-hidden="true">
          <svg viewBox="-20 -20 40 40">
            <path fill="#6e4a33" d="M0-19 2.2-5.3 8-8 5.3-2.2 19 0 5.3 2.2 8 8 2.2 5.3 0 19-2.2 5.3-8 8-5.3 2.2-19 0-5.3-2.2-8-8-2.2-5.3z" />
            <path fill="#a98562" d="M0-19V0l-2.2-5.3zM19 0H0l5.3-2.2zM0 19V0l2.2 5.3zM-19 0H0l-5.3 2.2z" />
          </svg>
        </i>
        <p>
          <Opener plate="privacy">Privacy: no cookies</Opener>
        </p>
        <p>
          <Opener plate="sources">Sources</Opener>
        </p>
        <p>
          <button type="button" className="pause" data-t="pause">
            <PauseIcon />
            <span className="bars">Pause motion</span>
            <span className="play">Play motion</span>
          </button>
        </p>
      </div>

      {/* Every sentence has to stay true. Whoever adds a counter, a form, a login, or anything from another computer has to
          change this note first, and has to find out whether visitors must be asked. */}
      <Plate id="privacy" title="No cookies here">
        <p>This site sets no cookies and uses no analytics, so there is nothing to accept.</p>
        <p>
          Your browser keeps copies of the pictures, fonts and code, so that your next visit loads faster. They are the same
          for everybody. Until you close the tab, it also remembers whether the motion is on.
        </p>
        <p>
          The pages come from Vercel, a company in the USA. To deliver them and to fend off attacks, it receives your IP address
          and some facts about your browser. During an attack it may check your browser first and remember the result for an
          hour. <a href="https://vercel.com/legal/privacy-notice">Vercel’s privacy notice</a>
        </p>
        <p>
          If you write to me, I use your email only to answer you. Ask me what I have about you, or to delete it:{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
        <p>Responsible: Yoshio Nomura, Ho Chi Minh City.</p>
        <p className="myth">In Gortyn on Crete, the laws were carved into a wall on the market square.</p>
      </Plate>

      <Plate id="sources" title="Sources">
        <p>Where the figures on this site come from:</p>
        <ul>
          {sources.map(({ label, detail, url }) => (
            <li key={`${label} ${detail}`}>
              <b>{label}</b> {url ? <a href={url}>{detail}</a> : detail}
            </li>
          ))}
        </ul>
      </Plate>
    </footer>
  );
}
