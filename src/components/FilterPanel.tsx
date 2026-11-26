import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { FilterState } from '../types';

interface FilterPanelProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  onClose: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onReset,
  onClose,
}) => {
  const update = <K extends keyof FilterState>(key: K, val: FilterState[K]) => {
    onChange({ ...filters, [key]: val });
  };

  const inputClass =
    'w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-[#fafbfc] dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-sm focus:outline-none focus:border-[#31756e]';

  return (
    <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5">
      <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-[#232b2e]">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0]">
            Keyword Filters
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#8b969c] mt-0.5">
            Narrow results by include/exclude phrases, word count, Autocomplete Position (AP), Difficulty, Intent, or Popularity Score.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close filters"
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#232b2e] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="f-contains" className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Keyword Contains (comma separated)
          </label>
          <input
            id="f-contains"
            type="text"
            value={filters.contains}
            onChange={(e) => update('contains', e.target.value)}
            placeholder="e.g. tutorial, 2026"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="f-not-contains" className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Exclude Words (any of)
          </label>
          <input
            id="f-not-contains"
            type="text"
            value={filters.notContains}
            onChange={(e) => update('notContains', e.target.value)}
            placeholder="e.g. free, crack, old"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="f-intent" className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Viewer Intent / Feed
          </label>
          <select
            id="f-intent"
            value={filters.intent}
            onChange={(e) => update('intent', e.target.value)}
            className={inputClass}
          >
            <option value="">All intents</option>
            <option value="Home Feed">Home Feed (High CTR)</option>
            <option value="Search How-To">Search How-To</option>
            <option value="Shorts Viral">Shorts Viral</option>
            <option value="Comparison">Comparison / Review</option>
            <option value="Trending">Trending</option>
          </select>
        </div>

        <div>
          <label htmlFor="f-source" className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Discovery Source
          </label>
          <select
            id="f-source"
            value={filters.sourceFilter}
            onChange={(e) => update('sourceFilter', e.target.value)}
            className={inputClass}
          >
            <option value="">All sources</option>
            <option value="YT Algo + Web">YT Algo + Web (Live Grounded)</option>
            <option value="Web + YT">Web + YouTube (Cross-Platform)</option>
            <option value="YouTube">YouTube Autocomplete</option>
            <option value="Shorts">YouTube Shorts</option>
            <option value="Google">Internet Search</option>
          </select>
        </div>

        <div>
          <label htmlFor="f-ctr-min" className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Minimum CTR Potential
          </label>
          <select
            id="f-ctr-min"
            value={filters.ctrMin}
            onChange={(e) => update('ctrMin', e.target.value)}
            className={inputClass}
          >
            <option value="">Any CTR</option>
            <option value="65">65%+ Good CTR</option>
            <option value="75">75%+ Strong CTR</option>
            <option value="80">80%+ High CTR</option>
            <option value="85">85%+ Viral High CTR</option>
            <option value="90">90%+ Top Click Magnets</option>
          </select>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Word Count
          </span>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Minimum word count"
              value={filters.wordCountMin}
              onChange={(e) => update('wordCountMin', e.target.value)}
              className={inputClass}
            >
              <option value="">Min</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <select
              aria-label="Maximum word count"
              value={filters.wordCountMax}
              onChange={(e) => update('wordCountMax', e.target.value)}
              className={inputClass}
            >
              <option value="">Max</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Autocomplete Position (AP 1–15)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Minimum AP"
              value={filters.apMin}
              onChange={(e) => update('apMin', e.target.value)}
              className={inputClass}
            >
              <option value="">Min</option>
              {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <select
              aria-label="Maximum AP"
              value={filters.apMax}
              onChange={(e) => update('apMax', e.target.value)}
              className={inputClass}
            >
              <option value="">Max</option>
              {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Difficulty (1 Low – 10 High)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Minimum difficulty"
              value={filters.diffMin}
              onChange={(e) => update('diffMin', e.target.value)}
              className={inputClass}
            >
              <option value="">Min</option>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <select
              aria-label="Maximum difficulty"
              value={filters.diffMax}
              onChange={(e) => update('diffMax', e.target.value)}
              className={inputClass}
            >
              <option value="">Max</option>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5">
            Popularity Score (0–100)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Minimum score"
              value={filters.scoreMin}
              onChange={(e) => update('scoreMin', e.target.value)}
              className={inputClass}
            >
              <option value="">Min</option>
              {[0, 20, 40, 50, 60, 70, 80, 90].map((n) => (
                <option key={n} value={n}>{n}+</option>
              ))}
            </select>
            <select
              aria-label="Maximum score"
              value={filters.scoreMax}
              onChange={(e) => update('scoreMax', e.target.value)}
              className={inputClass}
            >
              <option value="">Max</option>
              {[30, 50, 70, 80, 90, 100].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-[#232b2e] flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-[#d5dce0] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.hotOnly}
            onChange={(e) => update('hotOnly', e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[#31756e] focus:ring-[#31756e]"
          />
          <span>Show Hot / Viral keywords only</span>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-[#2c3639] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Filters
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg bg-[#31756e] hover:bg-[#255a55] text-white text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
