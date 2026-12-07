import {
  Bookmark,
  Check,
  ExternalLink,
  Maximize2,
  Minimize2,
  Music2,
  Pause,
  Play,
  Share2,
  SkipBack,
  SkipForward,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { TOPIC_METADATA } from '../data/editorialEdition';
import type { NewsItem, VideoReelChapter } from '../types/news';
import { formatRelativeTime, getRelatedArticles } from '../utils/personalization';
import { getSoundtrackProfile, soundtrackPlayer } from '../utils/soundtrackEngine';
import { resolveChapterCompletion } from '../utils/storyPlayback';
import { SmartNewsImage } from './SmartNewsImage';

interface StoryModalProps {
  story: NewsItem | null;
  allItems: NewsItem[];
  videoPlaylist: NewsItem[];
  autoPlaylistMode: boolean;
  bookmarkedIds: string[];
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onClose: () => void;
  onSelectStory: (item: NewsItem, autoPlaylist?: boolean) => void;
  onToggleBookmark: (id: string) => void;
}

export function StoryModal({
  story,
  allItems,
  videoPlaylist,
  autoPlaylistMode,
  bookmarkedIds,
  isExpanded: controlledExpanded,
  onToggleExpand,
  onClose,
  onSelectStory,
  onToggleBookmark,
}: StoryModalProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const expanded = controlledExpanded ?? internalExpanded;
  const handleToggleExpand = () => {
    if (onToggleExpand) {
      onToggleExpand();
    } else {
      setInternalExpanded((v) => !v);
    }
  };
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [useYoutubeEmbed, setUseYoutubeEmbed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [liveParagraphs, setLiveParagraphs] = useState<string[] | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [volumePercent, setVolumePercent] = useState(() =>
    Math.round(soundtrackPlayer.getVolume() * 100),
  );

  useEffect(() => {
    const sync = () => {
      setVolumePercent(Math.round(soundtrackPlayer.getVolume() * 100));
    };
    return soundtrackPlayer.subscribe(sync);
  }, []);

  const chapters: VideoReelChapter[] = useMemo(() => {
    if (!story) return [];
    if (story.reelChapters && story.reelChapters.length > 0) return story.reelChapters;
    return [
      {
        highlight: story.category,
        caption: story.summary,
        visualUrl: story.imageUrl,
        durationSec: 5,
      },
      {
        highlight: 'Key Context',
        caption: story.keyPoints[0] ?? story.title,
        visualUrl: story.fallbackImageUrl,
        durationSec: 5,
      },
    ];
  }, [story]);

  useEffect(() => {
    setChapterIndex(0);
    setProgress(0);
    setIsPlaying(true);
    setUseYoutubeEmbed(false);
    setCopiedLink(false);
    setLiveParagraphs(null);

    if (!story) return;

    let cancelled = false;
    if (story.isLiveFeed) {
      setIsLoadingDetails(true);
      fetch(`/api/article/${encodeURIComponent(story.id)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { paragraphs?: string[] } | null) => {
          if (!cancelled && data && Array.isArray(data.paragraphs) && data.paragraphs.length > 0) {
            setLiveParagraphs(data.paragraphs);
          }
        })
        .catch(() => {
          // Keep RSS summary & takeaways on network failure
        })
        .finally(() => {
          if (!cancelled) setIsLoadingDetails(false);
        });
    } else {
      setIsLoadingDetails(false);
    }

    return () => {
      cancelled = true;
    };
  }, [story?.id, story?.isLiveFeed]);

  // Keep respective category soundtrack playing continuously until closed or paused
  useEffect(() => {
    if (!story || story.mediaType !== 'video' || !isPlaying || useYoutubeEmbed) {
      soundtrackPlayer.stop();
      return;
    }

    soundtrackPlayer.ensurePlaying(story.topicKey, isMuted);
  }, [story?.id, story?.mediaType, story?.topicKey, isPlaying, useYoutubeEmbed]);

  useEffect(() => {
    soundtrackPlayer.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    if (!story) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundtrackPlayer.stop();
        onClose();
      } else if (e.key.toLowerCase() === 'f' && (e.target as HTMLElement)?.tagName !== 'INPUT') {
        handleToggleExpand();
      } else if (story.mediaType === 'video' && !useYoutubeEmbed) {
        if (e.key === ' ' && (e.target as HTMLElement)?.tagName !== 'BUTTON') {
          e.preventDefault();
          setIsPlaying((p) => !p);
        } else if (e.key.toLowerCase() === 'm') {
          setIsMuted((m) => !m);
        } else if (e.key === 'ArrowRight') {
          setChapterIndex((idx) => (idx + 1) % chapters.length);
          setProgress(0);
        } else if (e.key === 'ArrowLeft') {
          setChapterIndex((idx) => (idx - 1 + chapters.length) % chapters.length);
          setProgress(0);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [story, onClose, useYoutubeEmbed, chapters.length, onToggleExpand]);

  useEffect(() => {
    if (!story) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [story]);

  useEffect(() => {
    if (!story || story.mediaType !== 'video' || !isPlaying || useYoutubeEmbed) return;
    const stepMs = 100;
    const chapterDurationMs = (chapters[chapterIndex]?.durationSec ?? 5) * 1000;

    const timer = window.setInterval(() => {
      soundtrackPlayer.ensurePlaying(story.topicKey, isMuted);
      setProgress((prev) => Math.min(100, prev + (stepMs / chapterDurationMs) * 100));
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [story, isPlaying, useYoutubeEmbed, chapterIndex, chapters, isMuted]);

  useEffect(() => {
    if (progress < 100 || !story || story.mediaType !== 'video' || !isPlaying || useYoutubeEmbed) {
      return;
    }

    const result = resolveChapterCompletion({
      story,
      chapterIndex,
      chapterCount: chapters.length,
      autoPlaylistMode,
      videoPlaylist,
    });

    if (result.action === 'advance-playlist' && result.nextStory) {
      setProgress(0);
      onSelectStory(result.nextStory, true);
      return;
    }

    setProgress(0);
    setChapterIndex(result.nextChapterIndex);
    soundtrackPlayer.ensurePlaying(story.topicKey, isMuted);
  }, [progress, story, isPlaying, useYoutubeEmbed, chapterIndex, chapters.length, autoPlaylistMode, videoPlaylist, onSelectStory, isMuted]);

  if (!story) return null;

  const meta = TOPIC_METADATA[story.topicKey];
  const soundtrack = getSoundtrackProfile(story.topicKey);
  const isSaved = bookmarkedIds.includes(story.id);
  const related = getRelatedArticles(story, allItems, 3);
  const activeChapter = chapters[chapterIndex] ?? chapters[0];

  const displayedDetails =
    liveParagraphs && liveParagraphs.length > 0
      ? liveParagraphs
      : story.detailsParagraphs && story.detailsParagraphs.length > 0
        ? story.detailsParagraphs
        : [story.summary];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(story.url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleClose = () => {
    soundtrackPlayer.stop();
    onClose();
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-story-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm overflow-hidden ${
        expanded ? 'p-0' : 'p-3 sm:p-5'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className={`w-full overflow-hidden bg-white dark:bg-slate-900 aurora:bg-[#071C22] shadow-2xl flex flex-col lg:grid lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] ${
          expanded
            ? 'h-screen max-w-none rounded-none border-0'
            : 'max-w-5xl rounded-2xl border border-slate-200 dark:border-slate-800 aurora:border-teal-800/80 h-[90vh] lg:h-[min(86vh,760px)]'
        }`}
      >
        {/* Left Visual / Video Theater Column */}
        <div
          className={`relative bg-slate-950 lg:h-full lg:min-h-0 lg:col-span-6 shrink-0 overflow-hidden ${
            expanded ? 'h-60 sm:h-80' : 'h-52 sm:h-64'
          }`}
        >
          {story.mediaType === 'video' && useYoutubeEmbed && story.youtubeEmbedId ? (
            <iframe
              title={story.title}
              src={`https://www.youtube-nocookie.com/embed/${story.youtubeEmbedId}?autoplay=1`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={story.mediaType === 'video' ? `scene-${chapterIndex}` : `photo-${story.id}`}
                initial={{ opacity: 0.35, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.2 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full relative"
              >
                <SmartNewsImage
                  src={
                    story.mediaType === 'video' && activeChapter
                      ? activeChapter.visualUrl
                      : story.imageUrl
                  }
                  fallbackSrc={story.fallbackImageUrl}
                  alt={story.title}
                  categoryLabel={story.category}
                  className={`w-full h-full object-cover ${
                    story.mediaType === 'video' && isPlaying ? 'animate-ken-burns' : ''
                  }`}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/35"
                  aria-hidden="true"
                />
              </motion.div>
            </AnimatePresence>
          )}

          <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
            {story.mediaType === 'video' && !useYoutubeEmbed ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-white/15 text-xs text-white">
                <Music2 className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
                <span className="font-medium truncate">
                  {soundtrack.trackName}
                  {' · '}
                  <span className="text-slate-300">{isMuted ? 'Muted' : isPlaying ? 'Playing' : 'Paused'}</span>
                </span>
                {isPlaying && !isMuted && (
                  <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                    <span className="w-0.5 h-3 bg-rose-400 animate-eq-1 rounded-full" />
                    <span className="w-0.5 h-3.5 bg-rose-400 animate-eq-2 rounded-full" />
                    <span className="w-0.5 h-2.5 bg-rose-400 animate-eq-3 rounded-full" />
                    <span className="w-0.5 h-3 bg-rose-400 animate-eq-4 rounded-full" />
                  </span>
                )}
              </div>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-950/75 text-slate-200 text-[11px] font-medium border border-white/10">
                {story.source}
              </span>
            )}

            <div className="flex items-center gap-2">
              {story.youtubeEmbedId && (
                <button
                  type="button"
                  onClick={() => setUseYoutubeEmbed((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-950/80 hover:bg-slate-900 text-white border border-white/15 transition-colors cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
                  <span>{useYoutubeEmbed ? 'Storyboard' : 'Video Stream'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleToggleExpand}
                aria-label={expanded ? 'Restore dispatch window size' : 'Expand dispatch to full screen'}
                aria-pressed={expanded}
                className="lg:hidden p-2 rounded-lg bg-slate-950/80 hover:bg-slate-900 text-white border border-white/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {expanded ? (
                  <Minimize2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close dispatch"
                className="lg:hidden p-2 rounded-lg bg-slate-950/80 hover:bg-slate-900 text-white border border-white/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {story.mediaType === 'video' && !useYoutubeEmbed && activeChapter && (
            <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 pt-12 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent flex flex-col gap-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`caption-${chapterIndex}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-xl"
                >
                  <p className="text-xs font-semibold text-rose-300">
                    Scene {chapterIndex + 1} of {chapters.length} · {activeChapter.highlight}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-white font-medium leading-snug">
                    {activeChapter.caption}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  aria-label="Previous scene"
                  onClick={() => {
                    setChapterIndex((idx) => (idx - 1 + chapters.length) % chapters.length);
                    setProgress(0);
                  }}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  aria-label={isPlaying ? 'Pause visual briefing' : 'Play visual briefing'}
                  onClick={() => {
                    soundtrackPlayer.unlock();
                    setIsPlaying((p) => !p);
                  }}
                  className="p-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  )}
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  aria-label="Next scene"
                  onClick={() => {
                    setChapterIndex((idx) => (idx + 1) % chapters.length);
                    setProgress(0);
                  }}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  aria-label={isMuted ? 'Unmute soundtrack' : 'Mute soundtrack'}
                  onClick={() => {
                    soundtrackPlayer.unlock();
                    setIsMuted((m) => !m);
                  }}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />
                  )}
                </motion.button>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={isMuted ? 0 : volumePercent}
                  aria-label="Soundtrack volume"
                  onChange={(e) => {
                    soundtrackPlayer.unlock();
                    const nextPct = Number(e.target.value);
                    soundtrackPlayer.setVolume(nextPct / 100);
                    if (nextPct === 0) {
                      setIsMuted(true);
                    } else if (isMuted) {
                      setIsMuted(false);
                    }
                  }}
                  className="w-14 sm:w-20 accent-rose-500 cursor-pointer"
                />

                <div className="flex-1 flex items-center gap-1.5 ml-1">
                  {chapters.map((_, idx) => {
                    const ratio =
                      idx < chapterIndex ? 1 : idx === chapterIndex ? Math.min(1, progress / 100) : 0;
                    return (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Jump to scene ${idx + 1}`}
                        onClick={() => {
                          setChapterIndex(idx);
                          setProgress(0);
                        }}
                        className="flex-1 h-1.5 rounded-full bg-white/25 overflow-hidden cursor-pointer"
                      >
                        <div
                          className="h-full w-full bg-rose-500 origin-left transition-transform duration-100"
                          style={{ transform: `scaleX(${ratio})` }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Editorial Details & Takeaways Column */}
        <div className="lg:col-span-6 lg:h-full min-h-0 flex-1 p-5 sm:p-6 overflow-y-scroll story-scrollbar space-y-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 aurora:text-teal-300/80">
                <span className={`font-semibold ${meta.accentText}`}>{story.category}</span>
                <span aria-hidden="true">·</span>
                <span>{story.source}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatRelativeTime(story.publishedAt)}</span>
              </div>

              <div className="hidden lg:inline-flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleExpand}
                  aria-label={expanded ? 'Restore dispatch window size' : 'Expand dispatch to full screen'}
                  aria-pressed={expanded}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 aurora:bg-teal-900/70 hover:bg-slate-200 dark:hover:bg-slate-700 aurora:hover:bg-teal-800 text-slate-700 dark:text-slate-200 aurora:text-cyan-100 border border-slate-200/80 dark:border-slate-700/80 aurora:border-teal-700/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400"
                >
                  {expanded ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Restore</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Expand</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close dispatch"
                  className="inline-flex p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 aurora:bg-teal-900/70 hover:bg-slate-200 dark:hover:bg-slate-700 aurora:hover:bg-teal-800 text-slate-600 dark:text-slate-300 aurora:text-cyan-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <h2
              id="modal-story-title"
              className="mt-3 font-display text-xl sm:text-2xl font-semibold text-slate-950 dark:text-white aurora:text-cyan-50 leading-snug text-balance"
            >
              {story.title}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleBookmark(story.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 aurora:border-teal-800/80 text-slate-700 dark:text-slate-200 aurora:text-cyan-100 hover:border-rose-400 transition-colors cursor-pointer"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 aurora:border-teal-800/80 text-slate-700 dark:text-slate-200 aurora:text-cyan-100 hover:border-blue-400 aurora:hover:border-emerald-400 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Share</span>
                  </>
                )}
              </button>

              <a
                href={story.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 aurora:bg-emerald-500 aurora:hover:bg-emerald-400 text-white aurora:text-slate-950 transition-colors"
              >
                <span>Read Original Dispatch</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 aurora:border-teal-800/60 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 aurora:text-teal-300/80">
                News Story Overview
              </h3>
              {isLoadingDetails && (
                <span className="text-[11px] text-slate-400 dark:text-slate-500 aurora:text-teal-400/75">
                  Loading full report…
                </span>
              )}
            </div>

            {displayedDetails.map((para, idx) => (
              <p
                key={idx}
                className="text-sm text-slate-700 dark:text-slate-200 aurora:text-cyan-50/90 leading-relaxed"
              >
                {para}
              </p>
            ))}
          </div>

          {story.keyPoints.length > 0 && (
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 aurora:border-teal-800/60">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 aurora:text-teal-300/80 mb-2.5">
                Key Highlights
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 aurora:text-cyan-50/90">
                {story.keyPoints.map((point, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-start gap-2.5"
                  >
                    <span
                      className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${meta.accentBar}`}
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}

          {related.length > 0 && (
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 aurora:border-teal-800/60">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 aurora:text-teal-300/80 mb-2.5">
                Related Stories
              </h3>
              <div className="space-y-2">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectStory(rel, false)}
                    className="w-full group flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 aurora:bg-teal-950/70 hover:bg-slate-100 dark:hover:bg-slate-800 aurora:hover:bg-teal-900/80 border border-slate-200/70 dark:border-slate-700/60 aurora:border-teal-800/70 text-left transition-colors cursor-pointer"
                  >
                    <div className="w-16 aspect-[4/3] rounded-lg overflow-hidden shrink-0 bg-slate-200 dark:bg-slate-700 aurora:bg-teal-950">
                      <SmartNewsImage
                        src={rel.imageUrl}
                        fallbackSrc={rel.fallbackImageUrl}
                        alt={rel.title}
                        categoryLabel={rel.category}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 aurora:text-teal-300/75 truncate">
                        {rel.category} · {rel.source}
                      </p>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 aurora:text-cyan-50 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 aurora:group-hover:text-emerald-300">
                        {rel.title}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
