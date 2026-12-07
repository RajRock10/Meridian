export type TopicKey = 'ai' | 'tech' | 'world' | 'science' | 'climate';

export type NewsCategory =
  | 'All'
  | 'AI & Models'
  | 'Tech & Chips'
  | 'World Affairs'
  | 'Science & Space'
  | 'Climate & Energy';

export interface VideoReelChapter {
  caption: string;
  visualUrl: string;
  highlight: string;
  durationSec: number;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  detailsParagraphs?: string[];
  keyPoints: string[];
  category: Exclude<NewsCategory, 'All'>;
  topicKey: TopicKey;
  source: string;
  publishedAt: string;
  url: string;
  imageUrl: string;
  fallbackImageUrl: string;
  mediaType: 'photo' | 'video';
  videoDuration?: string;
  youtubeEmbedId?: string;
  reelChapters?: VideoReelChapter[];
  isLiveFeed: boolean;
  keywords: string[];
}

export interface NewsFeedResponse {
  items: NewsItem[];
  fetchedAt: string;
  liveSourceCount: number;
  sourcesUsed: string[];
  mode: 'live-hybrid' | 'editorial-fallback';
}

export interface UserPreferences {
  topics: TopicKey[];
  clickedTopics: Partial<Record<TopicKey, number>>;
  bookmarkedIds: string[];
  recentReadIds: string[];
}
