import React, { useState } from 'react';
import { Moon, Search, SlidersHorizontal, Sun, X } from 'lucide-react';
import {
  COUNTRIES,
  DEPTH_OPTIONS,
  LANGUAGES,
  SOURCE_MODES,
  STARTER_TOPICS,
} from '../data/markets';
import { KeywordSourceMode } from '../types';

interface SearchShellProps {
  seedInput: string;
  onSeedChange: (val: string) => void;
  country: string;
  onCountryChange: (val: string) => void;
  language: string;
  onLanguageChange: (val: string) => void;
  sourceMode: KeywordSourceMode;
  onSourceModeChange: (val: KeywordSourceMode) => void;
  targetCount: number;
  onTargetCountChange: (val: number) => void;
  isSearching: boolean;
  darkMode: boolean;
  onToggleTheme: () => void;
  onSearch: (overrideSeed?: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export const SearchShell: React.FC<SearchShellProps> = ({
  seedInput,
  onSeedChange,
  country,
  onCountryChange,
  language,
  onLanguageChange,
  sourceMode,
  onSourceModeChange,
  targetCount,
  onTargetCountChange,
  isSearching,
  darkMode,
  onToggleTheme,
  onSearch,
  inputRef,
}) => {
  const [optionsOpen, setOptionsOpen] = useState(false);

  const countryName = COUNTRIES.find((c) => c.code === country)?.name ?? country.toUpperCase();
  const languageName = LANGUAGES.find((l) => l.code === language)?.name ?? language;
  const sourceLabel =
    SOURCE_MODES.find((m) => m.value === sourceMode)?.label ?? 'YouTube + Web Viral';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seedInput.trim() || isSearching) return;
    onSearch();
  };

  return (
    <section
      id="finder"
      className="pt-8 pb-5 bg-gradient-to-b from-[#f1f6f6] to-[#fafbfc] dark:from-[#161d1f] dark:to-[#121618] border-b border-slate-200/80 dark:border-[#232b2e]"
    >
      <div className="max-w-[1280px] mx-auto px-5">
        <div className="max-w-2xl mx-auto text-center mb-6">
          <p className="text-xs font-semibold tracking-wider text-[#255a55] dark:text-[#7aa39c] mb-2">
            Live YouTube &amp; Internet Autocomplete Research
          </p>
          <h1 className="text-[clamp(1.85rem,3.4vw,2.65rem)] font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-[#e8eef0] [text-wrap:balance] mb-2.5">
            Find 50+ Viral YouTube Keywords for Search &amp; Home Tab
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600 dark:text-[#9aa6ad] [text-wrap:balance]">
            Enter any video topic—or use <code className="font-mono-num text-[#255a55] dark:text-[#7aa39c] font-semibold">*</code> as a wildcard—to pull real phrases viewers type on YouTube and across the web, scored for Home Tab clicks and viral momentum.
          </p>
        </div>

        {/* Main Search Container */}
        <div className="max-w-[1040px] mx-auto bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-2xl p-4 sm:p-5">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-1.5 rounded-xl bg-[#fafbfc] dark:bg-[#121618] border border-slate-200 dark:border-[#2c3639] focus-within:border-[#31756e] dark:focus-within:border-[#5a8a83] transition-colors">
              <div className="relative flex-1 flex items-center min-w-0">
                <Search
                  className="w-4.5 h-4.5 text-slate-400 dark:text-[#8b969c] ml-3 shrink-0"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  type="text"
                  id="seed-input"
                  value={seedInput}
                  onChange={(e) => onSeedChange(e.target.value)}
                  maxLength={100}
                  autoComplete="off"
                  placeholder="Enter a topic, e.g. ai video editing, home workout, best * laptop 2026"
                  aria-label="Enter a YouTube video topic keyword"
                  className="w-full h-11 px-3 bg-transparent text-slate-900 dark:text-[#e8eef0] placeholder:text-slate-400 dark:placeholder:text-[#75828a] text-[15px] font-medium focus:outline-none"
                />
                {seedInput && !isSearching && (
                  <button
                    type="button"
                    onClick={() => onSeedChange('')}
                    aria-label="Clear topic"
                    className="p-1.5 mr-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isSearching || !seedInput.trim()}
                className="h-11 px-6 rounded-lg bg-[#31756e] hover:bg-[#255a55] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31756e]"
              >
                {isSearching ? 'Searching...' : `Find ${targetCount >= 100 ? `${targetCount}+` : '50+'} Keywords`}
              </button>
            </div>

            {/* Market settings summary bar + Theme toggle */}
            <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-[#232b2e] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-[#9aa6ad]">
                <span className="font-semibold text-slate-800 dark:text-[#d5dce0]">
                  {countryName}
                </span>
                <span aria-hidden="true">·</span>
                <span>{languageName}</span>
                <span aria-hidden="true">·</span>
                <span>{sourceLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{targetCount}+ target</span>

                <button
                  type="button"
                  onClick={() => setOptionsOpen((prev) => !prev)}
                  aria-expanded={optionsOpen}
                  className="ml-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] bg-[#f4f7f6] dark:bg-[#182422] hover:bg-[#e5efed] dark:hover:bg-[#1f302d] transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  {optionsOpen ? 'Done' : 'Market Options'}
                </button>
              </div>

              <div className="flex items-center gap-3 text-slate-500 dark:text-[#8b969c]">
                <span className="hidden sm:inline">
                  Tip: Use <strong className="text-slate-700 dark:text-[#d5dce0]">*</strong> for mid-phrase wildcards
                </span>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#2c3639] text-slate-700 dark:text-[#d5dce0] hover:bg-slate-100 dark:hover:bg-[#232b2e] transition-colors cursor-pointer"
                >
                  {darkMode ? (
                    <>
                      <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Expandable Market & Depth Controls */}
            {optionsOpen && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-[#232b2e] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label
                    htmlFor="source-select"
                    className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5"
                  >
                    Keyword Source
                  </label>
                  <select
                    id="source-select"
                    value={sourceMode}
                    onChange={(e) => onSourceModeChange(e.target.value as KeywordSourceMode)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-sm font-medium focus:outline-none focus:border-[#31756e]"
                  >
                    {SOURCE_MODES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="country-select"
                    className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5"
                  >
                    Target Country
                  </label>
                  <select
                    id="country-select"
                    value={country}
                    onChange={(e) => onCountryChange(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-sm font-medium focus:outline-none focus:border-[#31756e]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="language-select"
                    className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5"
                  >
                    Audience Language
                  </label>
                  <select
                    id="language-select"
                    value={language}
                    onChange={(e) => onLanguageChange(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-sm font-medium focus:outline-none focus:border-[#31756e]"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="depth-select"
                    className="block text-xs font-semibold text-slate-700 dark:text-[#d5dce0] mb-1.5"
                  >
                    Keyword Depth
                  </label>
                  <select
                    id="depth-select"
                    value={targetCount}
                    onChange={(e) => onTargetCountChange(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0] text-sm font-medium focus:outline-none focus:border-[#31756e]"
                  >
                    {DEPTH_OPTIONS.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </form>

          {/* Interactive quick-start topic triggers */}
          <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-[#232b2e] flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-[#8b969c] mr-1">
              Try a topic:
            </span>
            {STARTER_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                disabled={isSearching}
                onClick={() => {
                  onSeedChange(topic);
                  onSearch(topic);
                }}
                className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 dark:text-[#d5dce0] bg-slate-100/90 dark:bg-[#232b2e] hover:bg-[#e7f0ee] hover:text-[#255a55] dark:hover:bg-[#243835] dark:hover:text-[#9cc5be] transition-colors cursor-pointer disabled:opacity-50"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
