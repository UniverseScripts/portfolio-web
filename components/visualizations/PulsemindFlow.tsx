import { measured } from "@/content/tower";

/** On a phone the arrows point down. Every label, including the condition, stays readable without panning. */
function Arrow() {
  return (
    <svg aria-hidden="true" width="34" height="16" viewBox="0 0 34 16" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M0 8h31m-7-7 7 7-7 7" />
    </svg>
  );
}

export function PulsemindFlow() {
  const metric = measured("pulsemind", "Score per reading");
  return (
    <figure className="slab flow" aria-label="Pulsemind pipeline">
      <ol role="list">
        <li>
          <strong>Telemetry ingest</strong>
          <span>mTLS WebSocket<br />serving demo</span>
        </li>
        <li>
          <Arrow />
          <strong>XGBoost classifier</strong>
          <span>Runs on every reading</span>
        </li>
        <li>
          <Arrow />
          <strong>Anomaly?</strong>
          <span>No → stop here</span>
        </li>
        <li>
          <Arrow />
          <strong>Yes → LLM rationalisation</strong>
          <span>~15 s<br />anomaly path only</span>
        </li>
        <li>
          <Arrow />
          <strong>Structured rationale</strong>
        </li>
      </ol>
      <figcaption>
        Classifier: <strong>{metric.value}</strong> {metric.label.toLowerCase()}, {metric.condition}.
      </figcaption>
    </figure>
  );
}
