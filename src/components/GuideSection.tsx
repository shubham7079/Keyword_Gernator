import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How does TubePulse find 50+ real YouTube keywords for one topic?',
    a: 'It queries live YouTube autocomplete and Google web autocomplete across multiple expansion waves—core intents, viral modifiers, A–Z long-tail suffixes, and wildcard (*) mid-phrase slots—then enriches any remaining niche gaps so every search returns at least 50 scored phrases viewers actually type.',
  },
  {
    q: 'How do keywords help a video appear on viewers’ YouTube Home Tabs?',
    a: 'YouTube’s Home Tab (Browse) recommends videos based on viewer interest clusters, click-through rate (CTR), and watch time. Keywords flagged with a high Home Tab % combine real search demand with curiosity, comparison, or outcome framing—giving you exact topics viewers click when scrolling their Home feed.',
  },
  {
    q: 'What do AP, Difficulty, Hot, and Popularity Score mean?',
    a: 'AP (Autocomplete Position, #1–#15) shows how high YouTube suggested the phrase—lower is stronger. Popularity Score (0–100) ranks relative demand across your result list. Difficulty (1 Low – 10 High) estimates competition based on phrase length and cross-platform demand. Hot highlights fast-rising, high-engagement phrases.',
  },
  {
    q: 'How do wildcard (*) searches work?',
    a: 'Put an asterisk (*) where you want YouTube autocomplete to fill in the blank—for example "best * workout" or "how to * on youtube". TubePulse expands the wildcard across high-intent words and letters to uncover mid-phrase viral topics competitors miss.',
  },
  {
    q: 'Where should I put the keywords in YouTube Studio?',
    a: 'Place your strongest Home-Tab-ready phrase in the video title, weave 3–5 closely related keywords naturally into the first two lines of the description, paste the auto-fitted 500-character tag block into Video Tags, and add 8–10 broad niche phrases under Studio → Settings → Channel → Keywords.',
  },
];

export const GuideSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section id="guide" className="py-12 border-t border-slate-200/80 dark:border-[#232b2e]">
      <div className="max-w-[1040px] mx-auto px-5 space-y-12">
        {/* 3-Step Workflow */}
        <div>
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-xs font-semibold text-[#255a55] dark:text-[#7aa39c] mb-1.5">
              Creator Workflow
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-[#e8eef0] [text-wrap:balance]">
              From One Topic Seed to Search &amp; Home Tab Reach
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5">
              <div className="font-mono-num text-xs font-bold text-[#255a55] dark:text-[#7aa39c] mb-2">
                01. Target Your Market
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0] mb-1.5">
                Match Audience Country &amp; Language
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#9aa6ad] leading-relaxed">
                Select your audience country and language in Market Options so live YouTube and web autocomplete reflect local phrasing and trends.
              </p>
            </div>

            <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5">
              <div className="font-mono-num text-xs font-bold text-[#255a55] dark:text-[#7aa39c] mb-2">
                02. Filter for Low-Diff Winners
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0] mb-1.5">
                Sort by Score, AP &amp; Home Tab %
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#9aa6ad] leading-relaxed">
                Use the Filter panel and Word Frequency analyzer to isolate 3–5 word phrases with High Home Tab % and Low-to-Med difficulty.
              </p>
            </div>

            <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl p-5">
              <div className="font-mono-num text-xs font-bold text-[#255a55] dark:text-[#7aa39c] mb-2">
                03. Ship to YouTube Studio
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-[#e8eef0] mb-1.5">
                Copy Titles, 500-Char Tags &amp; Shorts Hooks
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#9aa6ad] leading-relaxed">
                Grab a high-CTR title, copy the auto-fitted 500-character Video Tags and Channel Keywords, or export CSV/Excel to plan a full content calendar.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-[#e8eef0] mb-4 text-center">
            Frequently Asked Questions
          </h2>
          <div className="bg-white dark:bg-[#1a2023] border border-slate-200 dark:border-[#2c3639] rounded-xl divide-y divide-slate-200/80 dark:divide-[#2c3639]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-[#1f2629] transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-bold text-slate-900 dark:text-[#e8eef0]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-[#9aa6ad]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
