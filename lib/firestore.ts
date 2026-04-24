import {
  collection,
  getDocs,
  GeoPoint,
  Timestamp,
} from "firebase/firestore";
import { getDb } from "./firebase";
import type { Incident, LatLng } from "@/types";

const COLLECTION = "incidents";

function toDate(v: unknown): Date {
  if (v instanceof Timestamp) return v.toDate();
  if (v instanceof Date) return v;
  if (typeof v === "string" || typeof v === "number") {
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date(0);
}

function toLocation(v: unknown): GeoPoint | LatLng {
  if (v instanceof GeoPoint) return v;
  if (v && typeof v === "object" && "lat" in v && "lng" in v) {
    const o = v as { lat: unknown; lng: unknown };
    if (typeof o.lat === "number" && typeof o.lng === "number") {
      return { lat: o.lat, lng: o.lng };
    }
  }
  return { lat: 0, lng: 0 };
}

export async function getIncidents(): Promise<Incident[]> {
  const db = getDb();
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs.map((d) => {
    const raw = d.data() as Record<string, unknown>;
    return {
      id: d.id,
      company_name: String(raw.company_name ?? ""),
      corporate_id: String(raw.corporate_id ?? ""),
      address_raw: String(raw.address_raw ?? ""),
      location: toLocation(raw.location),
      category: String(raw.category ?? ""),
      violation_type: String(raw.violation_type ?? ""),
      description: String(raw.description ?? ""),
      published_at: toDate(raw.published_at),
      source_url: String(raw.source_url ?? ""),
    } satisfies Incident;
  });
}
