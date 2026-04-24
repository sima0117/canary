"use client";

import { FiFilter, FiX } from "react-icons/fi";
import { useState } from "react";

export type Filter = {
  category: string;
  prefecture: string;
};

export const CATEGORIES = [
  "労働問題",
  "消費者トラブル",
  "食品衛生",
  "建設業法違反",
  "環境規制違反",
] as const;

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
};

export default function FilterPanel({ filter, onChange, matchCount }: Props) {
  const [open, setOpen] = useState(true);

  const reset = () => onChange({ category: "", prefecture: "" });
  const active = filter.category || filter.prefecture;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed top-20 left-4 z-40 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-gray-800 shadow-lg backdrop-blur transition hover:bg-white"
      >
        <FiFilter />
        絞り込み
      </button>
    );
  }

  return (
    <div className="fixed top-20 left-4 z-40 w-72 rounded-2xl border border-white/60 bg-white/75 p-4 shadow-xl backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-800">
          <FiFilter />
          <span className="text-sm font-semibold">絞り込み</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="閉じる"
          className="rounded-full p-1 text-gray-500 hover:bg-gray-100"
        >
          <FiX />
        </button>
      </div>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs font-medium text-gray-600">
          カテゴリ
        </span>
        <select
          value={filter.category}
          onChange={(e) => onChange({ ...filter, category: e.target.value })}
          className="w-full rounded-lg border border-gray-300 bg-white/80 px-3 py-2 text-sm text-gray-800 focus:border-yellow-500 focus:outline-none focus:ring-1 focus:ring-yellow-400"
        >
          <option value="">すべて</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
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
          className="w-full rounded-lg border border-gray-300 bg-white/80 px-3 py-2 text-sm text-gray-800 focus:border-yellow-500 focus:outline-none focus:ring-1 focus:ring-yellow-400"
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
  );
}
