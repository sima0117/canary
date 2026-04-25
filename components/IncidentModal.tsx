"use client";

import { FiX, FiExternalLink, FiMapPin, FiCalendar, FiAlertTriangle } from "react-icons/fi";
import type { Incident } from "@/types";
import { extractLaw } from "@/lib/incidents";

type Props = {
  incident: Incident;
  onClose: () => void;
};

function formatDateJa(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}年${m}月${day}日`;
}

export default function IncidentModal({ incident, onClose }: Props) {
  const law = extractLaw(incident.violation_type) || "違反事案";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="
          relative flex w-full max-w-lg flex-col overflow-hidden bg-white shadow-2xl ring-1 ring-black/5
          max-h-[85vh] rounded-t-2xl
          sm:max-h-[85vh] sm:rounded-2xl
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* mobile-only drag handle */}
        <div className="flex justify-center pt-2 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-gray-300" />
        </div>

        {/* sticky header */}
        <div className="flex shrink-0 items-start gap-3 border-b border-yellow-100 bg-gradient-to-br from-yellow-50 to-amber-50 px-5 py-4 sm:px-6 sm:py-5">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-400/20 text-yellow-700">
            <FiAlertTriangle size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-yellow-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-yellow-900">
              {law}
            </span>
            <h2 className="mt-1.5 break-words text-base font-bold leading-snug text-gray-900 sm:text-lg">
              {incident.company_name}
            </h2>
          </div>
          <button
            type="button"
            aria-label="閉じる"
            className="-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-600 transition hover:bg-white/60 hover:text-gray-900 active:bg-white/80 sm:h-9 sm:w-9"
            onClick={onClose}
          >
            <FiX size={20} />
          </button>
        </div>

        {/* scrollable body */}
        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">
          <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
            <span className="flex items-center gap-1.5 text-gray-500">
              <FiMapPin className="shrink-0" size={14} /> 所在地
            </span>
            <span className="text-gray-900">{incident.address_raw || "—"}</span>

            <span className="flex items-center gap-1.5 text-gray-500">
              <FiCalendar className="shrink-0" size={14} /> 公表日
            </span>
            <span className="text-gray-900">{formatDateJa(incident.published_at)}</span>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
              違反法条
            </p>
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm leading-relaxed text-gray-900">
              {incident.violation_type || "—"}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
              事案概要
            </p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
              {incident.description || "—"}
            </p>
          </div>
        </div>

        {/* sticky footer */}
        <div className="shrink-0 border-t border-gray-100 bg-gray-50 px-5 py-3 pb-[max(env(safe-area-inset-bottom,0px),0.75rem)] sm:px-6">
          {incident.source_url ? (
            <a
              href={incident.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-yellow-800 hover:text-yellow-900 hover:underline"
            >
              厚生労働省の公表資料を見る
              <FiExternalLink size={14} aria-hidden />
            </a>
          ) : (
            <span className="text-xs text-gray-400">情報元URLはありません</span>
          )}
        </div>
      </div>
    </div>
  );
}
