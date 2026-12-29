import catalog from "./chronicle.json";
import type { ChronicleEvent, ChronicleWork } from "./chronicle-archive";

export * from "./chronicle-archive";

export const works: ChronicleWork[] = catalog.works as ChronicleWork[];
export const events: ChronicleEvent[] = catalog.events as ChronicleEvent[];
