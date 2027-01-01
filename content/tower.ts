import { EXAMPLE } from "./tower-facts";
import type { ProjectIdentifier } from "./types";

/**
 * The words of the lift. Every claim has to be true of the project it names, as content/projects has it. A floor without a
 * project can't be written down, and neither can a floor whose picture shows numbers without saying where they are from:
 * `numbers` is "example" (the words must call it one) or names the metric, whose condition is then shown as well.
 */
interface FloorWords {
  project: ProjectIdentifier;
  /** two lines, at most eight words together */
  title: readonly [string, string];
  text: string;
  /** who made it and when, in small print */
  made: string;
  myth: string;
  /** what the picture shows, for everybody who can't see it */
  picture: string;
}
interface Example extends FloorWords {
  numbers: "example";
  made: `${string}example${string}`;
  picture: `${string}example${string}`;
}
export interface Floor {
  /** the address of the floor on the page */
  id: string;
  /** Not every floor is furnished yet. */
  words?: (FloorWords & { numbers?: never }) | Example;
}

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
  { id: "services" },
  { id: "traffic" },
  {
    id: "evidence",
    words: {
      project: "shiftlock",
      title: ["Weighed,", "not guessed."],
      text: "Before you switch AI models, shiftlock replays your app’s own requests on the old one and the new one. Code gives the verdict, and with fewer than 20 requests it says “inconclusive”.",
      numbers: "example",
      made: "Solo, October 2026, early alpha. The scales show an example.",
      myth: "Zeus weighed fates on golden scales. Iliad, book 22.",
      picture: `Golden scales with an example: on the old model ${EXAMPLE.before} of ${EXAMPLE.of} requests pass, on the new one ${EXAMPLE.after} of ${EXAMPLE.of}. The hand points to no-go.`,
    },
  },
  { id: "retrieval" },
  { id: "inference" },
  { id: "operations" },
  { id: "hello" },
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
