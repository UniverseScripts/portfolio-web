import type { CSSProperties } from "react";
import { allCertifications, credentialNoun } from "@/content/certifications";
import { projectsById } from "@/content/projects";
import { first } from "@/content/tower";
import { PICTURES } from "@/content/tower-pictures";
import type { CertificationSchema } from "@/content/types";
import { To } from "./To";

const LOOK = {
  "--school": `url(${PICTURES.school.src})`,
  "--tablet": `url(${PICTURES.tablet.src})`,
  "--binding": `url(${PICTURES.binding.src})`,
} as CSSProperties;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-09-16" → "16 Sep 2026" */
const day = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

interface Row {
  href: string;
  title: string;
  from: string;
  /** What kind of thing it is. Somebody who only took part must never look like somebody who won. */
  kind: string;
  /** YYYY-MM-DD */
  date: string;
}
const row = ({ id, title, authority, kind, date }: CertificationSchema): Row => ({
  href: `/certificates/${id}/`,
  title,
  from: authority,
  kind: credentialNoun[kind],
  date,
});
const learned = new Set<CertificationSchema["kind"]>(["programme", "completion", "foundational"]);
const newestFirst = (rows: Row[]) => rows.sort((a, b) => b.date.localeCompare(a.date));

const COURSES = newestFirst(allCertifications.filter((c) => learned.has(c.kind)).map(row));
const HONOURS = newestFirst([
  ...allCertifications.filter((c) => !learned.has(c.kind)).map(row),
  // there is no certificate for it, so the row leads to the project
  {
    href: projectsById[first.prize.project].contentFunnelRoute,
    title: `3rd place, with ${projectsById[first.prize.project].title}`,
    from: first.prize.event,
    kind: "competitive placement, team of 4",
    date: "2026-10-31",
  },
]);

function Tablet({ id, title, rows, children }: { id: string; title: string; rows: readonly Row[]; children?: React.ReactNode }) {
  return (
    <section className="tablet" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      <ul>
        {rows.map(({ href, title, from, kind, date }) => (
          <li key={href}>
            <To href={href}>
              <b>{title}</b>
              <span>{from}</span>
              <span>
                <i>{kind.charAt(0).toUpperCase() + kind.slice(1)}</i>, <time dateTime={date}>{day(date)}</time>
              </span>
            </To>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}

/** Courses and honours on two wax tablets, in a room where somebody once learned to write on such tablets. */
export function School() {
  const sun = PICTURES["school-sun"];
  return (
    <section className="school" id="certificates" aria-labelledby="school-title" style={LOOK}>
      <i className="backdrop" aria-hidden="true" />
      <div className="intro">
        <h2 id="school-title">Courses, prizes, honours.</h2>
        <p>
          Each row opens the certificate, with a link to the issuer’s own check where there is one. The 3rd place came without a
          certificate, so its row opens the project.
        </p>
        <p className="myth">
          Greek pupils wrote their homework on wax tablets. The shadow is Athena’s: her statue from the Parthenon is lost.
        </p>
      </div>
      <div className="tabula">
        {/* eslint-disable-next-line @next/next/no-img-element -- painted, see scripts/paint */}
        <img
          className="shadow"
          src={sun.src}
          width={sun.width}
          height={sun.height}
          alt="Evening light on the wall of a schoolroom, and in it the shadow of a statue: Athena with helmet, spear and shield. On her hand stands a small winged goddess of victory."
          decoding="async"
          loading="lazy"
        />
        <Tablet id="courses" title="Courses and programmes" rows={COURSES} />
        <Tablet id="honours" title="Competitions and honours" rows={HONOURS}>
          {/* eslint-disable-next-line @next/next/no-img-element -- painted, see scripts/paint */}
          <img className="stylus" src={PICTURES.stylus.src} width={PICTURES.stylus.width} height={PICTURES.stylus.height} alt="" loading="lazy" />
        </Tablet>
      </div>
    </section>
  );
}
