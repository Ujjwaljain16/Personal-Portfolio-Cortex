import type { EngineeringRecord } from "@/data/records";

/** The line under a record's title. */
export const takeaway = (r: EngineeringRecord): string => r.summary;
