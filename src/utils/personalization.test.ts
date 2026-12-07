import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CATEGORY_IMAGE_POOLS,
  getEditorialEdition,
  getSeededFallbackImage,
} from '../data/editorialEdition';
import {
  DEFAULT_USER_PREFERENCES,
  filterNewsItems,
  formatRelativeTime,
  getRelatedArticles,
  rankPersonalizedArticles,
  recordArticleInteraction,
  selectHeroStories,
  toggleBookmark,
  toggleTopicInterest,
} from './personalization';

test('rankPersonalizedArticles prioritizes user-selected topics', () => {
  const now = Date.parse('2026-12-06T12:00:00.000Z');
  const items = getEditorialEdition(now);

  const climatePrefs = {
    ...DEFAULT_USER_PREFERENCES,
    topics: ['climate' as const],
  };

  const ranked = rankPersonalizedArticles(items, climatePrefs, 3, now);
  assert.equal(ranked.length, 3);
  assert.equal(ranked[0].topicKey, 'climate');
  assert.match(ranked[0].recommendationReason, /Clean Energy/);
});

test('toggleTopicInterest toggles cleanly and prevents removing the final topic', () => {
  const single = { ...DEFAULT_USER_PREFERENCES, topics: ['ai' as const] };
  const unchanged = toggleTopicInterest(single, 'ai');
  assert.deepEqual(unchanged.topics, ['ai']);

  const added = toggleTopicInterest(single, 'science');
  assert.deepEqual(added.topics, ['ai', 'science']);

  const removed = toggleTopicInterest(added, 'ai');
  assert.deepEqual(removed.topics, ['science']);
});

test('recordArticleInteraction boosts topic click weights and tracks recent reads', () => {
  const now = Date.parse('2026-12-06T12:00:00.000Z');
  const items = getEditorialEdition(now);
  const spaceItem = items.find((i) => i.topicKey === 'science')!;

  const updated = recordArticleInteraction(DEFAULT_USER_PREFERENCES, spaceItem);
  assert.equal(updated.clickedTopics.science, 1);
  assert.equal(updated.recentReadIds[0], spaceItem.id);
});

test('toggleBookmark adds and removes bookmarked IDs', () => {
  const added = toggleBookmark(DEFAULT_USER_PREFERENCES, 'ed-ai-optical-clusters');
  assert.equal(added.bookmarkedIds.includes('ed-ai-optical-clusters'), true);

  const removed = toggleBookmark(added, 'ed-ai-optical-clusters');
  assert.equal(removed.bookmarkedIds.includes('ed-ai-optical-clusters'), false);
});

test('getRelatedArticles returns same-topic stories first excluding the active item', () => {
  const items = getEditorialEdition();
  const target = items[0];
  const related = getRelatedArticles(target, items, 3);

  assert.equal(related.length, 3);
  assert.equal(related.some((r) => r.id === target.id), false);
});

test('filterNewsItems returns only stories matching the selected category tab with valid images', () => {
  const items = getEditorialEdition();
  const aiItems = filterNewsItems(items, {
    activeCategory: 'AI & Models',
    showSavedOnly: false,
    bookmarkedIds: [],
    searchQuery: '',
  });
  assert.ok(aiItems.length > 0);
  assert.equal(aiItems.every((i) => i.category === 'AI & Models' && Boolean(i.imageUrl)), true);

  const spaceItems = filterNewsItems(items, {
    activeCategory: 'Science & Space',
    showSavedOnly: false,
    bookmarkedIds: [],
    searchQuery: '',
  });
  assert.ok(spaceItems.length > 0);
  assert.equal(spaceItems.every((i) => i.category === 'Science & Space' && Boolean(i.imageUrl)), true);
});

test('formatRelativeTime formats minutes, hours, and days cleanly', () => {
  const now = Date.parse('2026-12-06T12:00:00.000Z');
  assert.equal(formatRelativeTime('2026-12-06T11:45:00.000Z', now), '15m ago');
  assert.equal(formatRelativeTime('2026-12-06T09:00:00.000Z', now), '3h ago');
  assert.equal(formatRelativeTime('2026-12-05T10:00:00.000Z', now), 'Yesterday');
});

test('rankPersonalizedArticles guarantees unique display and fallback images across cards', () => {
  const now = Date.parse('2026-12-06T12:00:00.000Z');
  const sharedImg = '/src/assets/images/hero_ai_datacenter_1796555469235.jpg';
  const duplicateAiItems = getEditorialEdition(now)
    .slice(0, 4)
    .map((item, idx) => ({
      ...item,
      id: `dup-ai-${idx}`,
      topicKey: 'ai' as const,
      category: 'AI & Models' as const,
      imageUrl: sharedImg,
      fallbackImageUrl: sharedImg,
    }));

  const ranked = rankPersonalizedArticles(
    duplicateAiItems,
    { ...DEFAULT_USER_PREFERENCES, topics: ['ai'] },
    4,
    now,
  );
  const uniqueDisplay = new Set(ranked.map((r) => r.imageUrl));
  const uniqueFallback = new Set(ranked.map((r) => r.fallbackImageUrl));
  assert.equal(uniqueDisplay.size, 4);
  assert.equal(uniqueFallback.size, 4);
});

test('selectHeroStories orders default All secondary cards as Science & Space, World Affairs, Climate & Energy with video clip', () => {
  const now = Date.parse('2026-12-06T12:00:00.000Z');
  const items = getEditorialEdition(now);

  const hero = selectHeroStories(items, {
    activeCategory: 'All',
    showSavedOnly: false,
    searchQuery: '',
  });

  assert.ok(hero.lead);
  assert.equal(hero.secondary.length, 3);
  assert.deepEqual(
    hero.secondary.map((item) => item.category),
    ['Science & Space', 'World Affairs', 'Climate & Energy'],
  );
  assert.equal(hero.secondary[2].mediaType, 'video');
  assert.ok(hero.secondary[2].videoDuration);
});

test('selectHeroStories upgrades Climate & Energy photo card to a video clip if only photo articles exist', () => {
  const now = Date.parse('2026-12-06T12:00:00.000Z');
  const items = getEditorialEdition(now).map((item) =>
    item.category === 'Climate & Energy'
      ? { ...item, mediaType: 'photo' as const, videoDuration: undefined, reelChapters: undefined }
      : item,
  );

  const hero = selectHeroStories(items, {
    activeCategory: 'All',
    showSavedOnly: false,
    searchQuery: '',
  });

  assert.equal(hero.secondary[2].category, 'Climate & Energy');
  assert.equal(hero.secondary[2].mediaType, 'video');
  assert.ok(hero.secondary[2].videoDuration);
  assert.ok(hero.secondary[2].reelChapters && hero.secondary[2].reelChapters.length >= 2);
});

test('selectHeroStories keeps standard focused slice when category filter is active', () => {
  const now = Date.parse('2026-12-06T12:00:00.000Z');
  const techItems = filterNewsItems(getEditorialEdition(now), {
    activeCategory: 'Tech & Chips',
    showSavedOnly: false,
    bookmarkedIds: [],
    searchQuery: '',
  });

  const hero = selectHeroStories(techItems, {
    activeCategory: 'Tech & Chips',
    showSavedOnly: false,
    searchQuery: '',
  });

  assert.ok(hero.lead);
  assert.equal(hero.lead.category, 'Tech & Chips');
  assert.equal(hero.secondary.every((item) => item.category === 'Tech & Chips'), true);
});

test('editorial edition keeps every story image, fallback, and video chapter strictly inside its own domain pool', () => {
  const items = getEditorialEdition();
  for (const item of items) {
    const allowedPool = CATEGORY_IMAGE_POOLS[item.topicKey];
    assert.ok(
      allowedPool.includes(item.imageUrl),
      `${item.id} imageUrl ${item.imageUrl} does not belong to topic ${item.topicKey}`,
    );
    assert.ok(
      allowedPool.includes(item.fallbackImageUrl),
      `${item.id} fallbackImageUrl ${item.fallbackImageUrl} does not belong to topic ${item.topicKey}`,
    );
    if (item.reelChapters) {
      for (const ch of item.reelChapters) {
        assert.ok(
          allowedPool.includes(ch.visualUrl),
          `${item.id} chapter "${ch.highlight}" uses non-${item.topicKey} visual ${ch.visualUrl}`,
        );
      }
    }
  }
});

test('getSeededFallbackImage stays strictly inside domain pool even if all candidates are excluded', () => {
  const climateExclude = new Set(CATEGORY_IMAGE_POOLS.climate);
  const picked = getSeededFallbackImage('climate', 'exhausted-seed', climateExclude);
  assert.equal(CATEGORY_IMAGE_POOLS.climate.includes(picked), true);
});


