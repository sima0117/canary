"use client";

import { useState } from "react";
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

type Props = {
  incidents: Incident[];
};

export default function Map({ incidents }: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const [selected, setSelected] = useState<Incident | null>(null);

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
                {incidents.map((i) => (
                  <Marker
                    key={i.id}
                    position={toLatLng(i.location)}
                    clusterer={clusterer}
                    onClick={() => setSelected(i)}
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
