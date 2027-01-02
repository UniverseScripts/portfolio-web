import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { CabinStar } from "@/components/tower/Cabin";
import { Ending } from "@/components/tower/Ending";
import { Page } from "@/components/tower/Page";
import { To } from "@/components/tower/To";
import { ABOUT, HOME } from "@/content/addresses";
import { backToLift, floorName } from "@/content/project-rooms";
import { allProjects, projectsById } from "@/content/projects";
import { PICTURES } from "@/content/tower-pictures";
import type { ProjectIdentifier } from "@/content/types";
import { gallery, roomFor } from "@/tower/gallery";
import { WALL } from "@/tower/walls";
import { WORD } from "@/tower/word";
import { Evidence } from "./Evidence";
import "../inside.css";
import "./directory.css";
import "./evidence.css";

const measured = allProjects.filter((p) => p.metrics.length);
const demos = allProjects.flatMap((p) => p.demoUrl ? [{ id: p.id, title: p.title, href: p.demoUrl }] : []);
const alphabetical = [...allProjects].sort((a, b) => a.title.localeCompare(b.title, "en"));
const results = measured.reduce((n, p) => n + p.metrics.length, 0);
const title = "Projects · Yoshio Nomura";
const description = "My projects by floor, with my contribution to each, working demos and the conditions behind every measurement.";
export const metadata: Metadata = { title, description, openGraph: { title, description } };

const sky = {
  "--stars": `url(${PICTURES["stars-small"].src})`,
  "--clouds": `url(${PICTURES.clouds.src})`,
  "--saturn": `url(${PICTURES["far-planet"].src})`,
  "--marble": `url(${PICTURES.marble.src})`,
  "--plaster": `url(${PICTURES.plaster.src})`,
  "--orbs": `url(${PICTURES.planets.src})`,
} as CSSProperties;

function Entry({ id }: { id: ProjectIdentifier }) {
  const p = projectsById[id];
  const view = id === "alodi" ? PICTURES["still-prize"] : PICTURES[`window-${id}`];
  return (
    <li className="entry" data-door={id}>
      <div className="alcove" aria-hidden="true" style={{ "--view": `url(${view.src})` } as CSSProperties}>
        <i />
      </div>
      <div className="inscription">
        <div className="nameplate">
          <h3><To href={p.contentFunnelRoute} id={`entry-${id}`}>{p.title} <span aria-hidden="true">→</span></To></h3>
          <span>{p.period}</span>
        </div>
        <p>{p.oneLine}</p>
        <p className="credit">{p.role}{p.pyriumTeam && <span className="affiliation"><span className="sr">Built with </span>Pyrium</span>}</p>
        {p.metrics.length > 0 && (
          <a className="measures" href={`#results-${id}`}>
            <b>Measured</b>
            <span>{p.metrics.map(({ label }) => <span key={label}>{label}</span>)}</span>
          </a>
        )}
      </div>
    </li>
  );
}

function Directory() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <header className="forecourt">
        <h1 id="work-heading">Projects</h1>
        <nav aria-label="On this page">
          <a href="#measured">{results} results</a>
          <a href="#demos">{demos.length} demos</a>
          <a href="#idea">Film &amp; diagram</a>
        </nav>
        <details className="finder">
          <summary>Find by name</summary>
          <ul>
            {alphabetical.map(({ id, title }) => (
              <li key={id}>
                <a href={`#entry-${id}`} aria-label={`${title}, jump to list entry`}>{title}</a>
              </li>
            ))}
          </ul>
        </details>
      </header>
      <div className="stops" data-t="stops">
        <div className="guideway" aria-hidden="true">
          <div className="carriage" data-t="carriage"><CabinStar /></div>
        </div>
        {gallery.map((doors) => {
          const level = roomFor(doors[0]);
          const name = floorName(level);
          const planet = WORD[level - 1];
          return (
            <section className="storey" key={name} aria-labelledby={`group-${level}`} style={{ "--alcove": WALL[level].d } as CSSProperties}>
              <h2 id={`group-${level}`}>
                <To href={backToLift(level)}>
                  {planet && (
                    <span aria-hidden="true" className="orb" style={{ backgroundPositionX: `${(100 * (level - 1)) / (WORD.length - 1)}%` }}>
                      {planet.latin}
                    </span>
                  )}
                  {name}<span className="sr"> in the lift</span>
                </To>
              </h2>
              <ul>{doors.map((id) => <Entry key={id} id={id} />)}</ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function Demos() {
  return (
    <section id="demos" aria-labelledby="demos-title">
      <div>
        <h2 id="demos-title">Working demos</h2>
        <p>Ignis and The Lantern run on free servers that take about a minute to wake on a first visit.</p>
      </div>
      <ul>
        {demos.map(({ id, href, title }) => (
          <li key={id}>
            <To href={href} rel="noopener">
              <span>{title}{id === "lexvi" && <small> · prepared examples</small>}<span className="sr"> demo</span></span>
              <span aria-hidden="true">↗</span>
            </To>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ProjectsPage() {
  return (
    <Page className="catalogue" at="projects" style={sky}>
      <Directory />
      <Evidence projects={measured} />
      <Demos />
      <Ending
        lift={{ text: "Back to the lift", href: HOME }}
        ways={[{ text: "All projects", href: "#work" }, { text: "About me", href: ABOUT }]}
      />
    </Page>
  );
}
