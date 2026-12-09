import type { Metadata } from "next";
import Link from "next/link";
import { ScanViewer } from "@/components/ui/ScanViewer";
import { correction, effort, evidence, learningGoals, nextGoals, plan } from "@/content/learning";
import type { EvidenceLink, StepStatus } from "@/content/types";

/*
 * UTS 43030 Assessment Task 3: the professional learning record (truth file §11.29).
 * Branch `subject/43030` only; the whole subject deployment is noindex (layout).
 * It answers one question for a marker: for each goal in the plan, what was planned, what
 * was done, and where is the evidence. Steps that were not done are listed as not done —
 * the one place the rule 8 exception applies (CLAUDE.md, Q34).
 */

export const metadata: Metadata = {
  title: { absolute: "Professional learning record — Yoshio Nomura" },
  description:
    "UTS 43030 Professional Practice in Computing: each goal in my professional learning plan, what was planned, what was done, and the evidence.",
};

const statusLabel: Record<StepStatus, string> = {
  done: "Done",
  partial: "Partial",
  "not-done": "Not done",
};

// Shape, not colour, tells the statuses apart: teal is for links and conditions, red is Pyrium's.
const statusMark: Record<StepStatus, string> = {
  done: "●",
  partial: "◐",
  "not-done": "○",
};

function Links({ links }: { links: EvidenceLink[] }) {
  return (
    <span className="inline-flex flex-wrap gap-x-3 gap-y-1">
      {links.map((l) =>
        l.kind === "external" ? (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label}
            <span aria-hidden="true"> ↗</span>
          </a>
        ) : l.href.startsWith("#") ? (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ) : (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ),
      )}
    </span>
  );
}

export default function LearningPage() {
  const steps = learningGoals.flatMap((g) => g.steps);
  const count = (s: StepStatus) => steps.filter((st) => st.status === s).length;
  const tally = (["done", "partial", "not-done"] as const)
    .filter((s) => count(s) > 0)
    .map((s) => `${count(s)} ${statusLabel[s].toLowerCase()}`);

  const pending = effort.some((r) => r.provisional);
  const totalHours = effort.reduce((s, r) => s + r.hours, 0);
  const totalLabel = pending ? "pending" : `about ${Math.round(totalHours / 10) * 10}`;

  return (
    <article className="page pt-[120px]">
      <header className="max-w-[820px] pb-2 pt-4">
        <p className="m-0 mb-3 font-cond text-[15px] text-ink-2">
          <Link href="/">← Portfolio</Link> · UTS 43030 Professional Practice in Computing
        </p>
        <h1 className="m-0 text-[clamp(32px,4.4vw,52px)] leading-[1.08] tracking-[-0.02em]">
          Professional learning record
        </h1>
        <p className="m-0 mt-1.5 text-[19px] text-ink-2">September – December 2026 · Assessment Tasks 1 and 3</p>
        <p className="m-0 mt-6 text-[17.5px] leading-[1.6]">
          My Professional Learning Plan (Assessment Task 1, submitted {plan.submitted}) set four goals for{" "}
          {plan.period}, each with five measurable steps, {plan.plannedHours} hours in all. I completed the subject
          modules, but most of the project steps I designed were not done: from mid-October I put that time into five
          team competitions and two AWS Cloud Quest training roles. Each goal below lists its steps as the plan wrote
          them, what happened to each, and what stands in for the gap, with the evidence linked. This page accompanies
          my Assessment Task 3 report.
        </p>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-cond text-[15px]">
          {learningGoals.map((g) => (
            <a key={g.id} href={`#goal-${g.id}`}>
              Goal {g.id}
            </a>
          ))}
          <a href="#effort">Effort</a>
          <a href="#evidence">Evidence</a>
          <a href="#next-goals">Next goals</a>
        </nav>
      </header>

      <section aria-labelledby="roles-heading" className="mt-12 max-w-[820px]">
        <h2 id="roles-heading" className="m-0 text-[26px]">
          The roles the plan aimed at
        </h2>
        <p className="m-0 mt-2 text-ink-2">
          Two job advertisements; both meet at taking AI from a prototype into production.
        </p>
        <ul className="m-0 mt-4 grid list-none gap-2 p-0">
          {plan.roles.map((r) => (
            <li key={r.code} className="flex gap-3">
              <span className="fig text-ink-2">[{r.code}]</span>
              <span>
                {r.title}, {r.by}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="goals-heading" className="mt-14">
        <h2 id="goals-heading" className="m-0 text-[26px]">
          The plan, goal by goal
        </h2>
        <p className="m-0 mt-2 text-ink-2">
          In the report: section 4. Of the plan’s {steps.length} steps, {tally.join(", ")}.
        </p>

        <div className="mt-6 grid gap-6">
          {learningGoals.map((g) => (
            <section key={g.id} id={`goal-${g.id}`} aria-labelledby={`goal-${g.id}-title`} className="card scroll-mt-24 px-5 py-6 sm:px-8">
              <p className="m-0 font-cond text-[14px] text-ink-2">
                Goal {g.id} · <span className="fig">{g.plannedHours}</span> hours planned · Target in the plan: {g.target}
              </p>
              <h3 id={`goal-${g.id}-title`} className="m-0 mt-2 text-[22px] leading-snug">
                {g.title}
              </h3>

              <div
                aria-hidden="true"
                className="mt-5 hidden grid-cols-[28px_minmax(0,1fr)_64px_52px_92px] gap-x-4 border-b border-rule pb-2 font-cond text-[13px] text-ink-2 md:grid"
              >
                <span>Step</span>
                <span>Planned (as written in the plan)</span>
                <span>Due</span>
                <span>Hours</span>
                <span>Status</span>
              </div>
              <ol className="m-0 list-none p-0">
                {g.steps.map((st) => (
                  <li
                    key={st.n}
                    id={`goal-${g.id}-step-${st.n}`}
                    data-status={st.status}
                    className="grid scroll-mt-24 grid-cols-[28px_minmax(0,1fr)] gap-x-4 gap-y-1 border-b border-rule py-3 last:border-b-0 md:grid-cols-[28px_minmax(0,1fr)_64px_52px_92px]"
                  >
                    <span className="fig text-ink-2">{st.n}</span>
                    <div>
                      <p className="m-0">{st.planned}</p>
                      {st.note && <p className="m-0 mt-1 text-[15px] text-ink-2">{st.note}</p>}
                      {st.evidence && (
                        <p className="m-0 mt-1 text-[15px]">
                          <span className="text-ink-2">Evidence: </span>
                          <Links links={st.evidence} />
                        </p>
                      )}
                    </div>
                    {/* Phones: one line. Wider screens: three columns. Only one of the two is ever displayed. */}
                    <p className="col-start-2 m-0 text-[14.5px] text-ink-2 md:hidden">
                      Due {st.due} · <span className="fig">{st.plannedHours}</span> hours planned ·{" "}
                      <span className={`whitespace-nowrap ${st.status === "done" ? "font-medium text-ink" : ""}`}>
                        <span aria-hidden="true">{statusMark[st.status]} </span>
                        {statusLabel[st.status]}
                      </span>
                    </p>
                    <p className="m-0 hidden text-[14.5px] md:block">
                      <span className="sr-only">Due </span>
                      {st.due}
                    </p>
                    <p className="m-0 hidden text-[14.5px] md:block">
                      <span className="fig">{st.plannedHours}</span>
                      <span className="sr-only"> hours planned</span>
                    </p>
                    <p className={`m-0 hidden text-[15px] md:block ${st.status === "done" ? "font-medium text-ink" : "text-ink-2"}`}>
                      <span aria-hidden="true">{statusMark[st.status]} </span>
                      <span className="sr-only">Status: </span>
                      {statusLabel[st.status]}
                    </p>
                  </li>
                ))}
              </ol>

              <h4 className="m-0 mt-6 font-serif text-[15px] font-medium">What stands in for the gap</h4>
              <ul className="m-0 mt-2 grid gap-2 pl-5">
                {g.instead.map((item) => (
                  <li key={item.text} className="text-[15.5px] leading-[1.55]">
                    {item.text}
                    {item.links && (
                      <>
                        {" "}
                        <Links links={item.links} />
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section id="effort" aria-labelledby="effort-heading" className="mt-14 scroll-mt-24">
        <h2 id="effort-heading" className="m-0 text-[26px]">
          Effort
        </h2>
        <p className="m-0 mt-2 text-ink-2">
          In the report: section 3.2. Estimated — reconstructed from certificate, event and commit dates; no time log
          was kept.
        </p>
        <div className="card mt-5 px-5 py-2 sm:px-8">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Estimated hours by activity, with the basis of each estimate</caption>
            <thead>
              <tr className="font-cond text-[13px] text-ink-2">
                <th scope="col" className="border-b border-rule py-3 pr-4 font-normal">
                  Activity and basis
                </th>
                <th scope="col" className="border-b border-rule py-3 pr-4 font-normal">
                  Goal
                </th>
                <th scope="col" className="border-b border-rule py-3 text-right font-normal">
                  Hours
                </th>
              </tr>
            </thead>
            <tbody>
              {effort.map((r) => {
                const isPending = r.provisional === true;
                return (
                  <tr key={r.activity} data-hours={isPending ? undefined : r.hours} data-provisional={isPending ? "" : undefined}>
                    <td className="border-b border-rule py-3 pr-4 align-top">
                      <span className="block">{r.activity}</span>
                      <span className="mt-0.5 block text-[14.5px] text-ink-2">{r.basis}</span>
                    </td>
                    <td className="border-b border-rule py-3 pr-4 align-top text-[15px]">{r.goals}</td>
                    <td className="border-b border-rule py-3 text-right align-top">
                      {isPending ? <span className="text-ink-2">pending</span> : <span className="fig">{r.hours}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={2} className="py-3 pr-4 text-left font-medium">
                  Total
                </th>
                <td className="py-3 text-right font-medium" data-total={pending ? undefined : totalHours}>
                  {totalLabel}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section id="evidence" aria-labelledby="evidence-heading" className="mt-14 scroll-mt-24">
        <h2 id="evidence-heading" className="m-0 text-[26px]">
          Evidence
        </h2>
        <p className="m-0 mt-2 text-ink-2">In the report: section 3.1. Select an image to see it at full size.</p>
        <ul className="m-0 mt-6 grid list-none gap-x-6 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {evidence.map((e) => (
            <li key={e.id} id={`evidence-${e.id}`} className="scroll-mt-24">
              <figure className="m-0">
                <ScanViewer src={e.src} alt={e.alt} title={e.title} width={e.width} height={e.height} />
                <figcaption className="mt-3 text-[15px] leading-[1.5]">
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block font-medium">{e.title}</span>
                      <span className="block text-ink-2">
                        {e.issuer} · {e.date}
                      </span>
                    </span>
                    {e.badge && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={e.badge.src} alt={e.badge.alt} width={64} height={64} loading="lazy" className="shrink-0" />
                    )}
                  </span>
                  {e.caption && <span className="mt-1 block text-ink-2">{e.caption}</span>}
                  <span className="mt-1 flex flex-wrap gap-x-3">
                    {e.goal && <a href={`#goal-${e.goal}`}>Goal {e.goal}</a>}
                    {e.links && <Links links={e.links} />}
                    {e.verifyUrl && (
                      <a href={e.verifyUrl} target="_blank" rel="noopener noreferrer">
                        Verify on Credly<span aria-hidden="true"> ↗</span>
                      </a>
                    )}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section id="next-goals" aria-labelledby="next-heading" className="mt-14 scroll-mt-24">
        <h2 id="next-heading" className="m-0 text-[26px]">
          Next goals
        </h2>
        <p className="m-0 mt-2 text-ink-2">In the report: section 6. Smaller than the first plan: one goal per quarter, each tied to a project I already run.</p>
        <ol className="card m-0 mt-5 list-none px-5 py-2 sm:px-8">
          {nextGoals.map((n) => (
            <li
              key={n.goal}
              className="grid gap-x-6 gap-y-1 border-b border-rule py-4 last:border-b-0 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)_110px]"
            >
              <p className="m-0 font-medium">{n.goal}</p>
              <p className="m-0 text-[15.5px]">
                {n.output}
                <span className="mt-1 block text-[14.5px] text-ink-2">Links to: {n.linksTo}</span>
              </p>
              <p className="m-0 text-[15px] text-ink-2 md:text-right">
                <span className="md:sr-only">Due </span>
                {n.due}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <p id="correction" className="mt-12 max-w-[820px] text-[15.5px] leading-[1.6] text-ink-2">
        {correction}
      </p>
    </article>
  );
}
