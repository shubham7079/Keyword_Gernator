import React from 'react';

interface HeaderProps {
  activeSection: 'finder' | 'strategy' | 'saved' | 'guide';
  savedCount: number;
  hasResults: boolean;
  onNavigate: (section: 'finder' | 'strategy' | 'saved' | 'guide') => void;
  onPrimaryAction: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  savedCount,
  hasResults,
  onNavigate,
  onPrimaryAction,
}) => {
  const navItems: Array<{ id: 'finder' | 'strategy' | 'saved' | 'guide'; label: string }> = [
    { id: 'finder', label: 'Keyword Finder' },
    { id: 'strategy', label: 'Home Tab Pack' },
    { id: 'saved', label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved Lists' },
    { id: 'guide', label: 'How It Works' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-[#2c3639] bg-[#fafbfc]/92 dark:bg-[#121618]/90 backdrop-blur-md">
      <div className="max-w-[1280px] mx-auto px-5 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line typographic wordmark */}
        <a
          href="#finder"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('finder');
          }}
          className="inline-flex items-baseline gap-1 text-[1.05rem] tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31756e] rounded"
        >
          <span className="font-semibold text-slate-900 dark:text-[#e8eef0]">TubePulse</span>
          <span className="font-extrabold text-[#255a55] dark:text-[#7aa39c]">Keywords</span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31756e] rounded ${
                  isActive
                    ? 'text-[#255a55] dark:text-[#7aa39c]'
                    : 'text-slate-600 dark:text-[#9aa6ad] hover:text-slate-900 dark:hover:text-[#e8eef0]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#31756e] dark:bg-[#7aa39c]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="h-10 px-4 rounded-lg bg-[#31756e] hover:bg-[#255a55] dark:bg-[#3a6e68] dark:hover:bg-[#45827b] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#31756e]"
          >
            {hasResults ? 'Export CSV' : 'Start Research'}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-5 px-5 py-2 border-t border-slate-200/70 dark:border-[#2c3639]/70 overflow-x-auto"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`text-xs font-semibold whitespace-nowrap shrink-0 py-1 ${
              activeSection === item.id
                ? 'text-[#255a55] dark:text-[#7aa39c] underline underline-offset-4'
                : 'text-slate-600 dark:text-[#9aa6ad]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
