import type { ProjectSchema } from "@/content/types";
import { projectGroups } from "@/content/projects/groups";
import { floors } from "@/content/tower";
import { ProjectFilm } from "@/components/ui/ProjectFilm";
import { ProductCTA } from "@/components/ui/ProductCTA";
import { PulsemindFlow } from "@/components/visualizations/PulsemindFlow";
import { localRagApi } from "@/content/products/local-rag-api";
import { nextjsStarterKit } from "@/content/products/nextjs-starter-kit";
import { globalTechIntelligence } from "@/content/products/global-tech-intelligence";

const products = [localRagApi, nextjsStarterKit, globalTechIntelligence];

/** A name with extended Latin characters would load a second Archivo subset.
 * Keep each such word together in a local face, with its original spelling. */
function Detail({ text }: { text: string }) {
  const parts = text.split(/(\p{L}*[\u0100-\u024f\u1e00-\u1eff]\p{L}*)/u);
  return <p>{parts.map((part, i) => i % 2 ? <span className="extended" key={i}>{part}</span> : part)}</p>;
}

function Facts({ project: p }: { project: ProjectSchema }) {
  return (
    <aside className="slab facts" aria-label="Project record">
      <dl>
        <div><dt>{projectGroups[p.group].heading}</dt><dd>{p.domain}</dd></div>
        {p.venue && <div><dt>Built at</dt><dd>{p.venue}</dd></div>}
        {p.result && <div><dt>Result</dt><dd>{p.result}</dd></div>}
        <div><dt>Stack</dt><dd>{p.stack.join(" · ")}</dd></div>
      </dl>
    </aside>
  );
}

function Evaluation({ project: p }: { project: ProjectSchema }) {
  if (!p.metrics.length) return null;
  return (
    <section id="evaluation" aria-labelledby="evaluation-heading">
      <h2 id="evaluation-heading">Evaluation</h2>
      <dl className="slab findings">
        {p.metrics.map(({ label, value, condition }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><strong>{value}</strong> <span>{condition}</span></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ProjectRecord({ project: p }: { project: ProjectSchema }) {
  const product = products.find(({ id }) => id === p.gumroadProductId);
  if (p.gumroadProductId && product?.targetCaseStudyId !== p.id)
    throw new Error(`No matching product for ${p.id}`);
  return (
    <div className="reading">
      <div className="columns">
        <section className="summary" aria-labelledby="what-heading">
          <h2 id="what-heading">What it is</h2>
          <p>{p.summary}</p>
        </section>
        <div className="record">
          <Facts project={p} />
          {p.film && <ProjectFilm film={p.film} title={p.title} />}
          {product && <ProductCTA {...product} />}
        </div>
        <div className="explanation">
          <section className="method" aria-labelledby="how-heading">
            <h2 id="how-heading">How it works</h2>
            <p className="pattern">{p.architecturePattern}</p>
            <Detail text={p.architectureDetail} />
          </section>
          {p.mcpIntegration && (
            <section className="mcp" aria-labelledby="mcp-heading">
              <h2 id="mcp-heading">MCP integration</h2>
              <p>{p.mcpIntegration}</p>
            </section>
          )}
          {p.id === "weat" && (
            <section aria-labelledby="operations-heading">
              <h2 id="operations-heading">The five doors</h2>
              <p>{floors[6].words.picture} {floors[6].words.text}</p>
            </section>
          )}
        </div>
        <Evaluation project={p} />
        {p.id === "pulsemind" && (
          <section className="pipeline" aria-labelledby="flow-heading">
            <h2 id="flow-heading">Pipeline</h2>
            <PulsemindFlow />
          </section>
        )}
      </div>
    </div>
  );
}
