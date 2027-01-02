import { PROJECTS } from "./addresses";
import { EMAIL, GITHUB, LINKEDIN } from "./contact";
import { allProjects, projectsById } from "./projects";
import { EXAMPLE } from "./tower-facts";
import type { Metric, ProjectIdentifier } from "./types";
import { CRATES } from "@/tower/rooms/crates";

/**
 * The words of the lift. Every claim has to be true of the project it names, as content/projects has it.
 *
 * Numbers have two ways in. A measured one is named by the label of its metric, and the page then shows it with the
 * conditions under which it was measured. One that only the picture needs is an example, and the words have to call it one.
 */
interface Words {
  /** two lines, at most eight words together */
  title: readonly [string, string];
  text: string;
  /** who made it and when, in small print */
  made?: string;
  myth: string;
  /** what the picture shows, for everybody who can't see it */
  picture: string;
}
interface OfOneProject extends Words {
  project: ProjectIdentifier;
  made: string;
  /** the label of a metric of this project */
  measured?: string;
}
interface WithExample extends OfOneProject {
  measured?: never;
  example: true;
  made: `${string}example${string}`;
  picture: `${string}example${string}`;
}
export interface Way {
  text: string;
  href: string;
  /** in small letters below it */
  note?: string;
}
interface OfMany extends Words {
  ways: readonly Way[];
}
export interface Floor {
  /** the address of the floor on the page */
  id: string;
  words: (OfOneProject & { example?: never }) | WithExample | OfMany;
}

/** Stops the build when a floor names a number that its project doesn't have. */
export function measured(project: ProjectIdentifier, label: string): Metric {
  const metric = projectsById[project].metrics.find((one) => one.label === label);
  if (!metric) throw new Error(`content/tower.ts: "${project}" has no metric "${label}".`);
  return metric;
}

export const ALL: Way = { text: `All ${allProjects.length} projects`, href: PROJECTS };

/** From the top down, in the order of the letters in tower/word.ts. */
export const floors = [
  {
    id: "architecture",
    words: {
      project: "architecturelab",
      title: ["Drawn before", "it’s built."],
      text: "In ArchitectureLab a person and an agent look at the same live model of a system. The agent can suggest a change. Only the person can apply it.",
      made: "Team of 3. My part: scaffold, WebMCP adapter and deployment.",
      myth: "Daedalus built the labyrinth. His wings hang here.",
      picture: "A drawing board in a blue room, with the plan of a labyrinth beside it. Above it hangs a pair of wings made of feathers and bronze.",
    },
  },
  {
    id: "services",
    words: {
      project: "llmops",
      title: ["They roll out", "on their own."],
      text: "llmops runs its own small language model on one machine, behind a proxy and a rate limit, with a database and a dashboard. One Docker Compose file starts all seven services.",
      made: "Solo, March 2026.",
      myth: "Hephaestus built tripods that drove to the gods by themselves. Iliad, book\u00a018.",
      picture: `Seven golden tripods on wheels stand in a forge, all on one bar of power. Each carries a crate with the name of a service: ${CRATES.map(([name]) => name).join(", ")}.`,
    },
  },
  {
    id: "traffic",
    words: {
      project: "develarper",
      title: ["Easy ones", "turn left."],
      text: "In Develarper a small local model answers what it can and sends the harder tasks to a big one in the cloud.",
      measured: "Correct tier routing",
      made: "Team of 4, July 2026. My part: LLMOps.",
      myth: "Hermes carried the messages. His pillars stood at crossroads.",
      picture:
        "Letters run through glass tubes to a switch that wears the winged cap of Hermes. It sends the easy ones left to a small local model and the hard ones right to a big model in the cloud.",
    },
  },
  {
    id: "evidence",
    words: {
      project: "shiftlock",
      title: ["Weighed,", "not guessed."],
      text: "Before you switch AI models, shiftlock replays your app’s own requests on the old one and the new one. Code gives the verdict, and with fewer than 20 requests it says “inconclusive”.",
      example: true,
      made: "Solo, October 2026, early alpha. The scales show an example.",
      myth: "Zeus weighed fates on golden scales. Iliad, book\u00a022.",
      picture: `Golden scales with an example: on the old model ${EXAMPLE.before} of ${EXAMPLE.of} requests pass, on the new one ${EXAMPLE.after} of ${EXAMPLE.of}. The hand points to no-go.`,
    },
  },
  {
    id: "retrieval",
    words: {
      project: "lexvi",
      title: ["Follow", "the thread."],
      text: "LexVi answers Vietnamese tax questions by the rules of the day you ask about.",
      measured: "Cited the expected legal basis",
      made: "Team of 3. My part: web app, backend fixes, deployment.",
      myth: "Ariadne’s ball of thread, a “clew”, gave us “clue”.",
      picture:
        "A golden thread runs from its ball through a cabinet full of drawers. Two of the laws that it passes are stamped old. The one at its end is stamped in force.",
    },
  },
  {
    id: "inference",
    words: {
      project: "pulsemind",
      title: ["Don’t wake", "the oracle."],
      text: "In Pulsemind, a research prototype for intensive care, a small classifier scores every reading. The language model only wakes up when something looks wrong.",
      measured: "Score per reading",
      made: "Team project, since May 2026. My part: full-stack AI engineer.",
      myth: "Delphi’s oracle spoke on one day a month.",
      picture:
        "A temple in Delphi. In front of it a strip of readings runs through a small classifier. One reading looks wrong, and the doors of the temple open: behind them a wall of lamps lights up.",
    },
  },
  {
    id: "operations",
    words: {
      title: ["Somebody", "walks the rounds."],
      text: "I set up the automatic checks in these five projects. On every pull request they lint, test or build the code.",
      made: "GitHub Actions, since October 2026. Four are team projects; the checks are mine.",
      ways: [ALL],
      myth: "Talos, the bronze guard, circled Crete three times a day.",
      picture:
        "Talos, a bronze helmet with shining eyes, rides on a rail past five doors: Pyrium, Alodi, Diola, Weat and shiftlock. Every door that he has passed is open, and its lamp is lit.",
    },
  },
  {
    id: "hello",
    words: {
      title: ["You’ve reached", "the middle."],
      text: "That’s me. I’m an AI student in Ho Chi Minh City, and I like building the part that nobody sees.",
      ways: [
        { text: "Email me", href: `mailto:${EMAIL}`, note: EMAIL },
        ALL,
        { text: "GitHub", href: GITHUB },
        { text: "LinkedIn", href: LINKEDIN },
        { text: "CV (PDF)", href: "/cv.pdf" },
      ],
      myth: "In the middle of the labyrinth lived Asterios, “the starry one”. Most people know him as the Minotaur.",
      picture: "A labyrinth cut into a round slab of marble. A golden thread runs the whole way to the middle, and there stands a star.",
    },
  },
] as const satisfies readonly Floor[];

interface First {
  title: string;
  /** two lines on a wide screen */
  text: readonly [string, string];
  start: readonly ProjectIdentifier[];
  prize: { project: ProjectIdentifier; place: string; event: string; made: string; myth: readonly string[] };
}
export const first: First = {
  title: "Every star has a system.",
  text: [
    "I’m Yoshio Nomura, alias Asterios, an undergraduate AI student at UTS and co-founder of Pyrium.",
    "I like the part behind the screen: systems, architecture and DevOps, with some AI.",
  ],
  start: ["shiftlock", "llmops", "architecturelab", "lexvi"],
  prize: {
    project: "alodi",
    place: "3rd place",
    event: "Sea × OpenAI Regional Codex Hackathon – Vietnam",
    made: "Team of 4. My part: team lead, demo script and pitch.",
    myth: ["In the Iliad, third prize is a cauldron", "that holds four measures.", "There were four of us."],
  },
};
