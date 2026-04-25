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
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-white/40 backdrop-blur-sm"
        >
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/90 px-6 py-5 shadow-xl ring-1 ring-black/5">
            <span className="relative flex h-10 w-10 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-yellow-400/30" />
              <span className="absolute inset-0 animate-spin rounded-full border-2 border-yellow-400 border-t-transparent" />
              <span className="h-2 w-2 rounded-full bg-yellow-500" />
            </span>
            <p className="text-sm font-medium text-gray-800">
              事案データを読み込み中...
            </p>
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
