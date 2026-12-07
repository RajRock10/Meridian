import { Bookmark, Music2, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TOPIC_METADATA } from '../data/editorialEdition';
import type { NewsCategory, NewsItem } from '../types/news';
import { formatRelativeTime } from '../utils/personalization';
import { getSoundtrackProfile } from '../utils/soundtrackEngine';
import { SmartNewsImage } from './SmartNewsImage';

interface HeroBentoProps {
  leadStory: NewsItem;
  secondaryStories: NewsItem[];
  activeCategory: NewsCategory;
  showSavedOnly: boolean;
  totalMatchingCount: number;
  bookmarkedIds: string[];
  onOpenStory: (item: NewsItem, autoPlaylist?: boolean) => void;
  onToggleBookmark: (id: string) => void;
}

const CATEGORY_CTA_BG: Record<string, string> = {
  All: 'bg-blue-600 hover:bg-blue-500 aurora:bg-emerald-500 aurora:hover:bg-emerald-400 aurora:text-slate-950',
  'AI & Models': 'bg-indigo-600 hover:bg-indigo-500',
  'Tech & Chips': 'bg-teal-600 hover:bg-teal-500',
  'World Affairs': 'bg-rose-600 hover:bg-rose-500',
  'Science & Space': 'bg-sky-600 hover:bg-sky-500',
  'Climate & Energy': 'bg-amber-600 hover:bg-amber-500',
};

export function HeroBento({
  leadStory,
  secondaryStories,
  activeCategory,
  showSavedOnly,
  totalMatchingCount,
  bookmarkedIds,
  onOpenStory,
  onToggleBookmark,
}: HeroBentoProps) {
  const isLeadSaved = bookmarkedIds.includes(leadStory.id);
  const ctaClass = showSavedOnly
    ? 'bg-rose-600 hover:bg-rose-500'
    : (CATEGORY_CTA_BG[activeCategory] ?? CATEGORY_CTA_BG.All);
  const hasSecondary = secondaryStories.length > 0;
  const soundtrack = getSoundtrackProfile(leadStory.topicKey);
  const isStartHeroScope = activeCategory === 'All' && !showSavedOnly;
  const startHeroImage =
    isStartHeroScope && leadStory.id === 'ed-ai-optical-clusters'
      ? '/src/assets/images/hero_optical_photonics_1796567480902.jpg'
      : leadStory.imageUrl;

  return (
    <section
      id="headlines"
      aria-label="Top visual headlines"
      className="scroll-mt-20 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10"
    >
      {(activeCategory !== 'All' || showSavedOnly) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={`text-xs font-semibold ${TOPIC_METADATA[leadStory.topicKey].accentText}`}>
              {showSavedOnly ? 'Saved Collection' : 'Focused Channel'}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 dark:text-white aurora:text-cyan-50 tracking-tight">
              {showSavedOnly ? 'Your Saved Visual Dispatches' : `${activeCategory} Highlights`}
            </h2>
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 aurora:text-teal-300/80 tabular-nums">
            {totalMatchingCount} visual {totalMatchingCount === 1 ? 'story' : 'stories'} ready
          </p>
        </div>
      )}

      <motion.div
        key={`${activeCategory}-${showSavedOnly ? 'saved' : 'live'}`}
        initial={{ opacity: 0.01, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <motion.article
          key={leadStory.id}
          initial={{ opacity: 0.85, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className={`${hasSecondary ? 'lg:col-span-7' : 'lg:col-span-12'} relative rounded-2xl overflow-hidden bg-slate-900 min-h-[400px] sm:min-h-[460px] flex flex-col justify-end group border border-slate-200/40 dark:border-slate-800 shadow-sm hover:shadow-xl transition-shadow duration-300`}
        >
          <div className="absolute inset-0 overflow-hidden">
            <SmartNewsImage
              src={startHeroImage}
              fallbackSrc={
                isStartHeroScope && leadStory.id === 'ed-ai-optical-clusters'
                  ? leadStory.imageUrl
                  : leadStory.fallbackImageUrl
              }
              alt={leadStory.title}
              categoryLabel={leadStory.category}
              className="w-full h-full object-cover animate-ken-burns transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/20"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 p-5 sm:p-8 flex flex-col gap-3">
            <div className="flex items-start sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-200">
                <span className="text-sky-300 aurora:text-emerald-300 font-semibold whitespace-nowrap">
                  {leadStory.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{leadStory.source}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums whitespace-nowrap">
                  {formatRelativeTime(leadStory.publishedAt)}
                </span>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.82 }}
                animate={isLeadSaved ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                transition={{ duration: 0.22 }}
                aria-label={isLeadSaved ? `Remove '${leadStory.title}' from saved` : `Save '${leadStory.title}'`}
                onClick={() => onToggleBookmark(leadStory.id)}
                className="p-2 rounded-lg bg-slate-950/60 hover:bg-slate-950/85 text-white border border-white/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <Bookmark
                  className={`w-4 h-4 transition-colors ${isLeadSaved ? 'fill-rose-500 text-rose-500' : ''}`}
                  aria-hidden="true"
                />
              </motion.button>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-tight text-balance"
            >
              <button
                type="button"
                onClick={() => onOpenStory(leadStory)}
                className="text-left hover:text-blue-200 aurora:hover:text-emerald-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 aurora:focus-visible:ring-emerald-400/70 rounded-sm"
              >
                {leadStory.title}
              </button>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-base text-slate-200/90 max-w-2xl line-clamp-2"
            >
              {leadStory.summary}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="pt-1 flex flex-wrap items-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onOpenStory(leadStory)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${ctaClass}`}
              >
                {leadStory.mediaType === 'video' ? (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Watch Visual Brief</span>
                    {leadStory.videoDuration && (
                      <span className="font-mono-tabular opacity-80">{leadStory.videoDuration}</span>
                    )}
                  </>
                ) : (
                  <span>Open Visual Story</span>
                )}
              </motion.button>

              {leadStory.mediaType === 'video' && (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                  <Music2 className="w-3.5 h-3.5 text-sky-300 aurora:text-emerald-300" aria-hidden="true" />
                  <span>Score: {soundtrack.trackName}</span>
                </span>
              )}
            </motion.div>
          </div>
        </motion.article>

        {hasSecondary && (
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {secondaryStories.map((item, idx) => {
              const meta = TOPIC_METADATA[item.topicKey];
              const isSaved = bookmarkedIds.includes(item.id);
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ y: -4, x: -2 }}
                  transition={{ duration: 0.26, delay: 0.05 * (idx + 1), ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 flex gap-4 p-3.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 aurora:bg-[#081F25]/95 border border-slate-200/85 dark:border-slate-800/80 aurora:border-teal-800/70 hover:border-slate-300 dark:hover:border-slate-700 aurora:hover:border-emerald-400/60 hover:shadow-xl transition-all duration-200 group"
                >
                <button
                  type="button"
                  onClick={() => onOpenStory(item)}
                  aria-label={`View ${item.title}`}
                  className="relative w-32 sm:w-40 aspect-[4/3] rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 aurora:bg-teal-950 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <SmartNewsImage
                    src={
                      isStartHeroScope && item.id === 'ed-ai-optical-clusters'
                        ? '/src/assets/images/hero_optical_photonics_1796567480902.jpg'
                        : item.imageUrl
                    }
                    fallbackSrc={
                      isStartHeroScope && item.id === 'ed-ai-optical-clusters'
                        ? item.imageUrl
                        : item.fallbackImageUrl
                    }
                    alt={item.title}
                    categoryLabel={item.category}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                  />
                  {item.mediaType === 'video' && (
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[11px] font-mono-tabular">
                      <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                      {item.videoDuration ?? '02:00'}
                    </span>
                  )}
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold truncate ${meta.accentText}`}>
                        {item.category}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.8 }}
                        aria-label={isSaved ? `Remove '${item.title}' from saved` : `Save '${item.title}'`}
                        onClick={() => onToggleBookmark(item.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-600 text-rose-600 dark:fill-rose-400 dark:text-rose-400' : ''}`}
                          aria-hidden="true"
                        />
                      </motion.button>
                    </div>

                    <h2 className="mt-1 font-display text-base sm:text-lg font-semibold text-slate-950 dark:text-slate-100 aurora:text-cyan-50 leading-snug line-clamp-2 text-balance">
                      <button
                        type="button"
                        onClick={() => onOpenStory(item)}
                        className="text-left hover:text-blue-600 dark:hover:text-blue-400 aurora:hover:text-emerald-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 aurora:focus-visible:ring-emerald-400/70 rounded-sm"
                      >
                        {item.title}
                      </button>
                    </h2>
                  </div>

                  <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 aurora:text-teal-300/75">
                    <span className="truncate">{item.source}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums shrink-0">
                      {formatRelativeTime(item.publishedAt)}
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
          </div>
        )}
      </motion.div>
    </section>
  );
}
