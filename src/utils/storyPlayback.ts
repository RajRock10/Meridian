import type { NewsItem } from '../types/news';

export interface ChapterAdvanceResult {
  action: 'loop-same-card' | 'advance-playlist';
  nextChapterIndex: number;
  nextStory?: NewsItem;
}

export function resolveChapterCompletion(params: {
  story: NewsItem;
  chapterIndex: number;
  chapterCount: number;
  autoPlaylistMode: boolean;
  videoPlaylist: NewsItem[];
}): ChapterAdvanceResult {
  const { story, chapterIndex, chapterCount, autoPlaylistMode, videoPlaylist } = params;
  const safeCount = Math.max(1, chapterCount);
  const isLastChapter = chapterIndex >= safeCount - 1;

  if (isLastChapter && autoPlaylistMode && videoPlaylist.length > 1) {
    const currentPos = videoPlaylist.findIndex((v) => v.id === story.id);
    const nextVideo = videoPlaylist[(currentPos + 1) % videoPlaylist.length];
    if (nextVideo && nextVideo.id !== story.id) {
      return {
        action: 'advance-playlist',
        nextChapterIndex: 0,
        nextStory: nextVideo,
      };
    }
  }

  return {
    action: 'loop-same-card',
    nextChapterIndex: (chapterIndex + 1) % safeCount,
  };
}
