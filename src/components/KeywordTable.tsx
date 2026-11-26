import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
  CornerDownRight,
  ExternalLink,
  Flame,
  Search,
} from 'lucide-react';
import { KeywordItem, SortDirection, SortField } from '../types';

interface KeywordTableProps {
  keywords: KeywordItem[];
  totalUnfiltered: number;
  selectedIds: Set<string>;
  sortField: SortField;
  sortDirection: SortDirection;
  isSearching: boolean;
  copiedId: string | null;
  onToggleSelectAll: () => void;
  onToggleSelect: (id: string) => void;
  onSort: (field: SortField) => void;
  onDrillDown: (keyword: string) => void;
  onCopyOne: (keyword: string, id: string) => void;
  onResetFilters: () => void;
  onQuickStart: () => void;
}

export const KeywordTable: React.FC<KeywordTableProps> = ({
  keywords,
  totalUnfiltered,
  selectedIds,
  sortField,
  sortDirection,
  isSearching,
  copiedId,
  onToggleSelectAll,
  onToggleSelect,
  onSort,
  onDrillDown,
  onCopyOne,
  onResetFilters,
  onQuickStart,
}) => {
  const allVisibleSelected =
    keywords.length > 0 && keywords.every((k) => selectedIds.has(k.id));

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-40" aria-hidden="true" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#31756e] dark:text-[#7aa39c]" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#31756e] dark:text-[#7aa39c]" aria-hidden="true" />
    );
  };

  const renderDiffText = (diff: number, label: 'Low' | 'Med' | 'High') => {
    const color =
      label === 'Low'
        ? 'text-emerald-700 dark:text-emerald-400'
        : label === 'Med'
          ? 'text-amber-700 dark:text-amber-400'
          : 'text-red-600 dark:text-red-400';
    return (
      <span className={`font-semibold text-xs ${color}`}>
        {label} <span className="font-mono-num opacity-75">({diff})</span>
      </span>
    );
  };

  if (totalUnfiltered === 0 && !isSearching) {
    return (
      <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl px-6 py-16 text-center">
        <div className="w-11 h-11 rounded-xl bg-[#f4f7f6] dark:bg-[#182422] text-[#255a55] dark:text-[#7aa39c] flex items-center justify-center mx-auto mb-4">
          <Search className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-[#e8eef0] mb-1.5">
          Enter a topic to discover 50+ viral YouTube keywords
        </h3>
        <p className="text-sm text-slate-500 dark:text-[#8b969c] max-w-md mx-auto mb-5">
          Pull live YouTube autocomplete and web search phrases scored by Autocomplete Position (AP), Popularity Score, and Home Tab click potential.
        </p>
        <button
          type="button"
          onClick={onQuickStart}
          className="h-10 px-5 rounded-lg bg-[#31756e] hover:bg-[#255a55] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Run Sample Research
        </button>
      </div>
    );
  }

  if (totalUnfiltered > 0 && keywords.length === 0) {
    return (
      <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl px-6 py-14 text-center">
        <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0] mb-1.5">
          No keywords match your active filters
        </h3>
        <p className="text-sm text-slate-500 dark:text-[#8b969c] mb-4">
          {totalUnfiltered} keywords are loaded in your current list. Adjust or reset filters to see them.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="h-9 px-4 rounded-lg border border-slate-200 dark:border-[#2c3639] text-sm font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] cursor-pointer"
        >
          Clear All Filters
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead className="bg-slate-50 dark:bg-[#151b1d] border-b border-slate-200 dark:border-[#2c3639]">
            <tr className="text-xs font-semibold text-slate-600 dark:text-[#9aa6ad]">
              <th className="py-3 pl-4 pr-2 w-10">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={onToggleSelectAll}
                  aria-label="Select or deselect all visible keywords"
                  className="w-4 h-4 rounded border-slate-300 dark:border-[#3b474b] text-[#31756e] focus:ring-[#31756e] cursor-pointer"
                />
              </th>
              <th className="py-3 px-3">
                <button
                  type="button"
                  onClick={() => onSort('keyword')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>Keyword &amp; Click Trigger</span>
                  {renderSortIcon('keyword')}
                </button>
              </th>
              <th className="py-3 px-3 w-32">
                <button
                  type="button"
                  onClick={() => onSort('intent')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>Intent</span>
                  {renderSortIcon('intent')}
                </button>
              </th>
              <th className="py-3 px-3 w-32">
                <button
                  type="button"
                  onClick={() => onSort('source')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>Source</span>
                  {renderSortIcon('source')}
                </button>
              </th>
              <th className="py-3 px-3 text-right w-18">
                <button
                  type="button"
                  onClick={() => onSort('ap')}
                  title="Autocomplete Position (1-15). Lower means higher viewer search demand."
                  className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>AP</span>
                  {renderSortIcon('ap')}
                </button>
              </th>
              <th className="py-3 px-3 text-right w-26">
                <button
                  type="button"
                  onClick={() => onSort('difficulty')}
                  title="Estimated SERP competition (1 Low to 10 High)"
                  className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>Difficulty</span>
                  {renderSortIcon('difficulty')}
                </button>
              </th>
              <th className="py-3 px-3 text-right w-24">
                <button
                  type="button"
                  onClick={() => onSort('ctrScore')}
                  title="High-CTR potential (0-100%) based on click psychology, recency, and live YouTube algorithm signals"
                  className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>CTR %</span>
                  {renderSortIcon('ctrScore')}
                </button>
              </th>
              <th className="py-3 px-3 text-right w-24">
                <button
                  type="button"
                  onClick={() => onSort('homeTabScore')}
                  title="Home Tab / Browse click potential (0-100)"
                  className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>Home Tab</span>
                  {renderSortIcon('homeTabScore')}
                </button>
              </th>
              <th className="py-3 px-3 text-center w-18">
                <button
                  type="button"
                  onClick={() => onSort('hot')}
                  title="Hot viral momentum indicator"
                  className="inline-flex items-center justify-center gap-1 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>Hot</span>
                  {renderSortIcon('hot')}
                </button>
              </th>
              <th className="py-3 pl-3 pr-4 text-right w-28">
                <button
                  type="button"
                  onClick={() => onSort('score')}
                  title="Relative Popularity Score (0-100)"
                  className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
                >
                  <span>Score</span>
                  {renderSortIcon('score')}
                </button>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-[#232b2e] text-sm">
            {isSearching && keywords.length === 0
              ? Array.from({ length: 10 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-3 pl-4 pr-2">
                      <div className="w-4 h-4 rounded bg-slate-200 dark:bg-[#2c3639]" />
                    </td>
                    <td className="py-3 px-3">
                      <div className="h-4 w-56 rounded bg-slate-200 dark:bg-[#2c3639]" />
                    </td>
                    <td className="py-3 px-3">
                      <div className="h-3.5 w-20 rounded bg-slate-100 dark:bg-[#232b2e]" />
                    </td>
                    <td className="py-3 px-3">
                      <div className="h-3.5 w-20 rounded bg-slate-100 dark:bg-[#232b2e]" />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="h-3.5 w-8 ml-auto rounded bg-slate-100 dark:bg-[#232b2e]" />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="h-3.5 w-14 ml-auto rounded bg-slate-100 dark:bg-[#232b2e]" />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="h-3.5 w-10 ml-auto rounded bg-slate-100 dark:bg-[#232b2e]" />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="h-3.5 w-10 ml-auto rounded bg-slate-100 dark:bg-[#232b2e]" />
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="h-3.5 w-8 mx-auto rounded bg-slate-100 dark:bg-[#232b2e]" />
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <div className="h-3.5 w-16 ml-auto rounded bg-slate-200 dark:bg-[#2c3639]" />
                    </td>
                  </tr>
                ))
              : keywords.map((item, idx) => {
                  const isChecked = selectedIds.has(item.id);
                  const isCopied = copiedId === item.id;
                  const ctrVal = item.ctrScore ?? item.homeTabScore;
                  return (
                    <tr
                      key={item.id}
                      className={`group transition-colors ${
                        isChecked
                          ? 'bg-[#f4f8f7] dark:bg-[#192826]'
                          : 'hover:bg-slate-50/80 dark:hover:bg-[#1f2629]'
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelect(item.id)}
                          aria-label={`Select keyword ${item.keyword}`}
                          className="w-4 h-4 rounded border-slate-300 dark:border-[#3b474b] text-[#31756e] focus:ring-[#31756e] cursor-pointer"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-baseline gap-2 min-w-0">
                            <span className="font-mono-num text-[11px] text-slate-400 dark:text-[#6e7b82] w-6 shrink-0">
                              {idx + 1}.
                            </span>
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900 dark:text-[#e8eef0] truncate block">
                                {item.keyword}
                              </span>
                              {item.clickTrigger && (
                                <span className="text-[11px] text-slate-500 dark:text-[#8b969c]">
                                  {item.clickTrigger} · {item.wordCount} words
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Row quick actions */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                            <button
                              type="button"
                              onClick={() => onCopyOne(item.keyword, item.id)}
                              title="Copy keyword"
                              aria-label={`Copy ${item.keyword}`}
                              className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-[#9aa6ad] dark:hover:text-white dark:hover:bg-[#2c3639] cursor-pointer"
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDrillDown(item.keyword)}
                              title="Drill down: use this phrase as a new seed"
                              aria-label={`Research deeper into ${item.keyword}`}
                              className="p-1.5 rounded text-slate-500 hover:text-[#255a55] hover:bg-slate-200/70 dark:text-[#9aa6ad] dark:hover:text-[#7aa39c] dark:hover:bg-[#2c3639] cursor-pointer"
                            >
                              <CornerDownRight className="w-3.5 h-3.5" />
                            </button>
                            <a
                              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                                item.keyword
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Inspect live YouTube search results"
                              aria-label={`Open ${item.keyword} on YouTube`}
                              className="p-1.5 rounded text-slate-500 hover:text-red-600 hover:bg-slate-200/70 dark:text-[#9aa6ad] dark:hover:text-red-400 dark:hover:bg-[#2c3639]"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-xs font-medium text-slate-600 dark:text-[#9aa6ad] whitespace-nowrap">
                        {item.intent}
                      </td>

                      <td className="py-2.5 px-3 text-xs text-slate-500 dark:text-[#8b969c] whitespace-nowrap">
                        <span
                          className={
                            item.source === 'YT Algo + Web'
                              ? 'font-bold text-[#255a55] dark:text-[#7aa39c]'
                              : item.source === 'Web + YT'
                                ? 'font-semibold text-slate-700 dark:text-[#d5dce0]'
                                : ''
                          }
                        >
                          {item.source}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono-num text-xs font-semibold text-slate-800 dark:text-[#d5dce0]">
                        #{item.ap}
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {renderDiffText(item.difficulty, item.difficultyLabel)}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono-num text-xs font-bold whitespace-nowrap">
                        <span
                          className={
                            ctrVal >= 85
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : ctrVal >= 75
                                ? 'text-[#255a55] dark:text-[#7aa39c]'
                                : 'text-slate-600 dark:text-[#9aa6ad]'
                          }
                        >
                          {ctrVal}%
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono-num text-xs font-semibold text-slate-600 dark:text-[#9aa6ad]">
                        {item.homeTabScore}%
                      </td>

                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        {item.hot ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400">
                            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                            Hot
                          </span>
                        ) : (
                          <span className="text-xs text-slate-300 dark:text-[#3b474b]">—</span>
                        )}
                      </td>

                      <td className="py-2.5 pl-3 pr-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2 w-full">
                          <div className="w-12 h-1.5 rounded-full bg-slate-100 dark:bg-[#232b2e] overflow-hidden">
                            <div
                              className={`h-full ${
                                item.score >= 80
                                  ? 'bg-[#31756e] dark:bg-[#5ea39b]'
                                  : item.score >= 60
                                    ? 'bg-teal-600/70 dark:bg-teal-500/60'
                                    : 'bg-slate-400 dark:bg-slate-600'
                              }`}
                              style={{ width: `${item.score}%` }}
                            />
                          </div>
                          <span className="font-mono-num text-xs font-bold text-slate-900 dark:text-[#e8eef0] w-7 text-right">
                            {item.score}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
