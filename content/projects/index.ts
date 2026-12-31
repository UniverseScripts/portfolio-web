import { pulsemind } from "./pulsemind";
import { weatherise } from "./weatherise";
import { vora } from "./vora";
import { roomie } from "./roomie";
import { develarper } from "./develarper";
import { architecturelab } from "./architecturelab";
import { agentriskDaas } from "./agentrisk-daas";
import { localRagApiProject } from "./local-rag-api";
import { llmops } from "./llmops";
import { ignis } from "./ignis";
import { lantern } from "./lantern";
import { alodi } from "./alodi";
import { diola } from "./diola";
import { weat } from "./weat";
import { lexvi } from "./lexvi";
import { shiftlock } from "./shiftlock";
import { ProjectSchema, ProjectIdentifier } from "../types";

/**
 * `satisfies`, deliberately, not a type annotation.
 *
 * It checks that every `ProjectIdentifier` has a record while preserving the literal
 * keys. An annotation would widen them and the check would pass vacuously — add a
 * sixth member to the union, forget the record here, and it would still compile,
 * lint, build, and ship without that route.
 */
// Key order is display order within each group (see groups.ts for group order).
const registry = {
  pulsemind,
  develarper,
  lantern,
  alodi,
  diola,
  weat,
  lexvi,
  architecturelab,
  weatherise,
  "local-rag-api": localRagApiProject,
  shiftlock,
  ignis,
  "agentrisk-daas": agentriskDaas,
  llmops,
  roomie,
  vora,
} satisfies Record<ProjectIdentifier, ProjectSchema>;

/** Typed by the union. Use this wherever the key is known at compile time. */
export const projectsById = registry;

/**
 * String-keyed view for the `[slug]` route, which receives an unvalidated string.
 *
 * The `| undefined` is the point: it is what makes `if (!project) notFound()` in the
 * page a real check rather than a branch the compiler believes is unreachable.
 */
export const projectsRegistry: Record<string, ProjectSchema | undefined> = registry;

export const allProjects: ProjectSchema[] = Object.values(registry);
