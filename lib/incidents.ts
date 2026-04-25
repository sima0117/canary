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

/**
 * Returns true when `published_at` is within one year of `now`.
 * Used as a legal-risk safeguard: data older than one year is hidden site-wide.
 */
export function isWithinOneYear(published: Date, now: Date = new Date()): boolean {
  if (!(published instanceof Date) || Number.isNaN(published.getTime())) return false;
  const cutoff = new Date(now);
  cutoff.setFullYear(cutoff.getFullYear() - 1);
  return published.getTime() >= cutoff.getTime();
}

/**
 * Drop incidents whose `published_at` is older than one year. Applied as a base
 * layer before any user-controlled filtering so excluded rows do not contribute
 * to dropdown options or the displayed count.
 */
export function recentIncidents(
  incidents: Incident[],
  now: Date = new Date(),
): Incident[] {
  return incidents.filter((i) => isWithinOneYear(i.published_at, now));
}
