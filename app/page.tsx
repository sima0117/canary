"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import FilterPanel, { type Filter } from "@/components/FilterPanel";
import { filterIncidents, listLaws, recentIncidents } from "@/lib/incidents";
import { getIncidents } from "@/lib/firestore";
import type { Incident } from "@/types";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function Home() {
  const [filter, setFilter] = useState<Filter>({ law: "", prefecture: "" });
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getIncidents()
      .then((data) => {
        if (!cancelled) setIncidents(data);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "データ取得に失敗しました");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Legal-risk safeguard: drop anything published more than 1 year ago before
  // it reaches the map, the dropdowns, or the visible count.
  const visibleIncidents = useMemo(() => recentIncidents(incidents), [incidents]);
  const laws = useMemo(() => listLaws(visibleIncidents), [visibleIncidents]);
  const filtered = useMemo(
    () => filterIncidents(filter, visibleIncidents),
    [filter, visibleIncidents],
  );

  return (
    <>
      <Map incidents={filtered} />
      <FilterPanel
        filter={filter}
        onChange={setFilter}
        matchCount={filtered.length}
        laws={laws}
      />

      {loading && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
          <div className="flex items-center gap-3 rounded-full bg-white px-5 py-3 shadow-lg">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-yellow-400 border-t-transparent" />
            <span className="text-sm font-medium text-gray-800">
              読み込み中...
            </span>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="fixed top-20 right-4 z-50 max-w-sm rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-lg">
          <p className="font-semibold">データ取得エラー</p>
          <p className="mt-1 text-xs">{error}</p>
        </div>
      )}
    </>
  );
}
