import { Bookmark, ChevronDown, Play, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { TOPIC_METADATA } from '../data/editorialEdition';
import type { NewsCategory, NewsItem } from '../types/news';
import { formatRelativeTime } from '../utils/personalization';
import { SmartNewsImage } from './SmartNewsImage';

interface NewsVisualGridProps {
  items: NewsItem[];
  activeCategory: NewsCategory;
  showSavedOnly: boolean;
  searchQuery: string;
  bookmarkedIds: string[];
  visibleCount: number;
  onShowMore: () => void;
  onResetFilters: () => void;
  onOpenStory: (item: NewsItem) => void;
  onToggleBookmark: (id: string) => void;
}

export function NewsVisualGrid({
  items,
  activeCategory,
  showSavedOnly,
  searchQuery,
  bookmarkedIds,
  visibleCount,
  onShowMore,
  onResetFilters,
  onOpenStory,
  onToggleBookmark,
}: NewsVisualGridProps) {
  const visibleItems = items.slice(0, visibleCount);
  const hasMore = visibleItems.length < items.length;

  const sectionTitle = showSavedOnly
    ? 'Your Saved Visual Dispatches'
    : activeCategory === 'All'
      ? 'Photojournalism'
      : `${activeCategory} Visual Feed`;

  return (
    <section
      id="visual-feed"
      aria-labelledby="visual-feed-heading"
      className="scroll-mt-20 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
        <div>
          <h2
            id="visual-feed-heading"
            className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white aurora:text-cyan-50 tracking-tight text-balance"
          >
            {sectionTitle}
          </h2>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 aurora:text-teal-300/80 tabular-nums">
          Showing {visibleItems.length} of {items.length} visual stories
          {searchQuery ? ` matching "${searchQuery}"` : ''}
        </p>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 aurora:border-teal-800/70 bg-white/90 dark:bg-slate-900/90 aurora:bg-[#081F25]/90 backdrop-blur-sm p-10 text-center flex flex-col items-center gap-3">
          <p className="font-display text-xl font-semibold text-slate-900 dark:text-white aurora:text-cyan-50">
            No matching stories found
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 aurora:text-teal-200/75 max-w-md">
            {showSavedOnly
              ? 'Save any headline or video dispatch with the bookmark icon to keep it in your reading list.'
              : 'Try broadening your search terms or switching back to all current affairs and technology topics.'}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 aurora:bg-emerald-500 aurora:hover:bg-emerald-400 text-white aurora:text-slate-950 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <>
          <motion.div
            key={`${activeCategory}-${showSavedOnly ? 'saved' : 'all'}`}
            initial={{ opacity: 0.01, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {visibleItems.map((item, idx) => {
              const meta = TOPIC_METADATA[item.topicKey];
              const isSaved = bookmarkedIds.includes(item.id);
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 12, scale: 0.985 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 'some', margin: '80px 0px' }}
                  whileHover={{ y: -5 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min((idx % 3) * 0.03, 0.08),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group rounded-2xl overflow-hidden bg-white/95 dark:bg-slate-900/95 aurora:bg-[#081F25]/95 border border-slate-200/85 dark:border-slate-800/80 aurora:border-teal-800/70 hover:border-slate-300 dark:hover:border-slate-700 aurora:hover:border-emerald-400/70 hover:shadow-xl transition-all duration-200 flex flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800 aurora:bg-teal-950">
                    <button
                      type="button"
                      onClick={() => onOpenStory(item)}
                      aria-label={`Open ${item.title}`}
                      className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400"
                    >
                      <SmartNewsImage
                        src={item.imageUrl}
                        fallbackSrc={item.fallbackImageUrl}
                        alt={item.title}
                        categoryLabel={item.category}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    </button>

                    {item.mediaType === 'video' && (
                      <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/80 text-white text-xs font-mono-tabular">
                        <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>{item.videoDuration ?? '02:00'}</span>
                      </span>
                    )}

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.8 }}
                      animate={isSaved ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                      transition={{ duration: 0.2 }}
                      aria-label={isSaved ? `Remove '${item.title}' from saved` : `Save '${item.title}'`}
                      onClick={() => onToggleBookmark(item.id)}
                      className="absolute top-3 right-3 p-2 rounded-lg bg-slate-950/65 hover:bg-slate-950/85 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Bookmark
                        className={`w-4 h-4 transition-colors ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`}
                        aria-hidden="true"
                      />
                    </motion.button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className={`h-0.5 w-9 rounded-full mb-3 transition-transform duration-300 origin-left group-hover:scale-x-150 ${meta.accentBar}`} aria-hidden="true" />
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 aurora:text-teal-300/75">
                        <span className={`font-semibold ${meta.accentText}`}>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.source}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums shrink-0">
                          {formatRelativeTime(item.publishedAt)}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-lg font-semibold text-slate-950 dark:text-slate-100 aurora:text-cyan-50 leading-snug line-clamp-2 text-balance">
                        <button
                          type="button"
                          onClick={() => onOpenStory(item)}
                          className="text-left hover:text-blue-600 dark:hover:text-blue-400 aurora:hover:text-emerald-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 aurora:focus-visible:ring-emerald-400/70 rounded-sm"
                        >
                          {item.title}
                        </button>
                      </h3>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 aurora:border-teal-800/60 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onOpenStory(item)}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 aurora:text-emerald-300 hover:underline cursor-pointer"
                      >
                        {item.mediaType === 'video' ? 'Play briefing' : 'View brief'}
                      </button>
                      <span className="text-xs text-slate-400 dark:text-slate-500 aurora:text-teal-400/70">
                        {item.isLiveFeed ? 'Live wire' : 'Visual desk'}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>

          {hasMore && (
            <div className="mt-10 flex justify-center">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onShowMore}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-white/90 dark:bg-slate-900/90 aurora:bg-[#081F25]/90 backdrop-blur-sm border border-slate-200 dark:border-slate-800 aurora:border-teal-800/70 text-slate-900 dark:text-slate-100 aurora:text-cyan-50 hover:border-blue-500 aurora:hover:border-emerald-400 hover:text-blue-600 dark:hover:text-blue-400 aurora:hover:text-emerald-300 transition-colors shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400"
              >
                <span>Load More Visual Stories</span>
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
