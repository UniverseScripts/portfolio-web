// The lift needs these drawings only once a visitor leaves the roof. Keep them in floor order.
import { architecture } from "./architecture";
import { evidence } from "./evidence";
import { inference } from "./inference";
import { middle } from "./middle";
import { operations } from "./operations";
import { retrieval } from "./retrieval";
import type { Room } from "./room";
import { services } from "./services";
import { traffic } from "./traffic";

export const drawings: readonly Room[] = [architecture, services, traffic, evidence, retrieval, inference, operations, middle];
