import type { Incident } from "@/types";

export type IncidentFilter = {
  law: string;
  prefecture: string;
};

export const LAW_RE = /^(.+?法)/;

export function extractLaw(violationType: string): string {
  const m = violationType.match(LAW_RE);
  return m ? m[1] : "";
}

export function listLaws(incidents: Incident[]): string[] {
  const seen = new Set<string>();
  for (const i of incidents) {
    const law = extractLaw(i.violation_type);
    if (law) seen.add(law);
  }
  return Array.from(seen).sort((a, b) => a.localeCompare(b, "ja"));
}

export function filterIncidents(
  filter: IncidentFilter,
  data: Incident[],
): Incident[] {
  return data.filter((i) => {
    if (filter.law && extractLaw(i.violation_type) !== filter.law) return false;
    if (filter.prefecture && !i.address_raw.startsWith(filter.prefecture))
      return false;
    return true;
  });
}
