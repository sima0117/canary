import type { GeoPoint } from "firebase/firestore";

export type LatLng = { lat: number; lng: number };

export interface Incident {
  id: string;
  company_name: string;
  corporate_id: string;
  address_raw: string;
  location: GeoPoint | LatLng;
  category: string;
  violation_type: string;
  description: string;
  published_at: Date;
  source_url: string;
}

export function toLatLng(loc: GeoPoint | LatLng): LatLng {
  if ("latitude" in loc && "longitude" in loc) {
    return { lat: loc.latitude, lng: loc.longitude };
  }
  return loc;
}
