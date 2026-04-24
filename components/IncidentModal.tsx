"use client";

import { FiX, FiExternalLink, FiMapPin, FiCalendar } from "react-icons/fi";
import type { Incident } from "@/types";

type Props = {
  incident: Incident;
  onClose: () => void;
};

export default function IncidentModal({ incident, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="閉じる"
          className="absolute top-3 right-3 rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          onClick={onClose}
        >
          <FiX size={20} />
        </button>

        <div className="mb-4">
          <span className="inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
            {incident.category}
          </span>
          <h2 className="mt-2 text-xl font-bold text-gray-900">
            {incident.company_name}
          </h2>
          <p className="text-xs text-gray-500">法人番号: {incident.corporate_id}</p>
        </div>

        <div className="mb-4 space-y-2 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <FiMapPin className="mt-0.5 shrink-0 text-gray-400" />
            <span>{incident.address_raw}</span>
          </div>
          <div className="flex items-start gap-2">
            <FiCalendar className="mt-0.5 shrink-0 text-gray-400" />
            <span>
              公表日: {incident.published_at.toLocaleDateString("ja-JP")}
            </span>
          </div>
        </div>

        <div className="mb-4 rounded-lg bg-gray-50 p-3">
          <p className="mb-1 text-xs font-semibold text-gray-500">違反種別</p>
          <p className="text-sm text-gray-900">{incident.violation_type}</p>
        </div>

        <p className="mb-4 text-sm leading-relaxed text-gray-700">
          {incident.description}
        </p>

        <a
          href={incident.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
        >
          一次情報を確認する
          <FiExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}
