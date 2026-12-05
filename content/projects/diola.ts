import { ProjectSchema } from "../types";

/*
 * Truth file §11.28. A programme entry, never a customer: Nestlé ran the programme, it is not a
 * client or a pilot. Not shortlisted (Yoshio, 5 Dec 2026), so there is no `result` — and, per
 * rule 8, no line saying so. Every lift, buy-rate and VND figure is simulated, so none appears
 * here; the film narrates them, which is why it is linked out with a "simulated data" label.
 * Alodi is credited only as an award on Nestlé-facing material, so this file never says
 * "built on Alodi". The repo is private: no repoUrl.
 */
export const diola: ProjectSchema = {
  id: "diola",
  title: "Diola",
  domain: "Turning free product samples into buyers, one next-best action at a time",
  group: "retrieval-agents",
  role: "Team of 3 — project manager; developed the web app, live demo and deployment",
  period: "November 2026",
  venue: "Nestlé Vietnam AI Reinvention programme (BeyondPilot) · use case CMS-2",
  demoUrl: "https://diola-nestle.vercel.app",
  film: {
    poster: "/static/projects/diola/poster.webp",
    posterAlt: "The Diola wordmark over the line “The trial-to-buyer growth engine”.",
    url: "https://youtu.be/E2G3JO5fNEo",
    label: "Watch the film on YouTube · simulated data",
  },
  pyriumTeam: true,
  stack: ["Python", "FastAPI", "SQLAlchemy", "SQLite", "OpenAI", "Next.js 16", "Tailwind CSS 4", "Render", "Vercel"],
  metrics: [],
  architecturePattern: "The model extracts; a policy decides; a law gate checks every action first",
  contentFunnelRoute: "/projects/diola/",
  gumroadProductId: null,
  oneLine: "A next-best action for every sampled trialist, and a never-contacted group that shows what the outreach added.",
  summary: "Pyrium's entry to Nestlé Vietnam's AI Reinvention programme, developed by a team of three. Nestlé gives free samples to consumers, and today every trialist gets the same path: trial, survey, coupon. Diola replaces it with a next-best action per trialist — what to send, when, and on which channel — and keeps a group that is never contacted, so the buyers the outreach added are counted rather than assumed.",
  architectureDetail: "A trialist scans a QR code at the sampling point and gives consent per purpose. A chat labelled as AI asks how the sample went, and the model turns the replies into fields — liked it, intends to buy, where to buy, objection — each with a confidence score; only fields at 0.85 or above apply automatically, and the rest go to a person. A next-best-action policy picks the offer, timing and channel, and a law gate checks every action first: consent, permitted advertising hours, the [QC] label, and no promotion of infant formula. A coupon redemption or receipt scan closes the loop, and the never-contacted holdout measures the difference. The public demo runs on synthetic data. Yoshio managed the project and developed the web app, the live demo and the deployment; the law gate, policy and lift ledger are Tuong's backend, and the law research is Quan Ton's.",
};
