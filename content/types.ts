export type ProjectIdentifier =
  | "pulsemind"
  | "weatherise"
  | "vora"
  | "roomie"
  | "develarper"
  | "architecturelab"
  | "agentrisk-daas"
  | "local-rag-api"
  | "llmops"
  | "ignis"
  | "lantern"
  | "alodi"
  | "diola"
  | "weat";
export type CertificationIdentifier =
  | "nvidia-ai-open-hackathon"
  | "vercel-nextjs-approuter"
  | "deeplearning-ai-genai-llm"
  | "aws-cloud-practitioner"
  | "uts-dean-list-2026"
  | "gdgoc-national-hackathon-2026"
  | "flyrank-backend-ai-engineering"
  | "flyrank-ai-fluency";

/**
 * A published measurement.
 *
 * `condition` is REQUIRED, and stays required. Truth file rule 9.1: a number without
 * its measurement conditions is not a number. Keeping this non-optional is what makes
 * an unconditioned figure a compile error rather than something a reviewer has to catch.
 */
export interface Metric {
  label: string;
  value: string;
  condition: string;
}

/**
 * What a project does, not how good it is. The old "Tier 1 / Tier 2" split was a
 * self-assessment; groups are neutral descriptions, and the first one is the thesis.
 * Every group needs a heading in `projectGroups` (content/projects/groups.ts) — a group
 * without one is a compile error.
 */
export type ProjectGroup = "gated-inference" | "retrieval-agents" | "services-data";

export interface ProjectGroupInfo {
  heading: string;
  description: string;
  order: number;
}

export interface ProjectSchema {
  id: ProjectIdentifier;
  title: string;
  domain: string;
  group: ProjectGroup;
  /** Attribution and role together — they are not separable. Truth file 9.3 / 11.6. */
  role: string;
  period: string;
  /** The hackathon or programme this was built for, where there is one. */
  venue?: string;
  /**
   * A placement announced by the organisers, copied from that announcement. Never a
   * self-assessment, and never a figure — figures belong in `metrics`, with conditions.
   */
  result?: string;
  /** Public source repository, checked to resolve before it is added. */
  repoUrl?: string;
  /** A working demo that loads in a browser today. Only projects with one may get a showcase. */
  demoUrl?: string;
  /** A public site whose app needs a login. Linked, but never counted as a working demo. */
  siteUrl?: string;
  /** The project's own film: a poster on the page, and at most a labelled link out (§11.28). */
  film?: ProjectFilm;
  /** Built by the three people who are Pyrium (truth file §11.25.1). Renders the red dot. */
  pyriumTeam?: true;
  stack: string[];
  /** Zero entries is a correct state: it means nothing on this project was measured. */
  metrics: Metric[];
  architecturePattern: string;
  mcpIntegration?: string;
  contentFunnelRoute: `/projects/${ProjectIdentifier}/`;
  gumroadProductId: string | null;
  /** One sentence for the homepage index. A condensation of `summary` — never a new claim. */
  oneLine: string;
  summary: string;
  architectureDetail: string;
}

/**
 * A project's own film (truth file §11.28). Films are linked out, never embedded: the films made
 * for Pyrium's entries narrate demo and simulated figures, which rule 3 keeps off this site. So
 * the poster always shows, and a link exists only with a label that says the data is simulated —
 * the label's type makes a link without "simulated data" a compile error, not a review miss.
 * The poster is the project's own brand still; its colours never become site tokens (rule 11).
 */
export type ProjectFilm = {
  /** Path under /static/projects/<id>/. */
  poster: string;
  posterAlt: string;
} & (
  | { url?: undefined; label?: undefined }
  | { url: string; label: `${string}simulated data${string}` }
);

/**
 * One line of a narrated showcase. A line that states a figure must name the `Metric` it
 * comes from (project + label). The film shows that metric's value AND condition on screen
 * from content, and the build fails if the spoken words do not say the same number
 * (`spokenNumbersMatch` in content/showcases/spoken.ts, enforced in ThesisShowcase) — so a
 * figure can never enter a video without its condition, or drift from the page (§11.25.7).
 */
export interface ShowcaseLine {
  scene: string;
  text: string;
  metric?: { project: ProjectIdentifier; label: string };
}

export interface ShowcaseSchema {
  id: string;
  title: string;
  /** Who wrote the words, and whether they have been approved for audio. */
  status: "draft" | "approved";
  lines: ShowcaseLine[];
}

/**
 * An affiliation that is not employment. `status` is REQUIRED for the same reason
 * `Metric.condition` is: Pyrium is "in development, not incorporated" (truth file §11.25.1),
 * and a qualifier that is optional is a qualifier that eventually goes missing.
 */
export interface AffiliationSchema {
  name: string;
  role: string;
  period: string;
  status: string;
  description: string;
  url: string;
  members: string[];
}

export interface ProductSchema {
  id: string;
  title: string;
  url: string;
  targetCaseStudyId: ProjectIdentifier;
  description: string;
}

/**
 * What a credential actually is. A course completion, a programme completion, a
 * competitive placement, an attendance certificate and an academic honour are five
 * different things and must never render identically. Attending an event is not a result
 * from it, and finishing an internship programme is not finishing a course. Truth file
 * 7 / 9.2 / 11.19.
 */
export type CredentialKind = "placement" | "attendance" | "completion" | "foundational" | "programme" | "honour";

export interface CertificationSchema {
  id: CertificationIdentifier;
  title: string;
  authority: string;
  date: string; // YYYY-MM-DD — enforces chronological sorting as a string
  kind: CredentialKind;
  /** The claimable substance, where the title alone under- or over-states it. */
  note?: string;
  verificationUrl?: string;
}

/*
 * The /learning/ record for UTS 43030 Assessment Task 3 (truth file §11.29). Branch
 * `subject/43030` only. The plan has exactly four goals of exactly five steps, numbered in
 * order: tuples of literal-numbered entries, so a missing, extra or misnumbered step is a
 * compile error. A status outside the union is a compile error. Hours are effort, never a
 * `Metric`, and an effort row without its basis is a claim rather than a record, so `basis`
 * is required for the same reason `Metric.condition` is.
 */
export type StepStatus = "done" | "partial" | "not-done";

export interface EvidenceLink {
  label: string;
  href: string;
  kind: "credential" | "project" | "image" | "external";
}

export interface LearningStep<N extends 1 | 2 | 3 | 4 | 5 = 1 | 2 | 3 | 4 | 5> {
  n: N;
  /** Verbatim from the submitted plan (Assessment Task 1). */
  planned: string;
  due: string;
  plannedHours: number;
  status: StepStatus;
  evidence?: EvidenceLink[];
  note?: string;
}

export interface LearningGoal<G extends 1 | 2 | 3 | 4 = 1 | 2 | 3 | 4> {
  id: G;
  title: string;
  plannedHours: number;
  /** The plan's target, stated as planned. Never rendered as reached. */
  target: string;
  steps: [LearningStep<1>, LearningStep<2>, LearningStep<3>, LearningStep<4>, LearningStep<5>];
  instead: { text: string; links?: EvidenceLink[] }[];
}

export type LearningGoals = [LearningGoal<1>, LearningGoal<2>, LearningGoal<3>, LearningGoal<4>];

export interface EffortRow {
  activity: string;
  goals: string;
  hours: number;
  basis: string;
  /** An hour figure still waiting on Yoshio. Rendered as pending; check-built fails while any is set. */
  provisional?: true;
}

export interface EvidenceImage {
  /** Also the anchor: /learning/#evidence-<id>. */
  id: string;
  src: string;
  width: number;
  height: number;
  title: string;
  issuer: string;
  date: string;
  alt: string;
  caption?: string;
  badge?: { src: string; alt: string };
  goal?: 1 | 2 | 3 | 4;
  links?: EvidenceLink[];
  /** The issuer's own verification page, or nothing (rule 7). */
  verifyUrl?: string;
}

export interface NextGoal {
  goal: string;
  output: string;
  due: string;
  linksTo: string;
}
