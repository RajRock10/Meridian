import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { DispatchMarquee } from './components/DispatchMarquee';
import { EditionToolbar } from './components/EditionToolbar';
import { ForYouSection } from './components/ForYouSection';
import { HeroBento } from './components/HeroBento';
import { Masthead } from './components/Masthead';
import { Navbar } from './components/Navbar';
import { NewsVisualGrid } from './components/NewsVisualGrid';
import { SectionTransition } from './components/SectionTransition';
import { StoryModal } from './components/StoryModal';
import { VideoReelsSection } from './components/VideoReelsSection';
import { getEditorialEdition, NEWS_CATEGORIES } from './data/editorialEdition';
import type { NewsCategory, NewsFeedResponse, NewsItem, TopicKey, UserPreferences } from './types/news';
import {
  DEFAULT_USER_PREFERENCES,
  filterNewsItems,
  rankPersonalizedArticles,
  recordArticleInteraction,
  selectHeroStories,
  toggleBookmark,
  toggleTopicInterest,
} from './utils/personalization';
import {
  getFooterTransition,
  getPostMarqueeTransition,
  getPostVideoTransition,
  getPreVideoTransition,
} from './utils/sectionTransitions';
import { soundtrackPlayer } from './utils/soundtrackEngine';
import {
  applyThemeToDocument,
  getNextThemeMode,
  parseStoredTheme,
  THEME_MODES,
  type ThemeMode,
} from './utils/themeModes';

const PREFS_STORAGE_KEY = 'meridian_user_prefs_v1';
const THEME_STORAGE_KEY = 'meridian_theme';

function loadInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr) {
      return parseStoredTheme(attr, document.documentElement.classList.contains('dark'));
    }
    try {
      return parseStoredTheme(
        localStorage.getItem(THEME_STORAGE_KEY),
        window.matchMedia('(prefers-color-scheme: dark)').matches,
      );
    } catch {
      return document.documentElement.classList.contains('dark') ? 'midnight' : 'daylight';
    }
  }
  return 'daylight';
}

function loadInitialPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      topics:
        Array.isArray(parsed.topics) && parsed.topics.length > 0
          ? (parsed.topics as TopicKey[])
          : DEFAULT_USER_PREFERENCES.topics,
      clickedTopics: parsed.clickedTopics ?? {},
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      recentReadIds: Array.isArray(parsed.recentReadIds) ? parsed.recentReadIds : [],
    };
  } catch {
    return DEFAULT_USER_PREFERENCES;
  }
}

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(loadInitialTheme);
  const [prefs, setPrefs] = useState<UserPreferences>(loadInitialPreferences);
  const [feed, setFeed] = useState<NewsFeedResponse>(() => ({
    items: getEditorialEdition(),
    fetchedAt: new Date().toISOString(),
    liveSourceCount: 0,
    sourcesUsed: ['Meridian Press Editorial Desk'],
    mode: 'editorial-fallback',
  }));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState<NewsCategory>('All');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(9);
  const [activeStory, setActiveStory] = useState<NewsItem | null>(null);
  const [isStoryExpanded, setIsStoryExpanded] = useState(false);
  const [autoPlaylistMode, setAutoPlaylistMode] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setShowScrollTop(latest > 420);
  });

  useEffect(() => {
    applyThemeToDocument(themeMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // ignore storage errors
    }
  }, [themeMode]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs]);

  const fetchNewsFeed = useCallback(async (forceRefresh: boolean = false) => {
    setIsRefreshing(true);
    try {
      const endpoint = forceRefresh ? '/api/news?refresh=1' : '/api/news';
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (response.ok) {
        const data = (await response.json()) as NewsFeedResponse;
        if (Array.isArray(data.items) && data.items.length > 0) {
          setFeed(data);
        }
      }
    } catch {
      // Keep resilient local visual edition if network fails
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNewsFeed(false);
  }, [fetchNewsFeed]);

  const handleCycleTheme = () => {
    setThemeMode((prev) => getNextThemeMode(prev));
  };

  const handleOpenStory = useCallback((item: NewsItem, autoPlaylist: boolean = false) => {
    if (item.mediaType === 'video') {
      soundtrackPlayer.unlock();
      soundtrackPlayer.start(item.topicKey, false);
    } else {
      soundtrackPlayer.stop();
    }
    setPrefs((prev) => recordArticleInteraction(prev, item));
    setAutoPlaylistMode(autoPlaylist);
    setActiveStory(item);
  }, []);

  const handleToggleBookmark = (id: string) => {
    setPrefs((prev) => toggleBookmark(prev, id));
  };

  const handleToggleTopic = (topic: TopicKey) => {
    setPrefs((prev) => toggleTopicInterest(prev, topic));
  };

  const handleJumpCategory = (category: NewsCategory, sectionId: string) => {
    setShowSavedOnly(false);
    setSearchQuery('');
    setActiveCategory(category);
    setVisibleCount(9);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setShowSavedOnly(false);
    setActiveCategory('All');
    setSearchQuery('');
    setVisibleCount(9);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<NewsCategory, number> = {
      All: feed.items.length,
      'AI & Models': 0,
      'Tech & Chips': 0,
      'World Affairs': 0,
      'Science & Space': 0,
      'Climate & Energy': 0,
    };
    for (const item of feed.items) {
      if (NEWS_CATEGORIES.includes(item.category)) {
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [feed.items]);

  const filteredItems = useMemo(
    () =>
      filterNewsItems(feed.items, {
        activeCategory,
        showSavedOnly,
        bookmarkedIds: prefs.bookmarkedIds,
        searchQuery,
      }),
    [feed.items, activeCategory, showSavedOnly, prefs.bookmarkedIds, searchQuery],
  );

  // Hero Bento preserves Science & Space -> World Affairs -> Climate & Energy on default All feed while dynamically following focused filters
  const heroStories = useMemo(
    () =>
      selectHeroStories(filteredItems, {
        activeCategory,
        showSavedOnly,
        searchQuery,
      }),
    [filteredItems, activeCategory, showSavedOnly, searchQuery],
  );

  const personalizedItems = useMemo(
    () => rankPersonalizedArticles(feed.items, prefs, 4),
    [feed.items, prefs],
  );

  const videoDispatches = useMemo(() => {
    const scoped = filteredItems.filter((item) => item.mediaType === 'video');
    if (scoped.length > 0) return scoped;
    if (activeCategory === 'All' && !showSavedOnly && !searchQuery) {
      return feed.items.filter((item) => item.mediaType === 'video');
    }
    return [];
  }, [filteredItems, feed.items, activeCategory, showSavedOnly, searchQuery]);

  const isFocusedTab = activeCategory !== 'All' || showSavedOnly || searchQuery.trim().length > 0;

  const lastUpdatedLabel = useMemo(() => {
    try {
      return new Date(feed.fetchedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Just now';
    }
  }, [feed.fetchedAt]);

  const activeThemeConfig = THEME_MODES[themeMode];

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="top"
        className="relative min-h-screen flex flex-col text-slate-900 dark:text-slate-100 aurora:text-cyan-50 transition-colors duration-300"
      >
        <AmbientBackdrop themeMode={themeMode} />

        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothScrollProgress }}
          className={`fixed top-0 inset-x-0 z-50 h-0.5 origin-left bg-gradient-to-r pointer-events-none ${activeThemeConfig.progressGradient}`}
        />

        <div className="relative z-10 flex-1 flex flex-col">
          <Masthead />

          <Navbar
            themeMode={themeMode}
            onCycleTheme={handleCycleTheme}
            onJumpCategory={handleJumpCategory}
          />

          <main className="flex-1">
            <EditionToolbar
              activeCategory={activeCategory}
              categoryCounts={categoryCounts}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setVisibleCount(9);
              }}
              showSavedOnly={showSavedOnly}
              onToggleSavedOnly={() => setShowSavedOnly((v) => !v)}
              savedCount={prefs.bookmarkedIds.length}
              searchQuery={searchQuery}
              onSearchChange={(q) => {
                setSearchQuery(q);
                setVisibleCount(9);
              }}
              isRefreshing={isRefreshing}
              onRefresh={() => fetchNewsFeed(true)}
              lastUpdatedLabel={lastUpdatedLabel}
              liveSourceCount={feed.liveSourceCount}
              themeMode={themeMode}
              onSelectThemeMode={setThemeMode}
            />

            {heroStories.lead && (
              <HeroBento
                leadStory={heroStories.lead}
                secondaryStories={heroStories.secondary}
                activeCategory={activeCategory}
                showSavedOnly={showSavedOnly}
                totalMatchingCount={filteredItems.length}
                bookmarkedIds={prefs.bookmarkedIds}
                onOpenStory={handleOpenStory}
                onToggleBookmark={handleToggleBookmark}
              />
            )}

            <DispatchMarquee
              items={feed.items}
              onOpenStory={(item) => handleOpenStory(item, false)}
            />

            <SectionTransition {...getPostMarqueeTransition(isFocusedTab)} />

            {isFocusedTab ? (
              <>
                <NewsVisualGrid
                  items={filteredItems}
                  activeCategory={activeCategory}
                  showSavedOnly={showSavedOnly}
                  searchQuery={searchQuery}
                  bookmarkedIds={prefs.bookmarkedIds}
                  visibleCount={visibleCount}
                  onShowMore={() => setVisibleCount((c) => c + 6)}
                  onResetFilters={handleResetFilters}
                  onOpenStory={handleOpenStory}
                  onToggleBookmark={handleToggleBookmark}
                />
                {videoDispatches.length > 0 && (
                  <SectionTransition {...getPreVideoTransition()} />
                )}
                <VideoReelsSection
                  videos={videoDispatches}
                  activeCategory={activeCategory}
                  isModalOpen={Boolean(activeStory)}
                  onOpenStory={handleOpenStory}
                />
                <SectionTransition
                  {...getPostVideoTransition(true, videoDispatches.length > 0)}
                />
                <ForYouSection
                  recommendations={personalizedItems}
                  selectedTopics={prefs.topics}
                  bookmarkedIds={prefs.bookmarkedIds}
                  onToggleTopic={handleToggleTopic}
                  onOpenStory={handleOpenStory}
                  onToggleBookmark={handleToggleBookmark}
                />
              </>
            ) : (
              <>
                <ForYouSection
                  recommendations={personalizedItems}
                  selectedTopics={prefs.topics}
                  bookmarkedIds={prefs.bookmarkedIds}
                  onToggleTopic={handleToggleTopic}
                  onOpenStory={handleOpenStory}
                  onToggleBookmark={handleToggleBookmark}
                />
                {videoDispatches.length > 0 && (
                  <SectionTransition {...getPreVideoTransition()} />
                )}
                <VideoReelsSection
                  videos={videoDispatches}
                  activeCategory={activeCategory}
                  isModalOpen={Boolean(activeStory)}
                  onOpenStory={handleOpenStory}
                />
                <SectionTransition
                  {...getPostVideoTransition(false, videoDispatches.length > 0)}
                />
                <NewsVisualGrid
                  items={filteredItems}
                  activeCategory={activeCategory}
                  showSavedOnly={showSavedOnly}
                  searchQuery={searchQuery}
                  bookmarkedIds={prefs.bookmarkedIds}
                  visibleCount={visibleCount}
                  onShowMore={() => setVisibleCount((c) => c + 6)}
                  onResetFilters={handleResetFilters}
                  onOpenStory={handleOpenStory}
                  onToggleBookmark={handleToggleBookmark}
                />
              </>
            )}
          </main>

          <SectionTransition {...getFooterTransition()} />

          <footer className="bg-[#FFFDF8]/95 dark:bg-[#080C15] aurora:bg-[#031014] py-8">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5 text-xs text-slate-500 dark:text-slate-400 aurora:text-teal-300/75">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white aurora:text-cyan-50">
                    Meridian Press
                  </p>
                  <p className="mt-1 font-bold text-slate-700 dark:text-slate-200 aurora:text-teal-100">
                    Your friendly neighborhood AI newsroom—world events &amp; future tech, minus the clickbait.
                  </p>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <a href="#headlines" className="hover:text-slate-900 dark:hover:text-white aurora:hover:text-emerald-300 transition-colors">
                    Headlines
                  </a>
                  <a href="#for-you" className="hover:text-slate-900 dark:hover:text-white aurora:hover:text-emerald-300 transition-colors">
                    For You
                  </a>
                  <a href="#video-reels" className="hover:text-slate-900 dark:hover:text-white aurora:hover:text-emerald-300 transition-colors">
                    Video Reels
                  </a>
                  <a
                    href="#top"
                    className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200 aurora:text-cyan-100 hover:text-blue-600 dark:hover:text-blue-400 aurora:hover:text-emerald-300 transition-colors"
                  >
                    <span>Back to Top</span>
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/70 aurora:border-teal-800/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-[11px]">
                <p className="text-slate-600 dark:text-slate-300 aurora:text-teal-200/85">
                  &copy; 2026 Meridian Press &middot; All Rights Reserved. Protected edition architecture — unauthorized scraping, tampering, or data breach strictly prohibited.
                </p>

                <p className="text-slate-500 dark:text-slate-400 aurora:text-teal-300/80 whitespace-nowrap shrink-0">
                  Created &amp; Signed by{' '}
                  <span className="font-display italic font-semibold text-xs tracking-wide text-slate-950 dark:text-white aurora:text-emerald-300 border-b border-blue-600/60 dark:border-blue-400/60 aurora:border-emerald-400/70 pb-px">
                    Rajeshwar Saha
                  </span>
                </p>
              </div>
            </div>
          </footer>
        </div>

        <AnimatePresence>
          {showScrollTop && !activeStory && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 16, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.9 }}
              whileHover={{ scale: 1.06, y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Scroll back to top"
              className="fixed bottom-5 right-5 z-40 p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 aurora:bg-[#081F25]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 aurora:border-teal-700/80 text-slate-800 dark:text-slate-100 aurora:text-emerald-300 shadow-lg hover:border-blue-500 aurora:hover:border-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeStory && (
            <StoryModal
              key={activeStory.id}
              story={activeStory}
              allItems={feed.items}
              videoPlaylist={videoDispatches}
              autoPlaylistMode={autoPlaylistMode}
              bookmarkedIds={prefs.bookmarkedIds}
              isExpanded={isStoryExpanded}
              onToggleExpand={() => setIsStoryExpanded((v) => !v)}
              onClose={() => {
                soundtrackPlayer.stop();
                setAutoPlaylistMode(false);
                setIsStoryExpanded(false);
                setActiveStory(null);
              }}
              onSelectStory={handleOpenStory}
              onToggleBookmark={handleToggleBookmark}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
