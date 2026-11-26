import React from 'react';
import { KeywordItem } from '../types';

interface SummaryStripProps {
  keywords: KeywordItem[];
  totalBeforeFilter: number;
}

export const SummaryStrip: React.FC<SummaryStripProps> = ({
  keywords,
  totalBeforeFilter,
}) => {
  const total = keywords.length;
  const hotCount = keywords.filter((k) => k.hot).length;
  const highCtrCount = keywords.filter((k) => (k.ctrScore ?? 0) >= 80).length;
  const avgCtr =
    total > 0
      ? Math.round(keywords.reduce((acc, k) => acc + (k.ctrScore ?? 0), 0) / total)
      : 0;
  const avgScore =
    total > 0 ? Math.round(keywords.reduce((acc, k) => acc + k.score, 0) / total) : 0;
  const avgAp =
    total > 0
      ? (keywords.reduce((acc, k) => acc + k.ap, 0) / total).toFixed(1)
      : '0.0';
  const lowDiff = keywords.filter((k) => k.difficulty <= 4).length;
  const medDiff = keywords.filter((k) => k.difficulty >= 5 && k.difficulty <= 7).length;
  const highDiff = keywords.filter((k) => k.difficulty >= 8).length;

  return (
    <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl overflow-hidden">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-[#2c3639]">
        <div className="px-4 py-3.5">
          <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-[#e8eef0]">
            {total}
            {total !== totalBeforeFilter && (
              <span className="text-xs font-normal text-slate-400 ml-1">/ {totalBeforeFilter}</span>
            )}
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mt-0.5">
            Keywords
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="font-mono-num text-xl font-bold text-[#255a55] dark:text-[#7aa39c]">
            {highCtrCount}
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mt-0.5">
            High CTR (80%+)
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-[#e8eef0]">
            {avgCtr}%
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mt-0.5">
            Avg CTR Score
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="font-mono-num text-xl font-bold text-orange-600 dark:text-orange-400">
            {hotCount}
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mt-0.5">
            Hot Viral
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-[#e8eef0]">
            {avgScore}
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mt-0.5">
            Avg Score
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-[#e8eef0]">
            #{avgAp}
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mt-0.5">
            Avg AP
          </div>
        </div>

        <div className="px-4 py-3.5 col-span-2 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 text-xs font-mono-num font-semibold mt-1">
            <span className="text-emerald-700 dark:text-emerald-400" title="Low difficulty (1-4)">
              {lowDiff} Low
            </span>
            <span className="text-slate-300 dark:text-[#2c3639]">·</span>
            <span className="text-amber-700 dark:text-amber-400" title="Medium difficulty (5-7)">
              {medDiff} Med
            </span>
            <span className="text-slate-300 dark:text-[#2c3639]">·</span>
            <span className="text-red-600 dark:text-red-400" title="High difficulty (8-10)">
              {highDiff} High
            </span>
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mt-1">
            Difficulty Split
          </div>
        </div>
      </div>
    </div>
  );
};
