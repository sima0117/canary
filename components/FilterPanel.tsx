"use client";

import { FiFilter, FiX } from "react-icons/fi";
import { useState } from "react";

export type Filter = {
  law: string;
  prefecture: string;
};

export const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
  "岐阜県", "静岡県", "愛知県", "三重県",
  "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県",
  "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
] as const;

type Props = {
  filter: Filter;
  onChange: (f: Filter) => void;
  matchCount: number;
  laws: string[];
};

export default function FilterPanel({ filter, onChange, matchCount, laws }: Props) {
  const [open, setOpen] = useState(false);

  const reset = () => onChange({ law: "", prefecture: "" });
  const active = filter.law || filter.prefecture;
  const activeCount = (filter.law ? 1 : 0) + (filter.prefecture ? 1 : 0);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed top-18 left-4 z-40 mt-2 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-gray-800 shadow-lg backdrop-blur transition hover:bg-white md:top-20"
      >
        <FiFilter />
        絞り込み
        {activeCount > 0 && (
          <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-yellow-400 px-1.5 text-[11px] font-bold text-white">
            {activeCount}
          </span>
        )}
      </button>
    );
  }

  return (
    <>
      {/* mobile-only backdrop, tap to close */}
      <button
        type="button"
        aria-label="絞り込みを閉じる"
        onClick={() => setOpen(false)}
        className="fixed inset-0 z-30 bg-black/30 md:hidden"
      />

      <div
        className="
          fixed z-40 border border-white/60 bg-white/85 shadow-xl backdrop-blur-md
          inset-x-0 bottom-0 max-h-[75vh] rounded-t-2xl px-5 pb-[max(env(safe-area-inset-bottom,0px),1rem)] pt-3
          md:inset-auto md:top-20 md:left-4 md:bottom-auto md:w-72 md:rounded-2xl md:p-4
        "
      >
        {/* mobile-only drag handle */}
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-gray-300 md:hidden" />

        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-800">
            <FiFilter />
            <span className="text-sm font-semibold">絞り込み</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="閉じる"
            className="-mr-1 rounded-full p-2 text-gray-500 hover:bg-gray-100 md:p-1"
          >
            <FiX />
          </button>
        </div>

        <label className="mb-3 block">
          <span className="mb-1 block text-xs font-medium text-gray-600">
            違反した法律
          </span>
          <select
            value={filter.law}
            onChange={(e) => onChange({ ...filter, law: e.target.value })}
            disabled={laws.length === 0}
            className="w-full rounded-lg border border-gray-300 bg-white/80 px-3 py-2.5 text-sm text-gray-800 focus:border-yellow-500 focus:outline-none focus:ring-1 focus:ring-yellow-400 disabled:cursor-not-allowed disabled:opacity-50 md:py-2"
          >
            <option value="">すべて</option>
            {laws.map((law) => (
              <option key={law} value={law}>{law}</option>
            ))}
          </select>
        </label>

        <label className="mb-3 block">
          <span className="mb-1 block text-xs font-medium text-gray-600">
            都道府県
          </span>
          <select
            value={filter.prefecture}
            onChange={(e) => onChange({ ...filter, prefecture: e.target.value })}
            className="w-full rounded-lg border border-gray-300 bg-white/80 px-3 py-2.5 text-sm text-gray-800 focus:border-yellow-500 focus:outline-none focus:ring-1 focus:ring-yellow-400 md:py-2"
          >
            <option value="">すべて</option>
            {PREFECTURES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>

        <div className="flex items-center justify-between border-t border-gray-200 pt-3">
          <span className="text-xs text-gray-600">
            表示中: <span className="font-semibold text-gray-900">{matchCount}</span> 件
          </span>
          {active && (
            <button
              type="button"
              onClick={reset}
              className="text-xs font-medium text-yellow-700 hover:text-yellow-900 hover:underline"
            >
              リセット
            </button>
          )}
        </div>
      </div>
    </>
  );
}
