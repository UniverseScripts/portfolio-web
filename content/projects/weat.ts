import { ProjectSchema } from "../types";

/*
 * Truth file §11.28. Submitted to the MoMo Tech Contest 2026 on 3 Dec; the final is 11 Dec, so
 * there is no `result` until MoMo announces one. The idea and product lead are Tuong's and the
 * interface is Quan Ton's — Yoshio's part is the engineering (Tuong's issue #8), listed from his
 * merged PRs. Demo prices, deals and baskets are not results, so `metrics` is empty. The app needs
 * a login, so the site is `siteUrl`, never `demoUrl`. The repo is private, and the team's film is
 * not public yet: the poster shows without a link.
 */
export const weat: ProjectSchema = {
  id: "weat",
  title: "Weat",
  domain: "A week of meals planned to a grocery budget, priced at the stores nearby",
  group: "retrieval-agents",
  role: "Team of 3 — engineering: budget rules, store search, price sources, voice draft and CI",
  period: "November – December 2026",
  venue: "MoMo Tech Contest 2026 · Ho Chi Minh City",
  siteUrl: "https://weat-ten.vercel.app",
  film: {
    poster: "/static/projects/weat/poster.webp",
    posterAlt: "The Weat logo, a cooking pot with a heart of steam, over the line “Plan your week. Eat well.”",
  },
  pyriumTeam: true,
  stack: ["TypeScript", "React 19", "Vite", "Tailwind CSS 4", "Hono", "Node.js", "OpenAI", "pnpm workspaces", "Vercel"],
  metrics: [],
  architecturePattern: "AI understands and finds; rules decide",
  contentFunnelRoute: "/projects/weat/",
  gumroadProductId: null,
  oneLine: "A week of meals planned to a budget, with every price in the basket linked to the store it came from.",
  summary: "An AI grocery assistant, developed by a team of three for the MoMo Tech Contest 2026. Give it a budget and a household, and Weat plans a week of meals, subtracts what is already in the kitchen, prices the basket at nearby supermarkets with every price linked to its source, and checks out through MoMo in a simulated payment.",
  architectureDetail: "A text and voice assistant fills in the plan, and a model searches the web for store prices, but rules decide: the budget and allergies are checked in code rather than left to the model, a budget below the cost of a healthy diet is flagged, and a list with no store price never counts as within budget. Store search widens its radius and retries when it finds too little, each price shows when it was checked, and every deal and voucher is labelled as simulated. Yoshio did the engineering — the budget and portion rules, location coverage, price sources, the voice draft and its recovery, store search and the default store, dish suggestions, and the CI and deployment checks; the idea and product lead are Tuong's, and the interface and branding Quan Ton's.",
};
