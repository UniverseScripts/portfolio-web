import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allProjects, projectsById, projectsRegistry } from "@/content/projects";
import { backToLift, floorName } from "@/content/project-rooms";
import { PICTURES } from "@/content/tower-pictures";
import { ALL } from "@/content/tower";
import { nextDoor, roomFor } from "@/tower/gallery";
import { WALL } from "@/tower/walls";
import { Cabin } from "@/components/tower/Cabin";
import { Page } from "@/components/tower/Page";
import { ProjectHall } from "@/components/tower/ProjectHall";
import { ProjectRecord } from "@/components/tower/ProjectRecord";
import { To } from "@/components/tower/To";
import "../../inside.css";
import "./project.css";

export function generateStaticParams() {
  return allProjects.map(({ id }) => ({ slug: id }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = projectsRegistry[(await params).slug];
  if (!project) return {};
  const title = `${project.title} · Yoshio Nomura`;
  // These are existing public addresses, even while the lift and About remain previews.
  return { title: { absolute: title }, description: project.summary, openGraph: { title, description: project.summary }, robots: null };
}

export default async function ProjectPage({ params }: PageProps) {
  const project = projectsRegistry[(await params).slug];
  if (!project) notFound();
  const level = roomFor(project.id);
  const next = projectsById[nextDoor(project.id)];
  const nextLevel = roomFor(next.id);
  const style = {
    "--wall": WALL[level].c,
    "--shade": WALL[level].d,
    "--marble": `url(${PICTURES.marble.src})`,
    "--plaster": `url(${PICTURES.plaster.src})`,
    "--stars": `url(${PICTURES["stars-small"].src})`,
  } as CSSProperties;

  return (
    <Page className="project" floor={level} style={style}>
      <article aria-labelledby="project-title">
        <ProjectHall project={project} level={level} />
        <ProjectRecord project={project} />
      </article>
      <nav className="departure" aria-label="More projects">
        <To className="next-project" href={next.contentFunnelRoute}>
          <span>{level === nextLevel ? "Next on this floor" : "Next floor"} · {floorName(nextLevel)}</span>
          <strong>{next.title} <span aria-hidden="true">→</span></strong>
        </To>
        <To className="cabin" href={backToLift(level)}><Cabin label="Back to the lift" /></To>
        <To className="directory" href={ALL.href}>{ALL.text}</To>
      </nav>
    </Page>
  );
}
