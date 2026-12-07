import { getSeededFallbackImage, TOPIC_METADATA } from '../data/editorialEdition';
import type { NewsCategory, NewsItem, TopicKey, UserPreferences } from '../types/news';

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  topics: ['ai', 'world', 'tech'],
  clickedTopics: {},
  bookmarkedIds: [],
  recentReadIds: [],
};

export interface PersonalizedNewsItem extends NewsItem {
  recommendationReason: string;
  relevanceScore: number;
}

export function scoreArticleForUser(
  item: NewsItem,
  prefs: UserPreferences,
  nowMs: number = Date.now(),
): { score: number; reason: string } {
  let score = 0;
  let reason = `Popular in ${item.category}`;

  const isSelectedTopic = prefs.topics.includes(item.topicKey);
  if (isSelectedTopic) {
    score += 40;
    reason = `Recommended · ${TOPIC_METADATA[item.topicKey].label}`;
  }

  const clickWeight = prefs.clickedTopics[item.topicKey] ?? 0;
  if (clickWeight > 0) {
    score += Math.min(clickWeight * 12, 36);
    if (!isSelectedTopic) {
      reason = `Based on your ${TOPIC_METADATA[item.topicKey].label} reads`;
    }
  }

  if (prefs.bookmarkedIds.includes(item.id)) {
    score += 18;
    reason = 'Saved to your reading list';
  }

  if (item.mediaType === 'video') {
    score += 8;
  }

  const ageHours = Math.max(0, (nowMs - Date.parse(item.publishedAt)) / 3_600_000);
  const recencyBonus = Math.max(0, 24 - ageHours * 1.5);
  score += Number.isFinite(recencyBonus) ? recencyBonus : 0;

  if (prefs.recentReadIds.includes(item.id)) {
    score -= 12;
  }

  return { score, reason };
}

export function rankPersonalizedArticles(
  items: NewsItem[],
  prefs: UserPreferences,
  limit: number = 4,
  nowMs: number = Date.now(),
): PersonalizedNewsItem[] {
  const scored = items.map((item) => {
    const { score, reason } = scoreArticleForUser(item, prefs, nowMs);
    return {
      ...item,
      recommendationReason: reason,
      relevanceScore: score,
    };
  });

  scored.sort((a, b) => {
    if (b.relevanceScore !== a.relevanceScore) return b.relevanceScore - a.relevanceScore;
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });

  const usedImages = new Set<string>();
  const usedFallbacks = new Set<string>();

  return scored.slice(0, limit).map((item) => {
    let imageUrl = item.imageUrl;
    if (usedImages.has(imageUrl)) {
      imageUrl = getSeededFallbackImage(item.topicKey, `${item.id}-rec`, usedImages);
    }
    usedImages.add(imageUrl);

    let fallbackImageUrl = item.fallbackImageUrl;
    if (!fallbackImageUrl || fallbackImageUrl === imageUrl || usedFallbacks.has(fallbackImageUrl)) {
      const blocked = new Set<string>([...usedImages, ...usedFallbacks]);
      fallbackImageUrl = getSeededFallbackImage(item.topicKey, `${item.id}-rec-fb`, blocked);
    }
    usedFallbacks.add(fallbackImageUrl);

    return {
      ...item,
      imageUrl,
      fallbackImageUrl,
    };
  });
}

export function toggleTopicInterest(prefs: UserPreferences, topic: TopicKey): UserPreferences {
  const exists = prefs.topics.includes(topic);
  if (exists && prefs.topics.length <= 1) {
    return prefs;
  }
  const nextTopics = exists
    ? prefs.topics.filter((t) => t !== topic)
    : [...prefs.topics, topic];

  return {
    ...prefs,
    topics: nextTopics,
  };
}

export function recordArticleInteraction(
  prefs: UserPreferences,
  item: NewsItem,
): UserPreferences {
  const prevClicks = prefs.clickedTopics[item.topicKey] ?? 0;
  const nextRecent = [item.id, ...prefs.recentReadIds.filter((id) => id !== item.id)].slice(0, 20);

  return {
    ...prefs,
    clickedTopics: {
      ...prefs.clickedTopics,
      [item.topicKey]: prevClicks + 1,
    },
    recentReadIds: nextRecent,
  };
}

export function toggleBookmark(prefs: UserPreferences, itemId: string): UserPreferences {
  const exists = prefs.bookmarkedIds.includes(itemId);
  return {
    ...prefs,
    bookmarkedIds: exists
      ? prefs.bookmarkedIds.filter((id) => id !== itemId)
      : [itemId, ...prefs.bookmarkedIds],
  };
}

export function getRelatedArticles(
  target: NewsItem,
  allItems: NewsItem[],
  limit: number = 3,
): NewsItem[] {
  return allItems
    .filter((item) => item.id !== target.id)
    .sort((a, b) => {
      const aSameTopic = a.topicKey === target.topicKey ? 1 : 0;
      const bSameTopic = b.topicKey === target.topicKey ? 1 : 0;
      if (bSameTopic !== aSameTopic) return bSameTopic - aSameTopic;
      return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    })
    .slice(0, limit);
}

export function formatRelativeTime(isoDate: string, nowMs: number = Date.now()): string {
  const ts = Date.parse(isoDate);
  if (!Number.isFinite(ts)) return 'Today';
  const diffMinutes = Math.max(1, Math.floor((nowMs - ts) / 60_000));
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

export function filterNewsItems(
  items: NewsItem[],
  options: {
    activeCategory: string;
    showSavedOnly: boolean;
    bookmarkedIds: string[];
    searchQuery: string;
  },
): NewsItem[] {
  const q = options.searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (options.showSavedOnly && !options.bookmarkedIds.includes(item.id)) {
      return false;
    }
    if (!options.showSavedOnly && options.activeCategory !== 'All' && item.category !== options.activeCategory) {
      return false;
    }
    if (q) {
      const haystack = `${item.title} ${item.summary} ${item.category} ${item.source} ${item.keywords.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

function ensureClimateVideoClip(item: NewsItem): NewsItem {
  if (item.mediaType === 'video') {
    return item.videoDuration ? item : { ...item, videoDuration: '02:18' };
  }

  return {
    ...item,
    mediaType: 'video',
    videoDuration: item.videoDuration ?? '02:18',
    reelChapters:
      item.reelChapters && item.reelChapters.length > 0
        ? item.reelChapters
        : [
            {
              highlight: item.category,
              caption: item.summary,
              visualUrl: item.imageUrl,
              durationSec: 5,
            },
            {
              highlight: 'Clean Energy Brief',
              caption: item.keyPoints[0] ?? item.title,
              visualUrl: item.fallbackImageUrl,
              durationSec: 5,
            },
          ],
  };
}

export function selectHeroStories(
  filteredItems: NewsItem[],
  options: {
    activeCategory: NewsCategory;
    showSavedOnly: boolean;
    searchQuery: string;
  },
): { lead: NewsItem | null; secondary: NewsItem[] } {
  if (filteredItems.length === 0) {
    return { lead: null, secondary: [] };
  }

  const lead = filteredItems[0];
  const isDefaultAllFeed =
    options.activeCategory === 'All' &&
    !options.showSavedOnly &&
    options.searchQuery.trim().length === 0;

  if (!isDefaultAllFeed) {
    return {
      lead,
      secondary: filteredItems.slice(1, 4),
    };
  }

  const seriesOrder: Array<{
    category: Exclude<NewsCategory, 'All'>;
    preferVideo: boolean;
    requireVideo: boolean;
  }> = [
    { category: 'Science & Space', preferVideo: true, requireVideo: false },
    { category: 'World Affairs', preferVideo: true, requireVideo: false },
    { category: 'Climate & Energy', preferVideo: true, requireVideo: true },
  ];

  const pickedIds = new Set<string>([lead.id]);
  const secondary: NewsItem[] = [];

  for (const slot of seriesOrder) {
    const candidates = filteredItems.filter(
      (item) => !pickedIds.has(item.id) && item.category === slot.category,
    );
    const chosen =
      (slot.preferVideo ? candidates.find((item) => item.mediaType === 'video') : undefined) ??
      candidates[0];

    if (chosen) {
      pickedIds.add(chosen.id);
      secondary.push(slot.requireVideo ? ensureClimateVideoClip(chosen) : chosen);
    }
  }

  if (secondary.length < 3) {
    for (const item of filteredItems) {
      if (secondary.length >= 3) break;
      if (!pickedIds.has(item.id)) {
        pickedIds.add(item.id);
        secondary.push(item);
      }
    }
  }

  return { lead, secondary };
}
