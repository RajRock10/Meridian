import { Bookmark, Check, Play, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TOPIC_METADATA } from '../data/editorialEdition';
import type { TopicKey } from '../types/news';
import { formatRelativeTime, type PersonalizedNewsItem } from '../utils/personalization';
import { SmartNewsImage } from './SmartNewsImage';

interface ForYouSectionProps {
  recommendations: PersonalizedNewsItem[];
  selectedTopics: TopicKey[];
  bookmarkedIds: string[];
  onToggleTopic: (topic: TopicKey) => void;
  onOpenStory: (item: PersonalizedNewsItem) => void;
  onToggleBookmark: (id: string) => void;
}

const ALL_TOPICS: TopicKey[] = ['ai', 'tech', 'world', 'science', 'climate'];

export function ForYouSection({
  recommendations,
  selectedTopics,
  bookmarkedIds,
  onToggleTopic,
  onOpenStory,
  onToggleBookmark,
}: ForYouSectionProps) {
  return (
    <section
      id="for-you"
      aria-labelledby="for-you-heading"
      className="scroll-mt-20 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 aurora:text-emerald-300 mb-1">
            Personalized Desk
          </p>
          <h2
            id="for-you-heading"
            className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white aurora:text-cyan-50 tracking-tight text-balance"
          >
            Recommended For You
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 aurora:text-teal-300/80 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Your Interests:</span>
          </span>
          {ALL_TOPICS.map((topic) => {
            const active = selectedTopics.includes(topic);
            const meta = TOPIC_METADATA[topic];
            return (
              <motion.button
                key={topic}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.94 }}
                aria-pressed={active}
                onClick={() => onToggleTopic(topic)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 aurora:focus-visible:ring-emerald-400 ${
                  active
                    ? 'bg-indigo-600 aurora:bg-emerald-500 text-white aurora:text-slate-950 border-indigo-600 aurora:border-emerald-400 shadow-sm'
                    : 'bg-white/85 dark:bg-slate-900/90 aurora:bg-[#081F25]/90 text-slate-600 dark:text-slate-300 aurora:text-teal-100/85 border-slate-200 dark:border-slate-800 aurora:border-teal-800/70 hover:border-indigo-400 dark:hover:border-indigo-500 aurora:hover:border-emerald-400'
                }`}
              >
                {active && <Check className="w-3 h-3" aria-hidden="true" />}
                <span>{meta.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <AnimatePresence mode="popLayout">
          {recommendations.map((item, idx) => {
            const meta = TOPIC_METADATA[item.topicKey];
            const isSaved = bookmarkedIds.includes(item.id);

            return (
              <motion.article
                layout
                key={item.id}
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 'some', margin: '80px 0px' }}
                exit={{ opacity: 0, scale: 0.96 }}
                whileHover={{ y: -5 }}
                transition={{
                  duration: 0.2,
                  delay: idx * 0.025,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group rounded-2xl overflow-hidden bg-white/95 dark:bg-slate-900/95 aurora:bg-[#081F25]/95 border border-slate-200/85 dark:border-slate-800/80 aurora:border-teal-800/70 hover:border-indigo-400/60 dark:hover:border-indigo-500/60 aurora:hover:border-emerald-400/70 hover:shadow-xl transition-all duration-200 flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800 aurora:bg-teal-950">
                  <button
                    type="button"
                    onClick={() => onOpenStory(item)}
                    aria-label={`Open recommended story ${item.title}`}
                    className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <SmartNewsImage
                      src={item.imageUrl}
                      fallbackSrc={item.fallbackImageUrl}
                      alt={item.title}
                      categoryLabel={item.category}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                    />
                  </button>
                  {item.mediaType === 'video' && (
                    <span className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/80 text-white text-[11px] font-mono-tabular">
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
                    className="absolute top-2.5 right-2.5 p-2 rounded-lg bg-slate-950/65 hover:bg-slate-950/85 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 transition-colors ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`}
                      aria-hidden="true"
                    />
                  </motion.button>
                </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className={`h-0.5 w-8 rounded-full mb-2.5 transition-transform duration-300 origin-left group-hover:scale-x-150 ${meta.accentBar}`} aria-hidden="true" />
                  <p className={`text-xs font-semibold truncate ${meta.accentText}`}>
                    {item.recommendationReason}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-slate-950 dark:text-slate-100 aurora:text-cyan-50 leading-snug line-clamp-2 text-balance">
                    <button
                      type="button"
                      onClick={() => onOpenStory(item)}
                      className="text-left hover:text-indigo-600 dark:hover:text-indigo-400 aurora:hover:text-emerald-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/70 aurora:focus-visible:ring-emerald-400/70 rounded-sm"
                    >
                      {item.title}
                    </button>
                  </h3>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 aurora:border-teal-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 aurora:text-teal-300/75">
                  <span className="truncate">{item.source}</span>
                  <span className="tabular-nums shrink-0 ml-2">
                    {formatRelativeTime(item.publishedAt)}
                  </span>
                </div>
              </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
