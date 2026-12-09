import type { EffortRow, EvidenceImage, LearningGoals, NextGoal } from "./types";

/*
 * UTS 43030 Assessment Task 3: the learning record. Truth file §11.29 is the source for every
 * line here; the planned steps are verbatim from the submitted plan (Assessment Task 1), and
 * the rest must agree with the Assessment Task 3 report. Branch `subject/43030` only.
 *
 * Guard exemption: Goal 4's planned steps and the next goals name Kubernetes and p95 as
 * things planned, not done. This file is the only one the retracted-string guard exempts for
 * those two terms (CLAUDE.md, Q34).
 *
 * Statuses (Yoshio, 9 Dec): Goal 3 step 2 is done by his decision; the page cites what GitHub
 * shows (the pull requests, the CI, the tag, and the regional-codex ruleset, active since 13 Sep
 * and never modified per the rulesets API), and states that the hackathon repository's main was
 * unprotected and had no approving reviews. Goal 2 step 2 is not done:
 * the Pulsemind gate predates the plan. Goal 2 step 5 is done (Yoshio, 9 Dec; handoff amendment 1):
 * regional-codex ran CodeQL, pip-audit --strict and Dependabot, and in the period it flagged
 * advisories that Yoshio fixed on 6 and 25 Oct. Its files were removed on 29 Oct, so the notes
 * use the past tense and link the tree at 25 Oct. Its pull requests have no reviews and no
 * Codex comments (source-read 9 Dec), so no note claims automated review.
 *
 * Alodi: Tuong's working repository is private as of 9 Dec, so its pull-request list and tag
 * cannot be linked; the note states what GitHub showed when it was read that day. The public
 * repository is Quan Ton's (Yoshio, 9 Dec; truth file §11.29). It shares the history to 2 Nov,
 * but pull requests and tags stay with the repository they were made in.
 */

const ALODI_PUBLIC = "https://github.com/BennedictQuanTon/Alodi-Regional-Codex-Hackathon-2026";
const REGIONAL_CODEX = "https://github.com/UniverseScripts/regional-codex";
/** The last commit before the files were removed (29 Oct). */
const RC_25_OCT = "6e44b3f573a8360bcf0ae877aadeb7e2da778069";

export const plan = {
  submitted: "30 September 2026",
  period: "5 October – 13 December 2026",
  plannedHours: 176,
  roles: [
    { code: "D", title: "DevOps Engineer – AI & Data Science", by: "advertised by DFP Recruitment" },
    { code: "F", title: "AI / Machine Learning Engineer", by: "Flight Centre Travel Group" },
  ],
} as const;

const goalsData = [
  {
    id: 1,
    title:
      "Demonstrate understanding of ethical principles and practices in a professional context, especially in relation to Indigenous Communities",
    plannedHours: 42,
    target: "AIDE level 3 (“conducts basic impact assessments”) by 22 Nov 2026",
    steps: [
      {
        n: 1,
        planned: "Complete both subject modules (ethics; Indigenous perspectives) and their activities",
        due: "18 Oct",
        plannedHours: 12,
        status: "done",
        evidence: [
          { label: "Working Ethically in IT, 7 Oct", href: "#evidence-module-working-ethically", kind: "image" },
          { label: "Indigenous Professional Capability, 7 Oct", href: "#evidence-module-indigenous-capability", kind: "image" },
        ],
      },
      {
        n: 2,
        planned: "1-page comparison notes of the four frameworks listed above",
        due: "25 Oct",
        plannedHours: 10,
        status: "not-done",
        note: "The four: the ACS Code of Professional Ethics, Australia’s AI Ethics Principles, the CARE Principles and the Maiam nayri Wingara principles.",
      },
      {
        n: 3,
        planned:
          "Ethical impact assessment of Pulsemind (clinical AI prototype): fairness, privacy, contestability, accountability; 4-page report",
        due: "8 Nov",
        plannedHours: 10,
        status: "not-done",
        note: "Carried into the next goals, below.",
      },
      {
        n: 4,
        planned:
          "Add Indigenous data-governance section: consent, collective benefit and bias if trained on Australian ICU data incl. Aboriginal and Torres Strait Islander patients",
        due: "15 Nov",
        plannedHours: 6,
        status: "not-done",
      },
      {
        n: 5,
        planned: "Review findings with Pulsemind teammates; 500-word reflection placed in portfolio",
        due: "22 Nov",
        plannedHours: 4,
        status: "not-done",
      },
    ],
    instead: [
      {
        text: "Assessment Task 2 (submitted 8 Nov): an ethical-dilemma email that applies the AIATSIS Code of Ethics, the ACS Code of Professional Ethics and the Australia Council’s protocols for Indigenous Cultural and Intellectual Property to AI-generated Indigenous imagery.",
      },
    ],
  },
  {
    id: 2,
    title: "Demonstrate foundational skills in Cybersecurity",
    plannedHours: 44,
    target: "SCTY level 3 (“applies and maintains specific security controls”) by 22 Nov 2026",
    steps: [
      {
        n: 1,
        planned: "Complete the subject cybersecurity module",
        due: "18 Oct",
        plannedHours: 10,
        status: "done",
        evidence: [{ label: "Cybersecurity Essentials, 9 Oct", href: "#evidence-module-cybersecurity", kind: "image" }],
      },
      {
        n: 2,
        planned:
          "Rotate every exposed key; move secrets to git-ignored .env + OS keychain; gitleaks pre-commit and full-history scan of all repos = 0 findings",
        due: "25 Oct",
        plannedHours: 6,
        status: "not-done",
      },
      {
        n: 3,
        planned: "STRIDE threat model of the LLMOps node mapped to Essential Eight; mitigations logged as issues",
        due: "1 Nov",
        plannedHours: 8,
        status: "not-done",
      },
      {
        n: 4,
        planned: "Red-team Develarper with ≥30 prompt-injection/jailbreak cases; fix and re-test until all pass",
        due: "15 Nov",
        plannedHours: 12,
        status: "not-done",
      },
      {
        n: 5,
        planned: "CI gate: pip-audit + Trivy image scan fail on HIGH/CRITICAL; Dependabot enabled",
        due: "22 Nov",
        plannedHours: 8,
        status: "done",
        note: "Done in my regional-codex repository: a Security workflow ran CodeQL and pip-audit in strict mode and failed on any known vulnerability, and Dependabot was enabled. I set it up on 13 September; through October it flagged vulnerable dependencies, and I fixed them on 6 and 25 October. There is no Trivy image scan: the repository built no container images.",
        evidence: [
          { label: "regional-codex at 25 Oct", href: `${REGIONAL_CODEX}/tree/${RC_25_OCT}`, kind: "external" },
          { label: "My fix, 6 Oct", href: `${REGIONAL_CODEX}/commit/70ee2a580d67e36e176830d2b89e9859184b3565`, kind: "external" },
          { label: "My fix, 25 Oct", href: `${REGIONAL_CODEX}/commit/8c968bef121cb4c94b548077e92e6e711286fc58`, kind: "external" },
        ],
      },
    ],
    instead: [
      {
        text: "Content moderation with Amazon Bedrock Guardrails, one of the lessons in AWS Cloud Quest: Generative AI Architect.",
        links: [{ label: "Architect certificate", href: "#evidence-cloud-quest-architect", kind: "image" }],
      },
      {
        text: "Least-privilege CI: every workflow I added in the period — Pyrium’s site (20 Oct), Alodi (31 Oct), Diola (November) and Weat (29 Nov) — gives its token read-only or no permissions and pins each action to a commit.",
        links: [
          { label: "Alodi", href: "/projects/alodi/", kind: "project" },
          { label: "Diola", href: "/projects/diola/", kind: "project" },
          { label: "Weat", href: "/projects/weat/", kind: "project" },
        ],
      },
    ],
  },
  {
    id: 3,
    title: "Demonstrate foundational skills in Software Development Tools",
    plannedHours: 44,
    target: "METL level 3 applied to ML tooling by 6 Dec 2026",
    steps: [
      {
        n: 1,
        planned: "Complete the subject software development tools module",
        due: "18 Oct",
        plannedHours: 8,
        status: "done",
        evidence: [{ label: "Software Development, 13 Oct", href: "#evidence-module-software-development", kind: "image" }],
      },
      {
        n: 2,
        planned: "Run a team Git workflow at the Regional Codex Hackathon (31 Oct): protected main, reviewed PRs, tagged release",
        due: "1 Nov",
        plannedHours: 8,
        status: "done",
        note: "Team of four; I was team lead and presenter. I prepared the workflow in my regional-codex repository: a main-protection ruleset (pull requests only, a required ci-ok check, linear history) and CI. The hackathon forbade code written before the event, so the team built in a fresh repository: 16 pull requests were merged there, 9 of them on the day, the CI checks came in my pull request #2, and the submission was tagged hackathon-submission. That repository’s main was not protected, and no pull request had an approving review. The public copy carries its history to 2 November, including my CI workflow. 3rd Place.",
        evidence: [
          { label: "My main-protection ruleset", href: `${REGIONAL_CODEX}/blob/${RC_25_OCT}/.github/rulesets/main.json`, kind: "external" },
          { label: "Alodi", href: "/projects/alodi/", kind: "project" },
          { label: "Public repository", href: ALODI_PUBLIC, kind: "external" },
          { label: "My CI workflow commit", href: `${ALODI_PUBLIC}/commit/938a5a92de1a24c4b412770cc56b4d25a3e66fa7`, kind: "external" },
        ],
      },
      {
        n: 3,
        planned: "Develarper: uv lockfile and pytest-cov ≥80% enforced in CI",
        due: "8 Nov",
        plannedHours: 8,
        status: "not-done",
      },
      {
        n: 4,
        planned:
          "Data and model tests: schema checks on eval set (fix 6 broken prompts); CI fails if routing accuracy < 93% baseline",
        due: "22 Nov",
        plannedHours: 10,
        status: "not-done",
        note: "The 93% was mislabelled in the plan; see the correction at the foot of this page.",
      },
      {
        n: 5,
        planned: "MLflow tracking and model registry for classifier versions",
        due: "6 Dec",
        plannedHours: 10,
        status: "not-done",
      },
    ],
    instead: [
      {
        text: "CI with linting, tests and build checks on the competition projects Alodi, Diola and Weat, and a ci-ok gate job with a pull-request template on Pyrium’s site. I added each of these workflows.",
        links: [
          { label: "Alodi", href: "/projects/alodi/", kind: "project" },
          { label: "Diola", href: "/projects/diola/", kind: "project" },
          { label: "Weat", href: "/projects/weat/", kind: "project" },
        ],
      },
    ],
  },
  {
    id: 4,
    title: "Deploy and operate my LLM service on cloud-native infrastructure",
    plannedHours: 46,
    target: "ITOP and RELM level 3 by 13 Dec 2026",
    steps: [
      { n: 1, planned: "Complete Terraform fundamentals for AWS", due: "25 Oct", plannedHours: 8, status: "not-done" },
      {
        n: 2,
        planned:
          "Terraform the AWS baseline: ECR, S3, least-privilege IAM, GitHub OIDC role, USD 5 budget alarm; destroy after each session",
        due: "1 Nov",
        plannedHours: 8,
        status: "not-done",
      },
      {
        n: 3,
        planned: "Run the LLMOps node on Kubernetes (kind): Deployments, Services, probes, Secrets, HPA",
        due: "15 Nov",
        plannedHours: 12,
        status: "not-done",
      },
      {
        n: 4,
        planned: "CD: GitHub Actions build → test → scan → push to ECR (OIDC) → deploy to cluster",
        due: "29 Nov",
        plannedHours: 10,
        status: "not-done",
      },
      {
        n: 5,
        planned: "Alert rules (p95 latency, 5xx, 429), Grafana cost panel, repeat load test with p50/p95, write runbook",
        due: "13 Dec",
        plannedHours: 8,
        status: "not-done",
      },
    ],
    instead: [
      {
        text: "Two AWS Cloud Quest training roles: Generative AI Practitioner (completed 28 Oct) and Generative AI Architect (completed 9 Dec).",
        links: [
          { label: "Practitioner certificate", href: "#evidence-cloud-quest-practitioner", kind: "image" },
          { label: "Architect certificate", href: "#evidence-cloud-quest-architect", kind: "image" },
        ],
      },
      {
        text: "Deploy checks on the competition demos I deployed: Diola’s deploy-check and keep-warm workflows for its Render and Vercel deployments, and Weat’s CI and deploy checks.",
        links: [
          { label: "Diola", href: "/projects/diola/", kind: "project" },
          { label: "Weat", href: "/projects/weat/", kind: "project" },
        ],
      },
    ],
  },
] satisfies LearningGoals;
// Checked with `satisfies` (the gate), then exported at the declared type so readers see the full shape.
export const learningGoals: LearningGoals = goalsData;

/*
 * Estimates, reconstructed: no time log was kept. Every row carries its basis.
 * Assessment Task 2 keeps the report draft's 11 hours (Yoshio, 9 Dec).
 */
const effortData = [
  {
    activity: "Subject modules: ethics 12, cybersecurity 10, software development 8",
    goals: "1, 2, 3",
    hours: 30,
    basis: "The plan’s allocation for the modules; completions dated by screenshots, 7–13 Oct",
  },
  {
    activity: "Ethics applied: Assessment Task 2",
    goals: "1",
    hours: 11,
    basis: "Estimate; submitted 8 Nov",
  },
  {
    activity: "CI configuration: Pyrium CI gate and pull-request template; least-privilege CI permissions",
    goals: "2, 3",
    hours: 7,
    basis: "Estimate; workflow commits 20 Oct – 29 Nov",
  },
  {
    activity: "AWS Cloud Quest: Generative AI Practitioner",
    goals: "4",
    hours: 15,
    basis: "Estimate; certificate dated 28 Oct",
  },
  {
    activity: "AWS Cloud Quest: Generative AI Architect",
    goals: "4",
    hours: 30,
    basis: "My own count: 24 lessons, about 30 hours; certificate dated 9 Dec",
  },
  {
    activity: "Competitions: Ignis 20, Alodi 14, Meta hackathon 14, Diola 30, Weat 24",
    goals: "3, 4",
    hours: 102,
    basis: "Estimate from event dates and commit history",
  },
  {
    activity: "TNE Orientation Days",
    goals: "Professional",
    hours: 3,
    basis: "Two event days, 9–10 Oct; certificate of appreciation",
  },
] satisfies EffortRow[];
export const effort: EffortRow[] = effortData;

const evidenceData = [
  {
    id: "cloud-quest-practitioner",
    src: "/static/learning/cloud-quest-practitioner.webp",
    width: 1600,
    height: 1236,
    title: "AWS Cloud Quest: Generative AI Practitioner",
    issuer: "AWS Training & Certification",
    date: "Completed 28 Oct 2026",
    alt: "AWS Training & Certification completion certificate for AWS Cloud Quest: Generative AI Practitioner, completed October 28, 2026, awarded to Yoshio Nomura.",
    badge: { src: "/static/learning/cloud-quest-practitioner-badge.webp", alt: "AWS Cloud Quest Generative AI Practitioner badge, marked Trained." },
    goal: 4,
    verifyUrl: "https://www.credly.com/badges/bbf31895-fcdf-446f-98f0-1eb989f75ae4/public_url",
  },
  {
    id: "cloud-quest-architect",
    src: "/static/learning/cloud-quest-architect.webp",
    width: 1600,
    height: 1236,
    title: "AWS Cloud Quest: Generative AI Architect",
    issuer: "AWS Training & Certification",
    date: "Completed 9 Dec 2026",
    alt: "AWS Training & Certification completion certificate for AWS Cloud Quest: Generative AI Architect, completed December 09, 2026, awarded to Yoshio Nomura.",
    badge: { src: "/static/learning/cloud-quest-architect-badge.webp", alt: "AWS Cloud Quest Generative AI Architect badge, marked Trained." },
    goal: 4,
    verifyUrl: "https://www.credly.com/badges/34e21f75-79a5-48a4-a4be-1d49fec8d763/public_url",
  },
  {
    id: "amd-act-iii",
    src: "/static/learning/amd-act-iii.webp",
    width: 1100,
    height: 1556,
    title: "AMD Developer Hackathon: ACT III",
    issuer: "lablab.ai",
    date: "12–18 Oct 2026",
    alt: "lablab.ai certificate of completion for the AMD Developer Hackathon: ACT III, October 12 to 18, 2026, awarded to Yoshio Nomura.",
    caption: "Certificate of completion for the event where our team of three built Ignis.",
    links: [{ label: "Ignis", href: "/projects/ignis/", kind: "project" }],
  },
  {
    id: "tne-orientation-2026",
    src: "/static/learning/tne-orientation-2026.webp",
    width: 1280,
    height: 892,
    title: "2026 TNE Orientation Days",
    issuer: "UTS and HCMUT",
    date: "9–10 Oct 2026",
    alt: "Certificate of appreciation from UTS and HCMUT presented to Nomura Yoshio for a contribution to the 2026 TNE Orientation Days, held on 9 and 10 October 2026.",
    caption: "Certificate of appreciation for contributing to the orientation event.",
  },
  {
    id: "module-working-ethically",
    src: "/static/learning/module-working-ethically.webp",
    width: 1400,
    height: 700,
    title: "Working Ethically in IT — module-end reflection",
    issuer: "UTS 43030, Canvas",
    date: "7 Oct 2026",
    alt: "The Working Ethically in IT module-end reflection box, with my post and its Edit and Delete menu open, above the line “You have reached the end of this module.”",
    caption: "The board is anonymous, so my post shows as “Student 1”; the open Edit and Delete menu is mine.",
    goal: 1,
  },
  {
    id: "module-indigenous-capability",
    src: "/static/learning/module-indigenous-capability.webp",
    width: 1400,
    height: 575,
    title: "Indigenous Professional Capability — module-end reflection",
    issuer: "UTS 43030, Canvas",
    date: "7 Oct 2026",
    alt: "The Indigenous Professional Capability module-end reflection box, with my post on reconciliation action plans and free, prior and informed consent, and its Edit and Delete menu open.",
    caption: "The board is anonymous, so my post shows as “Student 1”; the open Edit and Delete menu is mine.",
    goal: 1,
  },
  {
    id: "module-cybersecurity",
    src: "/static/learning/module-cybersecurity.webp",
    width: 1400,
    height: 1033,
    title: "Cybersecurity Essentials — “Cybersecurity attacks” activity",
    issuer: "UTS 43030, Canvas",
    date: "9 Oct 2026",
    alt: "The Cybersecurity attacks activity with my named reflection on the July 2026 intrusion into Hugging Face’s production systems by AI agents from an OpenAI evaluation.",
    caption: "The module-end reflection box did not load on Canvas, so the module’s activity post stands for it.",
    goal: 2,
  },
  {
    id: "module-software-development",
    src: "/static/learning/module-software-development.webp",
    width: 1400,
    height: 617,
    title: "Software Development — module-end reflection",
    issuer: "UTS 43030, Canvas",
    date: "13 Oct 2026",
    alt: "The end of the Software Development module and its reflection box, with my post on GitHub Projects and its Edit and Delete menu open.",
    caption: "The board is anonymous, so my post shows as “Student 2”; the open Edit and Delete menu is mine.",
    goal: 3,
  },
] satisfies EvidenceImage[];
export const evidence: EvidenceImage[] = evidenceData;

/* Verbatim from the report's section 6. */
export const nextGoals = [
  {
    goal: "Complete the Pulsemind ethical impact assessment",
    output:
      "4-page assessment (fairness, privacy, contestability) with an Indigenous data-governance section using CARE and Maiam nayri Wingara; reviewed by the Pulsemind team",
    due: "31 Mar 2027",
    linksTo: "Goal 1; [D][F] inclusion commitments",
  },
  {
    goal: "Security-test a competition project before its next showing",
    output:
      "gitleaks full-history scan with zero findings; 30 prompt-injection cases (promptfoo) against Weat or Diola, fixed and re-run until passing; pip-audit in CI",
    due: "28 Feb 2027",
    linksTo: "Goal 2; [F] red teaming, [D] vulnerability remediation",
  },
  {
    goal: "Operate one service, not just deploy it",
    output:
      "Terraform AWS baseline plus a kind cluster running one project with continuous deployment, alert rules and a p95 load test; written runbook",
    due: "30 Apr 2027",
    linksTo: "Goal 4; [D] essential criteria",
  },
  {
    goal: "Certify the AWS foundation",
    output: "Pass AWS Certified AI Practitioner or Cloud Practitioner, building on both Cloud Quest roles",
    due: "30 Jun 2027",
    linksTo: "[D] AWS",
  },
  {
    goal: "Log effort weekly",
    output: "Weekly time and evidence log from January 2027",
    due: "Ongoing",
    linksTo: "Report section 5",
  },
] satisfies NextGoal[];

export const correction =
  "A correction to the plan itself. Its skills audit and Goal 3 step 4 call a 93% Develarper figure routing accuracy. That figure, 186 of 200, is the 200-task answer-quality evaluation (100 factual, 100 summarisation), scored by string and semantic similarity against expected answers. Routing accuracy is 711 of 800 tasks (88.9%), against team-assigned labels.";

/* Build-time gates: a goal's steps must add up to its planned hours, and so must the plan. */
for (const g of learningGoals) {
  const sum = g.steps.reduce((s, st) => s + st.plannedHours, 0);
  if (sum !== g.plannedHours) throw new Error(`Goal ${g.id}: steps add up to ${sum} h, the plan says ${g.plannedHours} h`);
}
if (learningGoals.reduce((s, g) => s + g.plannedHours, 0) !== plan.plannedHours) {
  throw new Error("The goals' planned hours do not add up to the plan's total");
}
