import { Music2, Pause, Play, Square, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { TOPIC_METADATA } from '../data/editorialEdition';
import type { NewsCategory, NewsItem, TopicKey } from '../types/news';
import { formatRelativeTime } from '../utils/personalization';
import { getSoundtrackProfile, soundtrackPlayer } from '../utils/soundtrackEngine';
import { SmartNewsImage } from './SmartNewsImage';

interface VideoReelsSectionProps {
  videos: NewsItem[];
  activeCategory: NewsCategory;
  isModalOpen?: boolean;
  onOpenStory: (item: NewsItem, autoPlaylist?: boolean) => void;
}

export function VideoReelsSection({
  videos,
  activeCategory,
  isModalOpen = false,
  onOpenStory,
}: VideoReelsSectionProps) {
  const [audioState, setAudioState] = useState(() => ({
    topic: soundtrackPlayer.getActiveTopic(),
    playing: soundtrackPlayer.isPlaying(),
    muted: soundtrackPlayer.isMuted(),
    volume: Math.round(soundtrackPlayer.getVolume() * 100),
  }));

  useEffect(() => {
    const sync = () => {
      setAudioState({
        topic: soundtrackPlayer.getActiveTopic(),
        playing: soundtrackPlayer.isPlaying(),
        muted: soundtrackPlayer.isMuted(),
        volume: Math.round(soundtrackPlayer.getVolume() * 100),
      });
    };
    sync();
    return soundtrackPlayer.subscribe(sync);
  }, []);

  if (videos.length === 0) return null;

  const isPreviewActive = !isModalOpen && audioState.playing && audioState.topic !== null;
  const activeProfile = audioState.topic ? getSoundtrackProfile(audioState.topic) : null;

  const handleToggleScorePreview = (topicKey: TopicKey) => {
    soundtrackPlayer.unlock();
    if (isPreviewActive && audioState.topic === topicKey) {
      soundtrackPlayer.stop();
    } else {
      soundtrackPlayer.start(topicKey, false);
    }
  };

  return (
    <section
      id="video-reels"
      aria-labelledby="video-reels-heading"
      className="scroll-mt-20 w-full bg-[#09111E] dark:bg-[#050A14] aurora:bg-[#031116] text-white py-9 sm:py-11"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2
              id="video-reels-heading"
              className="font-display text-2xl sm:text-3xl font-semibold text-white aurora:text-cyan-50 tracking-tight text-balance"
            >
              {activeCategory === 'All'
                ? 'Video Dispatches & Briefings'
                : `${activeCategory} Video Clips`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isPreviewActive && activeProfile && (
              <div
                role="status"
                aria-label="Active soundtrack preview"
                className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-900 aurora:bg-[#072128] border border-slate-700 aurora:border-teal-700/80 text-xs"
              >
                <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                  <span className="w-0.5 h-3 bg-rose-400 aurora:bg-emerald-400 animate-eq-1 rounded-full" />
                  <span className="w-0.5 h-3.5 bg-rose-400 aurora:bg-emerald-400 animate-eq-2 rounded-full" />
                  <span className="w-0.5 h-2.5 bg-rose-400 aurora:bg-emerald-400 animate-eq-3 rounded-full" />
                  <span className="w-0.5 h-3 bg-rose-400 aurora:bg-emerald-400 animate-eq-4 rounded-full" />
                </span>
                <span className="font-semibold text-white aurora:text-cyan-50 whitespace-nowrap">
                  {activeProfile.trackName}
                </span>
                <label className="sr-only" htmlFor="reels-preview-volume">
                  Score preview volume
                </label>
                <Volume2
                  className="w-3.5 h-3.5 text-rose-300 aurora:text-emerald-300 shrink-0"
                  aria-hidden="true"
                />
                <input
                  id="reels-preview-volume"
                  type="range"
                  min={0}
                  max={100}
                  value={audioState.muted ? 0 : audioState.volume}
                  onChange={(e) => soundtrackPlayer.setVolume(Number(e.target.value) / 100)}
                  aria-label="Score preview volume"
                  className="w-16 accent-rose-500 aurora:accent-emerald-400 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => soundtrackPlayer.stop()}
                  aria-label="Stop soundtrack preview"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 transition-colors cursor-pointer"
                >
                  <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              </div>
            )}

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onOpenStory(videos[0], true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 aurora:bg-emerald-500 aurora:hover:bg-emerald-400 text-white aurora:text-slate-950 transition-colors shadow-md shadow-rose-950/40 aurora:shadow-emerald-950/40 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 aurora:focus-visible:ring-emerald-300"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Play All Clips ({videos.length})</span>
            </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {videos.slice(0, 4).map((video, idx) => {
            const meta = TOPIC_METADATA[video.topicKey];
            const soundtrack = getSoundtrackProfile(video.topicKey);
            const isCardScorePlaying = isPreviewActive && audioState.topic === video.topicKey;

            return (
              <motion.article
                key={video.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.06 }}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.28, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="group relative rounded-2xl overflow-hidden bg-slate-900/95 aurora:bg-[#071D23]/95 border border-slate-800 aurora:border-teal-800/70 hover:border-rose-500/60 aurora:hover:border-emerald-400/70 hover:shadow-xl hover:shadow-rose-950/20 aurora:hover:shadow-emerald-950/30 transition-all duration-200 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onOpenStory(video, false)}
                  aria-label={`Play video dispatch: ${video.title}`}
                  className="relative aspect-[16/10] w-full overflow-hidden block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 aurora:focus-visible:ring-emerald-400"
                >
                  <SmartNewsImage
                    src={video.imageUrl}
                    fallbackSrc={video.fallbackImageUrl}
                    alt={video.title}
                    categoryLabel={video.category}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-rose-600/95 group-hover:bg-rose-500 aurora:bg-emerald-500/95 aurora:group-hover:bg-emerald-400 text-white aurora:text-slate-950 flex items-center justify-center shadow-lg ring-4 ring-rose-500/0 group-hover:ring-rose-400/30 aurora:group-hover:ring-emerald-300/35 transition-all duration-200 group-hover:scale-110">
                      <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-950/85 text-slate-100 text-xs font-mono-tabular border border-white/10">
                    {video.videoDuration ?? '02:00'}
                  </span>
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div
                      className={`h-0.5 w-8 rounded-full mb-2.5 transition-transform duration-300 origin-left group-hover:scale-x-150 ${meta.accentBar}`}
                      aria-hidden="true"
                    />
                    <p className="text-xs font-medium text-slate-400 aurora:text-teal-300/75">
                      {video.category}
                      {' · '}
                      <span className="tabular-nums">{formatRelativeTime(video.publishedAt)}</span>
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-white aurora:text-cyan-50 leading-snug line-clamp-2 text-balance">
                      <button
                        type="button"
                        onClick={() => onOpenStory(video, false)}
                        className="text-left hover:text-rose-300 aurora:hover:text-emerald-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70 aurora:focus-visible:ring-emerald-400/70 rounded-sm"
                      >
                        {video.title}
                      </button>
                    </h3>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-800/80 aurora:border-teal-800/60 flex items-center justify-between gap-2 text-xs text-slate-400 aurora:text-teal-300/75">
                    <span className="truncate">{video.source}</span>
                    <button
                      type="button"
                      aria-pressed={isCardScorePlaying}
                      aria-label={
                        isCardScorePlaying
                          ? `Pause ${soundtrack.trackName} music preview`
                          : `Play ${soundtrack.trackName} theme music`
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleScorePreview(video.topicKey);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 -mr-1.5 rounded-md font-medium transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 aurora:focus-visible:ring-emerald-400 ${
                        isCardScorePlaying
                          ? 'bg-rose-500/20 aurora:bg-emerald-400/20 text-rose-200 aurora:text-emerald-200'
                          : 'text-rose-300 aurora:text-emerald-300 hover:bg-white/10'
                      }`}
                    >
                      {isCardScorePlaying ? (
                        <>
                          <Pause className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>{soundtrack.trackName}</span>
                          <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                            <span className="w-0.5 h-2.5 bg-rose-400 aurora:bg-emerald-400 animate-eq-1 rounded-full" />
                            <span className="w-0.5 h-3 bg-rose-400 aurora:bg-emerald-400 animate-eq-2 rounded-full" />
                            <span className="w-0.5 h-2 bg-rose-400 aurora:bg-emerald-400 animate-eq-3 rounded-full" />
                          </span>
                        </>
                      ) : (
                        <>
                          <Music2 className="w-3 h-3" aria-hidden="true" />
                          <span>{soundtrack.trackName}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
