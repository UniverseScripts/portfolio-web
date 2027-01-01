/** What stands on the tripods: every service that llmops' docker-compose.yml starts, the colour of its crate, and how many
 * seconds after the first one it rolls out. The words of the page read this list as well, so there is no drawing code here. */
export const CRATES = [
  ["Traefik", "#2f6fb8", 0.78],
  ["cloudflared", "#dd6f1f", 0.26],
  ["FastAPI", "#1d8a74", 0.65],
  ["PostgreSQL", "#3a5f94", 0.13],
  ["Redis", "#c23a2b", 0.52],
  ["Prometheus", "#6f4a9c", 0],
  ["Grafana", "#d99a1c", 0.39],
] as const;
