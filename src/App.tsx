import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  Check,
  Copy,
  Download,
  Filter,
  Trash2,
  Tv,
  X,
} from 'lucide-react';
import { Header } from './components/Header';
import { SearchShell } from './components/SearchShell';
import { SummaryStrip } from './components/SummaryStrip';
import { FilterPanel } from './components/FilterPanel';
import { WordFrequencyPanel } from './components/WordFrequencyPanel';
import { KeywordTable } from './components/KeywordTable';
import { AlgorithmResearchPanel } from './components/AlgorithmResearchPanel';
import { ViralStudioPack } from './components/ViralStudioPack';
import {
  DeleteModal,
  ExportModal,
  ProgressModal,
  SavedListsSection,
  SaveListModal,
} from './components/ModalsAndSaved';
import { GuideSection } from './components/GuideSection';
import { DEFAULT_FILTERS } from './data/markets';
import {
  AlgorithmInsight,
  FilterState,
  KeywordItem,
  KeywordSourceMode,
  SavedList,
  SearchProgress,
  SortDirection,
  SortField,
  ViralStrategy,
} from './types';
import {
  applyKeywordFilters,
  countActiveFilters,
  exportKeywordsFile,
  packYouTubeTags,
  sortKeywords,
} from './utils/keywordMetrics';

const SAVED_STORAGE_KEY = 'tubepulse-saved-lists-v1';

function loadSavedLists(): SavedList[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  // Theme state synced with <html class="dark">
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  // Search settings
  const [seedInput, setSeedInput] = useState('');
  const [activeSeed, setActiveSeed] = useState('');
  const [country, setCountry] = useState('us');
  const [language, setLanguage] = useState('en');
  const [sourceMode, setSourceMode] = useState<KeywordSourceMode>('youtube_viral');
  const [targetCount, setTargetCount] = useState<number>(75);

  // Results & Strategy
  const [keywords, setKeywords] = useState<KeywordItem[]>([]);
  const [algorithmInsight, setAlgorithmInsight] = useState<AlgorithmInsight | null>(null);
  const [strategy, setStrategy] = useState<ViralStrategy | null>(null);
  const [loadingStrategy, setLoadingStrategy] = useState(false);
  const [strategyError, setStrategyError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Live streaming progress
  const [progress, setProgress] = useState<SearchProgress>({
    active: false,
    percent: 0,
    found: 0,
    stage: '',
    seed: '',
  });
  const eventSourceRef = useRef<EventSource | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Table state
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [showFrequency, setShowFrequency] = useState(false);
  const [sortField, setSortField] = useState<SortField>('ctrScore');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modals & Saved Lists
  const [exportOpen, setExportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [savedLists, setSavedLists] = useState<SavedList[]>(() => loadSavedLists());
  const [activeSection, setActiveSection] = useState<'finder' | 'strategy' | 'saved' | 'guide'>('finder');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist theme
  const handleToggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('tp-theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Persist saved lists
  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedLists));
    } catch {
      // ignore storage quota errors
    }
  }, [savedLists]);

  // Cleanup SSE on unmount
  useEffect(() => {
    return () => {
      eventSourceRef.current?.close();
    };
  }, []);

  const fetchViralStrategy = useCallback(
    async (
      seed: string,
      ctry: string,
      lang: string,
      foundKeywords: KeywordItem[],
      algoInsight?: AlgorithmInsight | null
    ) => {
      if (foundKeywords.length === 0) return;
      setLoadingStrategy(true);
      setStrategyError(null);
      try {
        const res = await fetch('/api/strategy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            seed,
            country: ctry,
            language: lang,
            keywords: foundKeywords.slice(0, 35),
            algorithmInsight: algoInsight ?? null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not generate viral Home Tab pack.');
        }
        setStrategy(data as ViralStrategy);
      } catch (err: unknown) {
        setStrategyError(
          err instanceof Error ? err.message : 'Unable to generate Home Tab strategy.'
        );
      } finally {
        setLoadingStrategy(false);
      }
    },
    []
  );

  const startSearch = useCallback(
    (overrideSeed?: string) => {
      const cleanSeed = (overrideSeed ?? seedInput).trim();
      if (!cleanSeed) return;

      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      setActiveSeed(cleanSeed);
      setSearchError(null);
      setAlgorithmInsight(null);
      setStrategy(null);
      setStrategyError(null);
      setSelectedIds(new Set());
      setFilters(DEFAULT_FILTERS);
      setSortField('ctrScore');
      setSortDirection('desc');

      setProgress({
        active: true,
        percent: 4,
        found: 0,
        stage: 'Searching live internet, YouTube algorithm & autocomplete...',
        seed: cleanSeed,
      });

      const params = new URLSearchParams({
        seed: cleanSeed,
        country,
        language,
        source: sourceMode,
        targetCount: String(targetCount),
      });

      const es = new EventSource(`/api/keywords/stream?${params.toString()}`);
      eventSourceRef.current = es;

      let latestKeywords: KeywordItem[] = [];
      let latestInsight: AlgorithmInsight | null = null;

      es.addEventListener('progress', (ev: MessageEvent) => {
        try {
          const payload = JSON.parse(ev.data) as {
            percent: number;
            found: number;
            stage: string;
            keywords: KeywordItem[];
          };
          latestKeywords = payload.keywords || [];
          setKeywords(latestKeywords);
          setProgress({
            active: true,
            percent: payload.percent,
            found: payload.found,
            stage: payload.stage,
            seed: cleanSeed,
          });
        } catch {
          // ignore malformed progress frames
        }
      });

      es.addEventListener('algorithm', (ev: MessageEvent) => {
        try {
          const insight = JSON.parse(ev.data) as AlgorithmInsight;
          latestInsight = insight;
          setAlgorithmInsight(insight);
        } catch {
          // ignore malformed algorithm frame
        }
      });

      es.addEventListener('done', (ev: MessageEvent) => {
        es.close();
        eventSourceRef.current = null;
        try {
          const payload = JSON.parse(ev.data) as {
            keywords: KeywordItem[];
            algorithmInsight?: AlgorithmInsight | null;
            found: number;
          };
          const finalList = payload.keywords || latestKeywords;
          const finalInsight = payload.algorithmInsight ?? latestInsight;
          setKeywords(finalList);
          if (finalInsight) setAlgorithmInsight(finalInsight);
          setProgress((p) => ({ ...p, active: false, percent: 100, found: finalList.length }));
          showToast(`Found ${finalList.length} high-CTR keywords for "${cleanSeed}"`);
          void fetchViralStrategy(cleanSeed, country, language, finalList, finalInsight);
        } catch {
          setProgress((p) => ({ ...p, active: false }));
        }
      });

      es.addEventListener('error', () => {
        es.close();
        eventSourceRef.current = null;
        setProgress((p) => ({ ...p, active: false }));
        if (latestKeywords.length > 0) {
          showToast(`Stopped early with ${latestKeywords.length} keywords collected.`);
          void fetchViralStrategy(cleanSeed, country, language, latestKeywords, latestInsight);
        } else {
          setSearchError(
            'Could not complete the keyword stream. Please check your connection and try again.'
          );
        }
      });
    },
    [seedInput, country, language, sourceMode, targetCount, fetchViralStrategy, showToast]
  );

  const handleStopSearch = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setProgress((p) => ({ ...p, active: false }));
    if (keywords.length > 0) {
      showToast(`Search stopped. Kept ${keywords.length} keywords found so far.`);
      void fetchViralStrategy(activeSeed, country, language, keywords, algorithmInsight);
    }
  };

  // Filtered and sorted results
  const filteredKeywords = useMemo(
    () => applyKeywordFilters(keywords, filters),
    [keywords, filters]
  );

  const sortedKeywords = useMemo(
    () => sortKeywords(filteredKeywords, sortField, sortDirection),
    [filteredKeywords, sortField, sortDirection]
  );

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'keyword' || field === 'ap' ? 'asc' : 'desc');
    }
  };

  const handleToggleSelectAll = () => {
    const visibleIds = sortedKeywords.map((k) => k.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    if (allSelected) {
      const next = new Set(selectedIds);
      visibleIds.forEach((id) => next.delete(id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      visibleIds.forEach((id) => next.add(id));
      setSelectedIds(next);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteSelected = () => {
    const count = selectedIds.size;
    setKeywords((prev) => prev.filter((k) => !selectedIds.has(k.id)));
    setSelectedIds(new Set());
    showToast(`Removed ${count} ${count === 1 ? 'keyword' : 'keywords'}`);
  };

  const handleCopyBulk = async (asCommaTags = false) => {
    const target =
      selectedIds.size > 0
        ? sortedKeywords.filter((k) => selectedIds.has(k.id))
        : sortedKeywords;
    if (target.length === 0) return;

    const text = asCommaTags
      ? packYouTubeTags(target, 500).formatted
      : target.map((k) => k.keyword).join('\n');

    try {
      await navigator.clipboard.writeText(text);
      showToast(
        asCommaTags
          ? 'Copied 500-char YouTube Studio tags to clipboard'
          : `Copied ${target.length} keywords to clipboard`
      );
    } catch {
      showToast('Clipboard permission denied in browser');
    }
  };

  const handleCopyOne = async (kw: string, id: string) => {
    try {
      await navigator.clipboard.writeText(kw);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  const handleExport = (
    scope: 'all' | 'selected',
    format: 'csv' | 'csve' | 'tsv' | 'tags'
  ) => {
    const list =
      scope === 'selected' && selectedIds.size > 0
        ? sortedKeywords.filter((k) => selectedIds.has(k.id))
        : sortedKeywords;
    if (list.length === 0) return;
    exportKeywordsFile(list, format, activeSeed || 'youtube-keywords');
    showToast(`Exported ${list.length} keywords (${format.toUpperCase()})`);
  };

  const handleSaveList = (name: string) => {
    const newList: SavedList = {
      id: `list-${Date.now()}`,
      name,
      seed: activeSeed,
      country,
      language,
      sourceMode,
      createdAt: new Date().toISOString(),
      keywords,
      strategy,
      algorithmInsight,
    };
    setSavedLists((prev) => [newList, ...prev].slice(0, 25));
    showToast(`Saved "${name}" (${keywords.length} keywords)`);
  };

  const handleLoadSavedList = (list: SavedList) => {
    setSeedInput(list.seed);
    setActiveSeed(list.seed);
    setCountry(list.country);
    setLanguage(list.language);
    setSourceMode(list.sourceMode);
    setKeywords(list.keywords);
    setStrategy(list.strategy);
    setAlgorithmInsight(list.algorithmInsight ?? null);
    setFilters(DEFAULT_FILTERS);
    setSelectedIds(new Set());
    setActiveSection('finder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Loaded "${list.name}" (${list.keywords.length} keywords)`);
  };

  const handleDeleteSavedList = (id: string) => {
    setSavedLists((prev) => prev.filter((l) => l.id !== id));
    showToast('Deleted saved keyword list');
  };

  const handleNavigate = (section: 'finder' | 'strategy' | 'saved' | 'guide') => {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrimaryHeaderAction = () => {
    if (keywords.length > 0) {
      setExportOpen(true);
    } else {
      handleNavigate('finder');
      setTimeout(() => searchInputRef.current?.focus(), 200);
    }
  };

  const hasKeywords = keywords.length > 0;
  const selectedVisibleCount = sortedKeywords.filter((k) => selectedIds.has(k.id)).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#fafbfc] dark:bg-[#121618] text-slate-900 dark:text-[#e8eef0]">
      <Header
        activeSection={activeSection}
        savedCount={savedLists.length}
        hasResults={hasKeywords}
        onNavigate={handleNavigate}
        onPrimaryAction={handlePrimaryHeaderAction}
      />

      <main className="flex-1">
        <SearchShell
          seedInput={seedInput}
          onSeedChange={setSeedInput}
          country={country}
          onCountryChange={setCountry}
          language={language}
          onLanguageChange={setLanguage}
          sourceMode={sourceMode}
          onSourceModeChange={setSourceMode}
          targetCount={targetCount}
          onTargetCountChange={setTargetCount}
          isSearching={progress.active}
          darkMode={darkMode}
          onToggleTheme={handleToggleTheme}
          onSearch={startSearch}
          inputRef={searchInputRef}
        />

        {/* Results Workspace */}
        <section className="py-6">
          <div className="max-w-[1280px] mx-auto px-5 space-y-4">
            {searchError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-700 dark:text-red-300 flex items-center justify-between gap-3"
              >
                <span>{searchError}</span>
                <button
                  type="button"
                  onClick={() => setSearchError(null)}
                  className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded cursor-pointer"
                  aria-label="Dismiss error"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-num text-2xl font-extrabold text-slate-900 dark:text-[#e8eef0]">
                    {sortedKeywords.length}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-[#8b969c]">
                    {activeSeed ? `keywords for “${activeSeed}”` : 'keywords loaded'}
                  </span>
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-[#f4f7f6] dark:bg-[#182422] text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] hover:bg-[#e5efed] dark:hover:bg-[#223430] cursor-pointer"
                  >
                    <span>
                      {activeFilterCount} {activeFilterCount === 1 ? 'filter' : 'filters'} active
                    </span>
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}

                {selectedVisibleCount > 0 && (
                  <span className="text-xs font-medium text-slate-500 dark:text-[#8b969c]">
                    · <strong className="font-mono-num text-slate-800 dark:text-[#e8eef0]">{selectedVisibleCount}</strong> selected
                  </span>
                )}
              </div>

              {/* Action Buttons Group */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!hasKeywords}
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      ctrMin: prev.ctrMin === '80' ? '' : '80',
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    filters.ctrMin === '80'
                      ? 'border-[#31756e] bg-[#31756e] text-white'
                      : 'border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e]'
                  }`}
                >
                  High CTR (80%+)
                </button>

                <button
                  type="button"
                  disabled={!hasKeywords}
                  onClick={() => {
                    setShowFilters((prev) => !prev);
                    setShowFrequency(false);
                  }}
                  className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    showFilters || activeFilterCount > 0
                      ? 'border-[#31756e] bg-[#f4f7f6] dark:bg-[#182422] text-[#255a55] dark:text-[#7aa39c]'
                      : 'border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e]'
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" aria-hidden="true" />
                  Filter
                </button>

                <button
                  type="button"
                  disabled={!hasKeywords}
                  onClick={() => {
                    setShowFrequency((prev) => !prev);
                    setShowFilters(false);
                  }}
                  className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    showFrequency
                      ? 'border-[#31756e] bg-[#f4f7f6] dark:bg-[#182422] text-[#255a55] dark:text-[#7aa39c]'
                      : 'border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e]'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                  Frequency
                </button>

                <button
                  type="button"
                  disabled={!hasKeywords}
                  onClick={() => handleNavigate('strategy')}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Tv className="w-3.5 h-3.5" aria-hidden="true" />
                  Home Tab Pack
                </button>

                <span className="hidden sm:inline-block w-px h-5 bg-slate-200 dark:bg-[#2c3639] mx-0.5" aria-hidden="true" />

                <button
                  type="button"
                  disabled={selectedVisibleCount === 0}
                  onClick={() => setDeleteOpen(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:text-red-600 hover:border-red-200 dark:hover:text-red-400 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Delete
                </button>

                <button
                  type="button"
                  disabled={sortedKeywords.length === 0}
                  onClick={() => handleCopyBulk(false)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy
                </button>

                <button
                  type="button"
                  disabled={sortedKeywords.length === 0}
                  onClick={() => handleCopyBulk(true)}
                  title="Copy comma-separated YouTube Studio tags packed within 500 characters"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Tags
                </button>

                <button
                  type="button"
                  disabled={sortedKeywords.length === 0}
                  onClick={() => setExportOpen(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Export
                </button>

                <button
                  type="button"
                  disabled={!hasKeywords}
                  onClick={() => setSaveOpen(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#31756e] hover:bg-[#255a55] text-white text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  Save
                </button>
              </div>
            </div>

            {/* Summary KPI Strip */}
            {hasKeywords && (
              <SummaryStrip
                keywords={sortedKeywords}
                totalBeforeFilter={keywords.length}
              />
            )}

            {/* Live Internet & YouTube Algorithm Research Panel (Google Search Grounded) */}
            {(algorithmInsight || progress.active) && (
              <AlgorithmResearchPanel
                seed={activeSeed}
                insight={algorithmInsight}
                isSearching={progress.active}
                onDrillDown={(kw) => {
                  setSeedInput(kw);
                  startSearch(kw);
                }}
              />
            )}

            {/* Collapsible Filter Panel */}
            {showFilters && hasKeywords && (
              <FilterPanel
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(DEFAULT_FILTERS)}
                onClose={() => setShowFilters(false)}
              />
            )}

            {/* Collapsible Word Frequency Analyzer */}
            {showFrequency && hasKeywords && (
              <WordFrequencyPanel
                keywords={sortedKeywords}
                seed={activeSeed}
                onFilterByPhrase={(phrase) => {
                  setFilters((prev) => ({ ...prev, contains: phrase }));
                  setShowFrequency(false);
                  showToast(`Filtered keywords containing "${phrase}"`);
                }}
                onClose={() => setShowFrequency(false)}
              />
            )}

            {/* Sortable Keyword Data Grid */}
            <KeywordTable
              keywords={sortedKeywords}
              totalUnfiltered={keywords.length}
              selectedIds={selectedIds}
              sortField={sortField}
              sortDirection={sortDirection}
              isSearching={progress.active}
              copiedId={copiedId}
              onToggleSelectAll={handleToggleSelectAll}
              onToggleSelect={handleToggleSelect}
              onSort={handleSort}
              onDrillDown={(kw) => {
                setSeedInput(kw);
                startSearch(kw);
              }}
              onCopyOne={handleCopyOne}
              onResetFilters={() => setFilters(DEFAULT_FILTERS)}
              onQuickStart={() => {
                const sample = 'ai tools for productivity';
                setSeedInput(sample);
                startSearch(sample);
              }}
            />

            {/* Transparent scoring note */}
            <p className="text-center text-xs text-slate-500 dark:text-[#8b969c] pt-1">
              Keywords combine live YouTube autocomplete, Google web autocomplete, and live internet research on YouTube algorithm CTR trends—ranked by CTR %, Home Tab potential, and Popularity Score.
            </p>
          </div>
        </section>

        {/* Home Tab & YouTube Studio Packaging Section */}
        <ViralStudioPack
          seed={activeSeed}
          keywords={sortedKeywords.length > 0 ? sortedKeywords : keywords}
          strategy={strategy}
          loadingStrategy={loadingStrategy}
          strategyError={strategyError}
          onRegenerateStrategy={() =>
            void fetchViralStrategy(
              activeSeed,
              country,
              language,
              sortedKeywords.length > 0 ? sortedKeywords : keywords,
              algorithmInsight
            )
          }
        />

        {/* Saved Keyword Lists */}
        <SavedListsSection
          lists={savedLists}
          onLoad={handleLoadSavedList}
          onDelete={handleDeleteSavedList}
          onExportList={(kws, seed) => exportKeywordsFile(kws, 'csv', seed)}
        />

        {/* Creator Workflow & FAQ */}
        <GuideSection />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#151b1d] py-7">
        <div className="max-w-[1280px] mx-auto px-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-[#8b969c]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 dark:text-[#e8eef0]">TubePulse Keywords</span>
            <span aria-hidden="true">·</span>
            <span>YouTube Search, Shorts &amp; Home Tab Keyword Research</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('finder')}
              className="hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
            >
              Keyword Finder
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('strategy')}
              className="hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
            >
              Home Tab Pack
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('saved')}
              className="hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
            >
              Saved Lists
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('guide')}
              className="hover:text-slate-900 dark:hover:text-[#e8eef0] cursor-pointer"
            >
              FAQ
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ProgressModal progress={progress} onStop={handleStopSearch} />

      <ExportModal
        open={exportOpen}
        totalCount={sortedKeywords.length}
        selectedCount={selectedVisibleCount}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
      />

      <DeleteModal
        open={deleteOpen}
        count={selectedVisibleCount}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteSelected}
      />

      <SaveListModal
        open={saveOpen}
        defaultName={activeSeed ? `${activeSeed} (${country.toUpperCase()})` : 'YouTube Keyword List'}
        keywordCount={keywords.length}
        onClose={() => setSaveOpen(false)}
        onSave={handleSaveList}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-[#e8eef0] text-white dark:text-[#121618] text-xs font-semibold shadow-lg"
        >
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
