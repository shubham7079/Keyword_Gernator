import React, { useMemo, useState } from 'react';
import { Download, Search, X } from 'lucide-react';
import { KeywordItem } from '../types';
import { computeWordFrequencies, exportWordFrequencyFile } from '../utils/keywordMetrics';

interface WordFrequencyPanelProps {
  keywords: KeywordItem[];
  seed: string;
  onFilterByPhrase: (phrase: string) => void;
  onClose: () => void;
}

export const WordFrequencyPanel: React.FC<WordFrequencyPanelProps> = ({
  keywords,
  seed,
  onFilterByPhrase,
  onClose,
}) => {
  const [ngram, setNgram] = useState<1 | 2 | 3 | 4>(1);
  const [query, setQuery] = useState('');

  const rows = useMemo(() => computeWordFrequencies(keywords, ngram), [keywords, ngram]);
  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.phrase.toLowerCase().includes(q));
  }, [rows, query]);

  return (
    <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-[#232b2e]">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0]">
            Keywords by Word Frequency
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#8b969c] mt-0.5">
            Spot recurring sub-topics and modifiers viewers repeat most across your keyword list. Click any phrase to filter the table.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close word frequency panel"
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#232b2e] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div
          role="tablist"
          aria-label="N-gram length"
          className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#121618] border border-slate-200/70 dark:border-[#2c3639]"
        >
          {([1, 2, 3, 4] as const).map((n) => (
            <button
              key={n}
              type="button"
              role="tab"
              aria-selected={ngram === n}
              onClick={() => setNgram(n)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                ngram === n
                  ? 'bg-white dark:bg-[#1a2023] text-slate-900 dark:text-[#e8eef0] shadow-xs'
                  : 'text-slate-600 dark:text-[#9aa6ad] hover:text-slate-900 dark:hover:text-[#e8eef0]'
              }`}
            >
              {n === 1 ? '1 Word' : `${n} Words`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-1 sm:flex-initial">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter phrases..."
              aria-label="Filter word frequency phrases"
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-[#fafbfc] dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-xs focus:outline-none focus:border-[#31756e]"
            />
          </div>
          <button
            type="button"
            onClick={() => exportWordFrequencyFile(filteredRows, ngram, seed)}
            disabled={filteredRows.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-[#2c3639] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] disabled:opacity-40 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Frequency Table */}
      <div className="border border-slate-200 dark:border-[#2c3639] rounded-lg overflow-hidden">
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50 dark:bg-[#151b1d] border-b border-slate-200 dark:border-[#2c3639]">
              <tr className="text-[11px] font-semibold text-slate-500 dark:text-[#8b969c]">
                <th className="py-2.5 px-4">{ngram === 1 ? 'Word' : `${ngram}-Word Phrase`}</th>
                <th className="py-2.5 px-4 text-right w-28">Frequency</th>
                <th className="py-2.5 px-4 text-right w-44">List Coverage</th>
                <th className="py-2.5 px-4 text-right w-28">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#232b2e] text-sm">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs text-slate-500 dark:text-[#8b969c]">
                    No repeated {ngram}-word phrases found for the current filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.phrase}
                    className="hover:bg-slate-50/80 dark:hover:bg-[#20272a] transition-colors"
                  >
                    <td className="py-2 px-4 font-medium text-slate-900 dark:text-[#e8eef0]">
                      {row.phrase}
                    </td>
                    <td className="py-2 px-4 text-right font-mono-num text-xs font-semibold text-slate-700 dark:text-[#d5dce0]">
                      {row.count}
                    </td>
                    <td className="py-2 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2.5 w-full">
                        <div className="w-20 h-1.5 rounded-full bg-slate-100 dark:bg-[#232b2e] overflow-hidden">
                          <div
                            className="h-full bg-[#31756e] dark:bg-[#5a8a83]"
                            style={{ width: `${Math.min(100, row.coverage)}%` }}
                          />
                        </div>
                        <span className="font-mono-num text-xs text-slate-600 dark:text-[#9aa6ad] w-11 text-right">
                          {row.coverage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onFilterByPhrase(row.phrase)}
                        className="text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] hover:underline cursor-pointer"
                      >
                        Filter list
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
