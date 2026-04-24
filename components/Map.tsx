"use client";

import { useMemo, useState } from "react";
import {
  GoogleMap,
  LoadScript,
  Marker,
  MarkerClusterer,
} from "@react-google-maps/api";
import IncidentModal from "./IncidentModal";
import type { Incident, LatLng } from "@/types";
import { toLatLng } from "@/types";

const containerStyle = { width: "100%", height: "100%" };
const defaultCenter: LatLng = { lat: 35.4, lng: 137.5 };
const JITTER_MAX = 0.0001; // ~11m, imperceptible at city zoom, enough at max zoom

type Props = {
  incidents: Incident[];
};

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return h;
}

function stableJitter(id: string): { dLat: number; dLng: number } {
  const h = hashString(id);
  const a = ((h & 0xffff) / 0x7fff) - 1; // in [-1, 1)
  const b = (((h >>> 16) & 0xffff) / 0x7fff) - 1;
  return { dLat: a * JITTER_MAX, dLng: b * JITTER_MAX };
}

function buildMarkerPositions(incidents: Incident[]) {
  const groups: Record<string, number> = {};
  for (const i of incidents) {
    const { lat, lng } = toLatLng(i.location);
    const key = `${lat.toFixed(6)},${lng.toFixed(6)}`;
    groups[key] = (groups[key] ?? 0) + 1;
  }
  return incidents.map((i) => {
    const base = toLatLng(i.location);
    const key = `${base.lat.toFixed(6)},${base.lng.toFixed(6)}`;
    if ((groups[key] ?? 0) > 1) {
      const off = stableJitter(i.id);
      return {
        incident: i,
        position: { lat: base.lat + off.dLat, lng: base.lng + off.dLng },
      };
    }
    return { incident: i, position: base };
  });
}

export default function Map({ incidents }: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const [selected, setSelected] = useState<Incident | null>(null);

  const markers = useMemo(() => buildMarkerPositions(incidents), [incidents]);

  if (!apiKey) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-700">
        <div className="max-w-md p-6 text-center">
          <p className="mb-2 text-lg font-bold">Google Maps APIキーが未設定です</p>
          <p className="text-sm">
            <code>.env.local</code> に
            <code className="mx-1">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>
            を設定してください。
          </p>
          <p className="mt-4 text-xs text-gray-500">
            （該当件数: {incidents.length} 件）
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <LoadScript googleMapsApiKey={apiKey}>
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={defaultCenter}
          zoom={6}
          options={{ clickableIcons: false }}
        >
          <MarkerClusterer>
            {(clusterer) => (
              <>
                {markers.map(({ incident, position }) => (
                  <Marker
                    key={incident.id}
                    position={position}
                    clusterer={clusterer}
                    onClick={() => setSelected(incident)}
                  />
                ))}
              </>
            )}
          </MarkerClusterer>
        </GoogleMap>
      </LoadScript>

      {selected && (
        <IncidentModal incident={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
