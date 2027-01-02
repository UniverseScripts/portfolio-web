import { To } from "@/components/tower/To";
import { metricKey } from "@/components/ui/MetricTable";
import { ThesisShowcase } from "@/components/ui/ThesisShowcase";
import type { ProjectSchema } from "@/content/types";

/** The film and the results share a key so a spoken figure can mark its row. */
export function Evidence({ projects }: { projects: ProjectSchema[] }) {
  return (
    <div className="evidence-wall">
      <i className="backdrop" aria-hidden="true" />
      <section id="idea" aria-labelledby="idea-heading">
        <h2 id="idea-heading">A cheap decision, deciding whether the expensive one runs.</h2>
        <p>
          Two of my projects are the same idea twice. In Pulsemind, an XGBoost classifier decides when an ICU
          event deserves an LLM call. In Develarper, a local Qwen model decides when a task deserves the cloud.
        </p>
        <ThesisShowcase directory />
      </section>
      <section id="measured" aria-labelledby="measured-heading">
        <h2 id="measured-heading">Measured</h2>
        <p>Each result includes its test conditions. Sources are at the foot of the page.</p>
        {projects.map((p) => (
          <section key={p.id} id={`results-${p.id}`} aria-labelledby={`source-${p.id}`}>
            <h3 id={`source-${p.id}`}>
              <To href={`${p.contentFunnelRoute}#evaluation`}>
                {p.title}<span className="sr"> evaluation</span><span aria-hidden="true"> →</span>
              </To>
            </h3>
            <p>{p.role}</p>
            <dl>
              {p.metrics.map(({ label, value, condition }) => (
                <div key={label} data-metric={metricKey({ source: p.title, label })}>
                  <dt>{label}</dt>
                  <dd><strong>{value}</strong> <span>{condition}</span></dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </section>
    </div>
  );
}
