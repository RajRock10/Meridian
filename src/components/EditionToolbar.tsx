import { Bookmark, RefreshCw, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { NEWS_CATEGORIES } from '../data/editorialEdition';
import type { NewsCategory } from '../types/news';
import { THEME_MODES, THEME_MODE_ORDER, type ThemeMode } from '../utils/themeModes';

interface EditionToolbarProps {
  activeCategory: NewsCategory;
  categoryCounts: Record<NewsCategory, number>;
  onSelectCategory: (cat: NewsCategory) => void;
  showSavedOnly: boolean;
  onToggleSavedOnly: () => void;
  savedCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isRefreshing: boolean;
  onRefresh: () => void;
  lastUpdatedLabel: string;
  liveSourceCount: number;
  themeMode: ThemeMode;
  onSelectThemeMode: (mode: ThemeMode) => void;
}

const ACTIVE_TAB_STYLES: Record<NewsCategory, string> = {
  All: 'bg-blue-600 aurora:bg-emerald-500 text-white aurora:text-slate-950 shadow-sm',
  'AI & Models': 'bg-indigo-600 aurora:bg-teal-500 text-white aurora:text-slate-950 shadow-sm',
  'Tech & Chips': 'bg-teal-600 aurora:bg-cyan-500 text-white aurora:text-slate-950 shadow-sm',
  'World Affairs': 'bg-rose-600 aurora:bg-emerald-500 text-white aurora:text-slate-950 shadow-sm',
  'Science & Space': 'bg-sky-600 aurora:bg-cyan-500 text-white aurora:text-slate-950 shadow-sm',
  'Climate & Energy': 'bg-amber-600 aurora:bg-teal-400 text-white aurora:text-slate-950 shadow-sm',
};

export function EditionToolbar({
  activeCategory,
  categoryCounts,
  onSelectCategory,
  showSavedOnly,
  onToggleSavedOnly,
  savedCount,
  searchQuery,
  onSearchChange,
  isRefreshing,
  onRefresh,
  lastUpdatedLabel,
  liveSourceCount,
  themeMode,
  onSelectThemeMode,
}: EditionToolbarProps) {
  return (
    <section
      aria-label="Feed controls and filters"
      className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          <div
            role="tablist"
            aria-label="News categories"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/80 dark:bg-slate-900/90 aurora:bg-[#072026]/90 backdrop-blur-sm border border-slate-200/80 dark:border-slate-800 aurora:border-teal-800/70"
          >
            {NEWS_CATEGORIES.map((category) => {
              const isSelected = !showSavedOnly && activeCategory === category;
              const count = categoryCounts[category] ?? 0;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    if (showSavedOnly) onToggleSavedOnly();
                    onSelectCategory(category);
                  }}
                  className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 flex items-center gap-1.5 ${
                    isSelected
                      ? 'text-white aurora:text-slate-950'
                      : 'text-slate-600 dark:text-slate-300 aurora:text-teal-100/80 hover:text-slate-950 dark:hover:text-white aurora:hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="edition-active-tab"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className={`absolute inset-0 rounded-lg ${ACTIVE_TAB_STYLES[category]}`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                  <span
                    className={`relative z-10 text-[11px] tabular-nums ${
                      isSelected
                        ? 'text-white/85 aurora:text-slate-900/80'
                        : 'text-slate-400 dark:text-slate-500 aurora:text-teal-400/70'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onToggleSavedOnly}
            aria-pressed={showSavedOnly}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              showSavedOnly
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white/85 dark:bg-slate-900/90 aurora:bg-[#072026]/90 text-slate-700 dark:text-slate-200 aurora:text-teal-100 border-slate-200 dark:border-slate-800 aurora:border-teal-800/70 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Saved ({savedCount})</span>
          </motion.button>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
          <div className="relative flex-1 min-w-[180px] sm:w-56">
            <label htmlFor="news-search-input" className="sr-only">
              Search headlines, AI, robotics, world news
            </label>
            <Search
              className="w-4 h-4 text-slate-400 dark:text-slate-500 aurora:text-teal-400/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="news-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search AI, space, policy..."
              className="w-full pl-9 pr-8 py-2 text-sm rounded-xl bg-white/85 dark:bg-slate-900/90 aurora:bg-[#072026]/90 border border-slate-200 dark:border-slate-800 aurora:border-teal-800/70 text-slate-900 dark:text-slate-100 aurora:text-cyan-50 placeholder:text-slate-400 dark:placeholder:text-slate-500 aurora:placeholder:text-teal-400/60 focus:outline-none focus:ring-2 focus:ring-blue-600 aurora:focus:ring-emerald-400"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleSavedOnly}
            aria-pressed={showSavedOnly}
            className={`sm:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              showSavedOnly
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white/85 dark:bg-slate-900/90 aurora:bg-[#072026]/90 text-slate-700 dark:text-slate-200 aurora:text-teal-100 border-slate-200 dark:border-slate-800 aurora:border-teal-800/70'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Saved ({savedCount})</span>
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh latest news feed"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/85 dark:bg-slate-900/90 aurora:bg-[#072026]/90 border border-slate-200 dark:border-slate-800 aurora:border-teal-800/70 text-slate-700 dark:text-slate-200 aurora:text-teal-100 hover:border-blue-500 aurora:hover:border-emerald-400 hover:text-blue-600 dark:hover:text-blue-400 aurora:hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600 dark:text-blue-400 aurora:text-emerald-400' : ''}`}
              aria-hidden="true"
            />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </motion.button>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 aurora:text-teal-200/75">
        <p>
          <span>
            {liveSourceCount > 0
              ? `Keyless Live Wire · ${liveSourceCount} public newsrooms synced`
              : 'Visual Editorial Edition · Instant local & cached dispatch'}
          </span>
          {' · '}
          <span className="tabular-nums whitespace-nowrap">Updated {lastUpdatedLabel}</span>
        </p>

        <div
          role="group"
          aria-label="Background color modes"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/85 dark:bg-slate-900/90 aurora:bg-[#072026]/95 border border-slate-200/80 dark:border-slate-800 aurora:border-teal-800/70 shadow-xs"
        >
          <span className="px-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 aurora:text-teal-300/80 hidden sm:inline whitespace-nowrap shrink-0">
            Color Mode:
          </span>
          {THEME_MODE_ORDER.map((modeId) => {
            const modeConfig = THEME_MODES[modeId];
            const isSelected = themeMode === modeId;
            return (
              <button
                key={modeId}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectThemeMode(modeId)}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400 ${
                  isSelected
                    ? 'text-slate-950 dark:text-white aurora:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 aurora:text-teal-200/80 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="theme-mode-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-slate-100 dark:bg-slate-800 aurora:bg-emerald-400 shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative z-10 w-2.5 h-2.5 rounded-full border ${modeConfig.swatchClass}`}
                  aria-hidden="true"
                />
                <span className="relative z-10">{modeConfig.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feathered horizon hairline with animated sweep */}
      <div
        aria-hidden="true"
        className="mt-4 h-px w-full bg-gradient-to-r from-transparent via-slate-300/75 dark:via-slate-700/75 aurora:via-teal-600/60 to-transparent overflow-hidden"
      >
        <div className="w-1/4 h-full bg-gradient-to-r from-transparent via-blue-500/60 dark:via-sky-400/65 aurora:via-emerald-400/75 to-transparent animate-seam-sweep" />
      </div>
    </section>
  );
}
