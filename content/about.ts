import { pyrium } from "./affiliations";
import { allProjects, projectsById } from "./projects";
import { first } from "./tower";
import type { CertificationIdentifier, ProjectIdentifier, ProjectSchema } from "./types";

/** The words of the About page. Every claim is one that content/projects, content/certifications or content/affiliations has. */
export const who = {
  title: ["Hi, I’m Yoshio.", "I build the cheap decision first."],
  text: "I study Artificial Intelligence at UTS and work from Ho Chi Minh City, on backends and inference: routing, retrieval, and the small model that decides whether a big one is needed. Most of my projects are team work, and every page says which part was mine.",
  facts: [
    ["Studying", "Bachelor of Artificial Intelligence, UTS, expected 2028"],
    ["Level", "Undergraduate / intern"],
    ["Internship", "Backend AI at FlyRank AI, July to September 2026, completed"],
    ["Co-founder", "Pyrium, in development"],
    ["Based in", "Ho Chi Minh City, Vietnam"],
  ],
  myth: "My alias is Asterios, “the starry one”. That was also the name of the Minotaur, who lived in the middle of the labyrinth.",
  picture: "Yoshio Nomura, in the middle of a marble labyrinth. A golden thread runs from the portrait through the whole labyrinth and out of its door.",
} as const;

interface Chapter {
  /** When it began: the chapters go back from the newest beginning to the oldest. */
  began: `${number}-${number}` | `${number}`;
  when: string;
  title: string;
  text: readonly string[];
  more?: { text: string; href: string };
}

/** A contest without its place, its sponsor's use case, or the name of our team. */
const contest = ({ venue = "" }: ProjectSchema) => venue.split(/ · | — /)[0];
const withVenue = allProjects.filter(({ venue }) => venue);
/** From the newest to the oldest. */
const IN_ORDER = [
  "weat",
  "diola",
  "lexvi",
  "alodi",
  "ignis",
  "architecturelab",
  "lantern",
  "develarper",
  "weatherise",
  "roomie",
  "vora",
] as const satisfies readonly ProjectIdentifier[];
{
  const listed = new Set<ProjectIdentifier>(IN_ORDER);
  const wrong = [
    ...withVenue.filter(({ id }) => !listed.has(id)).map(({ id }) => `${id} was built for a contest and is missing`),
    ...IN_ORDER.filter((id) => !projectsById[id].venue).map((id) => `${id} names no contest`),
    ...IN_ORDER.filter((id) => !/\bteam\b/i.test(projectsById[id].role)).map((id) => `${id} isn’t team work`),
  ];
  if (wrong.length) throw new Error(`content/about.ts: ${wrong.join("; ")}.`);
}
export const contests = IN_ORDER.map((id) => {
  const project = projectsById[id];
  return { id, title: project.title, event: contest(project), when: project.period, href: project.contentFunnelRoute };
});
/** What he does without a team, from the newest to the oldest. */
export const solo = (["shiftlock", "agentrisk-daas", "llmops", "local-rag-api"] as const satisfies readonly ProjectIdentifier[]).map((id) => {
  const project = projectsById[id];
  if (project.role !== "Solo") throw new Error(`content/about.ts: ${id} isn’t a solo project.`);
  return project;
});
export { pyrium };
/** The certificates of the internship. */
export const internship = ["flyrank-backend-ai-engineering", "flyrank-ai-fluency"] as const satisfies readonly CertificationIdentifier[];

export const story = {
  title: "Follow the thread back.",
  text: "Newest first.",
  chapters: {
    prize: {
      began: "2026-10",
      when: "31 October 2026",
      title: "3rd place with Alodi",
      text: [
        `${first.prize.event}, with a team of four. I led the team, wrote the demo script and gave the pitch.`,
        "The prize: USD 5,000 in OpenAI API credits for the team, and a year of ChatGPT Pro for each of us.",
      ],
      more: { text: "More about Alodi", href: projectsById.alodi.contentFunnelRoute },
    },
    pyrium: {
      began: "2026-10",
      when: "Since October 2026",
      title: `${pyrium.role} of ${pyrium.name}`,
      text: [pyrium.description, `${pyrium.status}. With ${pyrium.members.join(" and ")}.`],
      more: { text: "Visit Pyrium", href: pyrium.url },
    },
    internship: {
      began: "2026-07",
      when: "1 July – 16 September 2026",
      title: "Backend AI Engineer, internship",
      text: [
        "At FlyRank AI, remote, completed. I finished both tracks, Backend AI Engineering and AI Fluency, and both certificates were issued on 16 September 2026.",
      ],
    },
    contests: {
      began: "2026-04",
      when: "April – December 2026",
      title: `${IN_ORDER.length} projects for contests and programmes`,
      text: ["All of them with a team. Every project page says which part was mine."],
    },
    solo: {
      began: "2026-02",
      when: "Since February 2026",
      title: `${["No", "One", "Two", "Three", "Four", "Five", "Six"][solo.length]} systems of my own`,
      text: [
        "Solo projects, and the place where I learn how a service is run: rate limits, metrics, a source for every answer, and a check before the model changes.",
      ],
    },
    degree: {
      began: "2025",
      when: "Since 2025",
      title: "Bachelor of Artificial Intelligence",
      text: [
        "At the University of Technology Sydney, Faculty of Engineering & IT. I expect to finish in 2028, and in 2026 I was on the Dean’s List.",
      ],
      more: { text: "See the Dean’s List certificate", href: "/certificates/uts-dean-list-2026/" },
    },
  } satisfies Record<string, Chapter>,
  myth: "Theseus followed Ariadne’s thread out of the labyrinth. A ball of thread was once called a “clew”, and that became our word “clue”.",
};
