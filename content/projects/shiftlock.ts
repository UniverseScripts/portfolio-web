import { ProjectSchema } from "../types";

/*
 * Truth file §11.31. Solo, public, early alpha — the summary says so, and so must any copy of it.
 * `metrics` is empty: the project's own test numbers are not released. Free tools with the same
 * idea exist, so nothing here may say it is the first or the only one.
 */
export const shiftlock: ProjectSchema = {
  id: "shiftlock",
  title: "shiftlock",
  domain: "Checks whether your own prompts still work before you switch AI models",
  group: "services-data",
  role: "Solo",
  period: "October 2026 — ongoing",
  repoUrl: "https://github.com/UniverseScripts/shiftlock",
  stack: ["Python 3.12", "Typer", "Pydantic", "JSON Schema", "OpenAI SDK", "Anthropic SDK", "MCP", "GitHub Actions"],
  metrics: [],
  architecturePattern: "Replay on both models; code gives the verdict",
  contentFunnelRoute: "/projects/shiftlock/",
  gumroadProductId: null,
  oneLine: "Replays your own requests on the old and the new AI model, then says go, conditional, no-go or inconclusive.",
  summary: "A command-line tool for the day a provider retires the AI model an app depends on. It finds the models that the code names and when they shut down, replays the app's own requests on the old and the new model, and gives one of four verdicts: go, conditional, no-go or inconclusive. It is an early alpha (v0.1).",
  architectureDetail: "Code gives the verdict, not another model. Fixed checks test whether each answer is valid JSON, fits its schema and calls tools with valid arguments, and one check that fails more often on the new model is enough for a no-go. With fewer than 20 usable requests the verdict is inconclusive rather than a guess. It shows the worst-case cost and asks before it spends anything, reads keys only from environment variables, and has no telemetry. An MCP server offers the same checks to coding assistants. It finds OpenAI, Anthropic and Google models, and tests OpenAI and Anthropic ones.",
};
