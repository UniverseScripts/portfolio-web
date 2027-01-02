import type { ProjectSchema } from "@/content/types";
import { backToLift, floorName, pictures } from "@/content/project-rooms";
import { first, floors } from "@/content/tower";
import { PICTURES } from "@/content/tower-pictures";
import { isExhibit, type Level } from "@/tower/gallery";
import { isRight } from "@/tower/places";
import { Cabin } from "./Cabin";
import { FloorArt } from "./FloorArt";
import { Picture } from "./Picture";
import { To } from "./To";

function Prize() {
  const still = PICTURES["still-prize"];
  return (
    <div className="summit">
      <div className="parapet">
        <Picture wide={["roof", "roof-large"]} phone="roof-phone" alt="" now />
      </div>
      <figure className="cauldron">
        <div className="bronze" role="img" aria-label="A bronze cauldron on a marble plinth. Four sparks light its bands.">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="rest" src={still.src} width={still.width} height={still.height} alt="" loading="lazy" />
          <canvas className="moving" data-t="moving" data-room="prize" data-wide={280} data-sheet={PICTURES.prize.src} aria-hidden="true" />
        </div>
        <figcaption>{first.prize.myth.join(" ")}</figcaption>
      </figure>
      <Return level={0} />
    </div>
  );
}

function Return({ level }: { level: Level }) {
  return (
    <To className="return cabin" href={backToLift(level)}>
      <Cabin label="Back to the lift" />
    </To>
  );
}

function HallText({ project: p, level }: { project: ProjectSchema; level: Level }) {
  const words = p.title.split(/(?<=[a-z])(?=[A-Z])/);
  return (
    <div className="hall">
      <div className="words">
        <p className="floor-name">{level === 0 ? `Roof · ${first.prize.place}` : `${floorName(level)} floor`}</p>
        <h1 id="project-title" className={p.title.length > 12 ? "long-name" : undefined}>
          {words.map((word, index) => <span key={word}>{index > 0 && <wbr />}{word}</span>)}
        </h1>
        <p className="one-line">{p.oneLine}</p>
        <dl className="who-made">
          <div><dt>Contribution</dt><dd>{p.role}</dd></div>
          <div><dt>When</dt><dd>{p.period}</dd></div>
        </dl>
        {p.pyriumTeam && <p className="team">Built with the Pyrium team</p>}
        <nav aria-label="Project links" className="actions">
          {p.demoUrl && <To href={p.demoUrl}>Demo{p.id === "lexvi" && " · prepared examples"}</To>}
          {p.siteUrl && <To href={p.siteUrl}>Site · sign in</To>}
          {p.repoUrl && <To href={p.repoUrl}>Source</To>}
          {p.metrics.length > 0 ? <To href="#evaluation">Evaluation</To> : <To href="#what-heading">Read more</To>}
        </nav>
        {p.id === "shiftlock" && <p className="example">The scales show an example.</p>}
      </div>
    </div>
  );
}

/** The landing stays in register with the lift, but here the cabin is a return link and the room is lit on arrival. */
export function ProjectHall({ project, level }: { project: ProjectSchema; level: Level }) {
  const floor = floors[level - 1];
  const exhibit = isExhibit(project.id) ? project.id : undefined;
  return (
    <div className="landing">
      <header className={`floor ${level === 0 ? "rooftop" : isRight(level) ? "right" : "left"}`} data-t="scene">
        {level === 0 ? <Prize /> : (
          <FloorArt
            n={level}
            picture={exhibit ? pictures[exhibit] : floor.words.picture}
            room={exhibit ?? floor.id}
            exhibit={exhibit}
          />
        )}
        {level !== 0 && <Return level={level} />}
        <HallText project={project} level={level} />
      </header>
    </div>
  );
}
