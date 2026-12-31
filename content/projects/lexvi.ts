import { ProjectSchema } from "../types";

/*
 * Truth file §11.31. Not a Pyrium project, so no `pyriumTeam`. The first agent and its checks are
 * Tuan Anh Pham's, the idea and the law data Dũng's. The README's "0/20 outdated citations" holds by
 * construction, so it is not a result and stays off the page. The demo answers with prepared
 * examples, which the page says.
 */
export const lexvi: ProjectSchema = {
  id: "lexvi",
  title: "LexVi",
  domain: "Vietnamese tax questions, answered with the rule that applied on the date asked",
  group: "retrieval-agents",
  role: "Team of 3 — web app, backend fixes, usage limits, deployment and film",
  period: "November 2026",
  venue: "Meta Global AI Developer Hackathon",
  repoUrl: "https://github.com/EigenKai/lexvi",
  demoUrl: "https://lexvi.vercel.app",
  stack: ["Python", "FastAPI", "Meta Muse Spark", "Next.js 16", "React 19", "Tailwind CSS 4", "Vercel", "Render"],
  metrics: [
    {
      label: "Cited the expected legal basis",
      value: "20 of 20 questions",
      condition: "Plain retrieval with the same model: 14 of 20. One run on 4 Nov 2026, on a set the team wrote, 11 of its 20 questions being date traps. Checks the cited article, not the whole answer.",
    },
    {
      label: "Median time per question",
      value: "30.6 s",
      condition: "Same run. Plain retrieval with the same model: 8.4 s.",
    },
  ],
  architecturePattern: "The model proposes citations; code refuses the ones not in force",
  contentFunnelRoute: "/projects/lexvi/",
  gumroadProductId: null,
  oneLine: "Answers tax questions for household businesses, citing the provision in force on the date asked.",
  summary: "An assistant for Vietnamese household businesses, developed by a team of three for the Meta Global AI Developer Hackathon. Vietnam's tax rules for them changed in 2026, and a plain search finds the old clause as easily as the new one. LexVi cites the provision that applied on the date asked and follows the documents that amended it. It gives information with citations, not tax advice.",
  architectureDetail: "Every provision carries the dates it was in force and the documents that amend, replace or repeal it. The model picks one tool per turn: read the business profile, search, read the full text, trace amendments, submit. The submit step refuses a citation that was not in force on the date or a quote that is not word for word, and after three refusals the answer goes out marked for an accountant to confirm. Yoshio built the web app with text, voice and photo input, fixed the backend after testing, added the per-visitor limits and daily spending cap, deployed it, and made the film; the first agent and its checks are Tuan Anh Pham's, and the idea and the law data Dũng's. The public demo answers with prepared examples and labels them as such.",
};
