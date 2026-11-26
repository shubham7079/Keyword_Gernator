import React, { useState } from 'react';
import { Check, Copy, CornerDownRight, ExternalLink, Globe } from 'lucide-react';
import { AlgorithmInsight } from '../types';

interface AlgorithmResearchPanelProps {
  seed: string;
  insight: AlgorithmInsight | null;
  isSearching: boolean;
  onDrillDown: (keyword: string) => void;
}

export const AlgorithmResearchPanel: React.FC<AlgorithmResearchPanelProps> = ({
  seed,
  insight,
  isSearching,
  onDrillDown,
}) => {
  const [copiedKw, setCopiedKw] = useState<string | null>(null);

  if (!insight && !isSearching) return null;

  const handleCopy = async (kw: string) => {
    try {
      await navigator.clipboard.writeText(kw);
      setCopiedKw(kw);
      setTimeout(() => setCopiedKw(null), 1500);
    } catch {
      // ignore
    }
  };

  if (isSearching && !insight) {
    return (
      <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5 animate-pulse">
        <div className="h-3.5 w-52 bg-slate-200 dark:bg-[#2c3639] rounded mb-3" />
        <div className="h-4 w-3/4 bg-slate-100 dark:bg-[#232b2e] rounded mb-2" />
        <div className="h-4 w-2/3 bg-slate-100 dark:bg-[#232b2e] rounded" />
      </div>
    );
  }

  if (!insight) return null;

  return (
    <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl overflow-hidden">
      {/* Top Research Summary */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-[#232b2e] flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] mb-1">
            <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Live Internet &amp; YouTube Algorithm Research</span>
            {insight.groundedLive && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-[#3b474b]">·</span>
                <span className="text-slate-500 dark:text-[#8b969c] font-medium">
                  Grounded across {insight.sources.length} live web sources
                </span>
              </>
            )}
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0]">
            What Drives High CTR for “{seed}” Right Now
          </h3>
          <p className="text-sm text-slate-600 dark:text-[#9aa6ad] mt-1 leading-relaxed">
            {insight.summary}
          </p>
        </div>
      </div>

      {/* Main 2-column content: Standout High-CTR Keywords + Winning Algo Angles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 dark:divide-[#232b2e]">
        {/* Left 7 cols: Top Real High-CTR Keywords */}
        <div className="lg:col-span-7 p-5">
          <h4 className="text-xs font-bold text-slate-700 dark:text-[#d5dce0] mb-3">
            Standout High-CTR Keywords (Verified via Web &amp; YouTube Signals)
          </h4>
          <div className="divide-y divide-slate-100 dark:divide-[#232b2e]">
            {insight.topHighCtrKeywords.map((item, idx) => (
              <div
                key={`${item.keyword}-${idx}`}
                className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-sm font-bold text-slate-900 dark:text-[#e8eef0]">
                      {item.keyword}
                    </span>
                    <span className="text-xs font-semibold text-[#255a55] dark:text-[#7aa39c]">
                      · {item.trigger}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-[#9aa6ad] mt-0.5 leading-snug">
                    {item.whyItGetsClicks}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.keyword)}
                    title="Copy high-CTR keyword"
                    aria-label={`Copy ${item.keyword}`}
                    className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#9aa6ad] dark:hover:text-white dark:hover:bg-[#232b2e] cursor-pointer"
                  >
                    {copiedKw === item.keyword ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDrillDown(item.keyword)}
                    title="Research 50+ sub-keywords for this phrase"
                    aria-label={`Drill down into ${item.keyword}`}
                    className="p-1.5 rounded text-slate-500 hover:text-[#255a55] hover:bg-slate-100 dark:text-[#9aa6ad] dark:hover:text-[#7aa39c] dark:hover:bg-[#232b2e] cursor-pointer"
                  >
                    <CornerDownRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 cols: Algorithm Angles + Thumbnail Cues */}
        <div className="lg:col-span-5 p-5 space-y-5">
          {insight.winningAngles.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-[#d5dce0] mb-2.5">
                Winning YouTube Algorithm Angles
              </h4>
              <ol className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-[#9aa6ad]">
                {insight.winningAngles.map((angle, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono-num font-bold text-[#255a55] dark:text-[#7aa39c] shrink-0">
                      0{i + 1}.
                    </span>
                    <span>{angle}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {insight.thumbnailCues.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-[#232b2e]">
              <h4 className="text-xs font-bold text-slate-700 dark:text-[#d5dce0] mb-2">
                Home Tab Thumbnail &amp; Click Cues
              </h4>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#9aa6ad]">
                {insight.thumbnailCues.map((cue, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-slate-400 dark:text-[#6e7b82]" aria-hidden="true">—</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Grounded Live Sources Footer */}
      {insight.sources.length > 0 && (
        <div className="px-5 py-3 bg-slate-50/70 dark:bg-[#151b1d] border-t border-slate-100 dark:border-[#232b2e] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <span className="font-semibold text-slate-500 dark:text-[#8b969c]">
            Live Research Sources:
          </span>
          {insight.sources.map((src, idx) => (
            <React.Fragment key={src.url}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-slate-300 dark:text-[#3b474b]">
                  ·
                </span>
              )}
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#255a55] dark:text-[#7aa39c] hover:underline font-medium max-w-[240px] truncate"
                title={src.title}
              >
                <span className="truncate">{src.title}</span>
                <ExternalLink className="w-3 h-3 shrink-0 opacity-70" aria-hidden="true" />
              </a>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
