import React, { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Tv } from 'lucide-react';
import { KeywordItem, ViralStrategy } from '../types';
import { packYouTubeTags } from '../utils/keywordMetrics';

interface ViralStudioPackProps {
  seed: string;
  keywords: KeywordItem[];
  strategy: ViralStrategy | null;
  loadingStrategy: boolean;
  strategyError: string | null;
  onRegenerateStrategy: () => void;
}

export const ViralStudioPack: React.FC<ViralStudioPackProps> = ({
  seed,
  keywords,
  strategy,
  loadingStrategy,
  strategyError,
  onRegenerateStrategy,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const videoTagsPack = useMemo(() => packYouTubeTags(keywords, 500), [keywords]);

  const channelTagsFormatted = useMemo(() => {
    const list =
      strategy && strategy.channelKeywords.length > 0
        ? strategy.channelKeywords
        : keywords
            .filter((k) => k.wordCount >= 2 && k.wordCount <= 4)
            .slice(0, 10)
            .map((k) => k.keyword);
    return list.join(', ');
  }, [strategy, keywords]);

  const shortsHashtags = useMemo(() => {
    const cleanWords = keywords
      .slice(0, 6)
      .map((k) =>
        '#' +
        k.keyword
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, '')
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .join('')
      )
      .filter((h) => h.length > 2);
    const unique = Array.from(new Set(['#shorts', ...cleanWords])).slice(0, 6);
    return unique.join(' ');
  }, [keywords]);

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  if (keywords.length === 0) {
    return (
      <section id="strategy" className="py-10 border-t border-slate-200/80 dark:border-[#232b2e]">
        <div className="max-w-[1280px] mx-auto px-5">
          <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-8 text-center">
            <Tv className="w-6 h-6 text-[#31756e] dark:text-[#7aa39c] mx-auto mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-[#e8eef0] mb-1">
              Home Tab &amp; Viral YouTube Studio Pack
            </h2>
            <p className="text-sm text-slate-500 dark:text-[#8b969c] max-w-lg mx-auto">
              Search any topic above to unlock high-CTR Home Tab titles, 500-character YouTube Studio tags, Shorts hooks, and channel keywords built directly from your top 50+ keywords.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="strategy" className="py-10 border-t border-slate-200/80 dark:border-[#232b2e]">
      <div className="max-w-[1280px] mx-auto px-5">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] mb-1">
              Home Tab &amp; YouTube Studio Packaging
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-[#e8eef0]">
              Turn “{seed}” Keywords into Home Tab Clicks
            </h2>
            <p className="text-sm text-slate-600 dark:text-[#9aa6ad] mt-1 max-w-2xl">
              Pair top searched autocomplete phrases with high-curiosity Browse framing so YouTube recommends your video on viewers’ Home tabs as well as Search results.
            </p>
          </div>

          <button
            type="button"
            onClick={onRegenerateStrategy}
            disabled={loadingStrategy}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-slate-200 dark:border-[#2c3639] bg-white dark:bg-[#1a2023] hover:bg-slate-50 dark:hover:bg-[#232b2e] text-xs font-semibold text-slate-800 dark:text-[#e8eef0] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingStrategy ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {loadingStrategy ? 'Building Home Tab Pack...' : 'Refresh Viral Angles'}
          </button>
        </div>

        {strategyError && (
          <div
            role="alert"
            className="mb-5 px-4 py-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-700 dark:text-red-300"
          >
            {strategyError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Viral Home Tab Titles & Shorts Hooks */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-[#232b2e] flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0]">
                    High-CTR Home Tab Video Titles
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#8b969c]">
                    Engineered to match live search queries while sparking curiosity on the Home feed
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-[#232b2e]">
                {loadingStrategy && !strategy ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="p-5 animate-pulse space-y-2">
                      <div className="h-4 w-3/4 bg-slate-200 dark:bg-[#2c3639] rounded" />
                      <div className="h-3 w-1/2 bg-slate-100 dark:bg-[#232b2e] rounded" />
                    </div>
                  ))
                ) : strategy && strategy.titles.length > 0 ? (
                  strategy.titles.map((item, idx) => {
                    const id = `title-${idx}`;
                    return (
                      <div
                        key={id}
                        className="px-5 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-[#1f2629] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#255a55] dark:text-[#7aa39c] mb-1">
                            0{idx + 1}. {item.angle}
                            <span className="text-slate-400 dark:text-[#6e7b82] mx-1.5">·</span>
                            <span className="font-mono-num text-slate-500 dark:text-[#8b969c]">
                              {item.title.length} chars
                            </span>
                          </div>
                          <p className="text-[15px] font-bold text-slate-900 dark:text-[#e8eef0] leading-snug">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-[#9aa6ad] mt-1">
                            {item.ctrReason}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => copyText(item.title, id)}
                          className="shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200 dark:border-[#2c3639] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-100 dark:hover:bg-[#232b2e] cursor-pointer"
                        >
                          {copiedKey === id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })
                ) : null}
              </div>
            </div>

            {/* Description Opener + Shorts Hooks */}
            <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-[#e8eef0]">
                    First-2-Lines Description Opener
                  </h3>
                  {strategy?.descriptionOpener && (
                    <button
                      type="button"
                      onClick={() => copyText(strategy.descriptionOpener, 'desc')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] hover:underline cursor-pointer"
                    >
                      {copiedKey === 'desc' ? 'Copied' : 'Copy opener'}
                    </button>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-[#d5dce0] bg-[#fafbfc] dark:bg-[#121618] border border-slate-200/80 dark:border-[#2c3639] rounded-lg p-3.5">
                  {loadingStrategy && !strategy
                    ? 'Drafting keyword-rich opening description...'
                    : strategy?.descriptionOpener ||
                      `Watch this complete guide to ${seed} covering ${keywords
                        .slice(0, 3)
                        .map((k) => k.keyword)
                        .join(', ')}.`}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-[#232b2e]">
                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-[#e8eef0]">
                    YouTube Shorts Viral Hooks (First 3 Seconds)
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyText(shortsHashtags, 'hashtags')}
                    className="text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] hover:underline cursor-pointer"
                  >
                    {copiedKey === 'hashtags' ? 'Hashtags copied' : 'Copy Shorts hashtags'}
                  </button>
                </div>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-[#d5dce0]">
                  {(strategy?.shortsHooks || []).map((hook, i) => (
                    <li key={i} className="flex items-start justify-between gap-3">
                      <span className="leading-snug">
                        <span className="font-mono-num text-xs text-slate-400 mr-2">0{i + 1}.</span>
                        {hook}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(hook, `hook-${i}`)}
                        aria-label="Copy Shorts hook"
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0 cursor-pointer"
                      >
                        {copiedKey === `hook-${i}` ? 'Copied' : 'Copy'}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs font-mono-num text-slate-500 dark:text-[#8b969c]">
                  Suggested hashtags: {shortsHashtags}
                </p>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Ready-to-paste YouTube Studio Tags & Channel Keywords + Home Tab Checklist */}
          <div className="lg:col-span-5 space-y-6">
            {/* 500-char Video Tags Box */}
            <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5">
              <div className="flex items-center justify-between gap-3 mb-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-[#e8eef0]">
                  YouTube Video Tags (Studio-Ready)
                </h3>
                <span className="font-mono-num text-xs font-semibold text-slate-500 dark:text-[#8b969c]">
                  {videoTagsPack.charCount} / 500 chars
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-[#8b969c] mb-3">
                Auto-packed with your highest-scoring phrases to fit YouTube Studio’s 500-character tag box without overflow.
              </p>
              <div className="p-3.5 rounded-lg bg-[#fafbfc] dark:bg-[#121618] border border-slate-200/80 dark:border-[#2c3639] text-xs leading-relaxed text-slate-800 dark:text-[#d5dce0] font-mono-num break-words">
                {videoTagsPack.formatted}
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 dark:text-[#8b969c]">
                  {videoTagsPack.tags.length} tags packed
                </span>
                <button
                  type="button"
                  onClick={() => copyText(videoTagsPack.formatted, 'video-tags')}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#31756e] hover:bg-[#255a55] text-white text-xs font-semibold cursor-pointer"
                >
                  {copiedKey === 'video-tags' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied Tags
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Video Tags
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Channel Keywords Box */}
            <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5">
              <div className="flex items-center justify-between gap-3 mb-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-[#e8eef0]">
                  Channel Keywords (YouTube Studio)
                </h3>
                <span className="font-mono-num text-xs text-slate-500 dark:text-[#8b969c]">
                  {channelTagsFormatted.length} / 500 chars
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-[#8b969c] mb-3">
                Paste into Studio → Settings → Channel → Basic info → Keywords so YouTube maps your channel to this viewer audience.
              </p>
              <div className="p-3.5 rounded-lg bg-[#fafbfc] dark:bg-[#121618] border border-slate-200/80 dark:border-[#2c3639] text-xs leading-relaxed text-slate-800 dark:text-[#d5dce0] font-mono-num">
                {channelTagsFormatted}
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => copyText(channelTagsFormatted, 'channel-tags')}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#2c3639] text-xs font-semibold text-slate-700 dark:text-[#d5dce0] hover:bg-slate-50 dark:hover:bg-[#232b2e] cursor-pointer"
                >
                  {copiedKey === 'channel-tags' ? 'Copied' : 'Copy Channel Keywords'}
                </button>
              </div>
            </div>

            {/* Home Tab Distribution Checklist */}
            {strategy && strategy.homeTabTips.length > 0 && (
              <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-[#e8eef0] mb-3">
                  Home Tab Algorithm Signals for This Topic
                </h3>
                <ol className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-[#9aa6ad]">
                  {strategy.homeTabTips.map((tip, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="font-mono-num font-bold text-[#255a55] dark:text-[#7aa39c] shrink-0">
                        0{i + 1}.
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
