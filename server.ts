import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { getEditorialEdition } from './src/data/editorialEdition';
import type { NewsFeedResponse, NewsItem } from './src/types/news';
import {
  deduplicateAndSortNews,
  diversifyFeedImages,
  extractArticleParagraphs,
  extractOgImageFromHtml,
  parseRssOrAtomXml,
  type FeedSourceMeta,
} from './src/utils/rssParser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface RssSourceConfig extends FeedSourceMeta {
  url: string;
}

const KEYLESS_PUBLIC_FEEDS: RssSourceConfig[] = [
  {
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    source: 'BBC World',
    defaultCategory: 'World Affairs',
  },
  {
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
    source: 'BBC Technology',
    defaultCategory: 'Tech & Chips',
  },
  {
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    source: 'TechCrunch AI',
    defaultCategory: 'AI & Models',
  },
  {
    url: 'https://feeds.arstechnica.com/arstechnica/index',
    source: 'Ars Technica',
    defaultCategory: 'Tech & Chips',
  },
  {
    url: 'https://feeds.npr.org/1001/rss.xml',
    source: 'NPR News',
    defaultCategory: 'World Affairs',
  },
  {
    url: 'https://www.nasa.gov/rss/dyn/breaking_news.rss',
    source: 'NASA Breaking',
    defaultCategory: 'Science & Space',
  },
  {
    url: 'https://www.theguardian.com/environment/climate-crisis/rss',
    source: 'The Guardian Climate',
    defaultCategory: 'Climate & Energy',
  },
  {
    url: 'https://www.theguardian.com/science/rss',
    source: 'The Guardian Science',
    defaultCategory: 'Science & Space',
  },
  {
    url: 'https://www.theguardian.com/environment/energy/rss',
    source: 'The Guardian Energy',
    defaultCategory: 'Climate & Energy',
  },
  {
    url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCLA_DiR1FfKNvjuUpBHmylQ',
    source: 'NASA Video',
    defaultCategory: 'Science & Space',
    defaultMediaType: 'video',
  },
  {
    url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCXZCJLdBC09xxGZ6gcdrc6A',
    source: 'OpenAI Video',
    defaultCategory: 'AI & Models',
    defaultMediaType: 'video',
  },
];

const CACHE_TTL_MS = 3 * 60_000;
let cachedFeed: { timestamp: number; payload: NewsFeedResponse } | null = null;

async function fetchSingleFeed(feed: RssSourceConfig): Promise<{ source: string; items: NewsItem[] }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'MeridianPress/1.0 (+https://meridian-press.local)',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
      },
    });

    if (!response.ok) {
      return { source: feed.source, items: [] };
    }

    const xml = await response.text();
    const parsed = parseRssOrAtomXml(xml, {
      source: feed.source,
      defaultCategory: feed.defaultCategory,
      defaultMediaType: feed.defaultMediaType,
    });
    return { source: feed.source, items: parsed };
  } catch {
    return { source: feed.source, items: [] };
  } finally {
    clearTimeout(timer);
  }
}

async function enrichImagelessArticles(items: NewsItem[]): Promise<NewsItem[]> {
  const targets = items
    .filter(
      (item) =>
        item.isLiveFeed &&
        !item.youtubeEmbedId &&
        item.imageUrl.startsWith('/src/assets/images/') &&
        /^https?:\/\//i.test(item.url),
    )
    .slice(0, 24);

  if (targets.length === 0) return items;

  const resolvedMap = new Map<string, string>();
  await Promise.allSettled(
    targets.map(async (item) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1800);
      try {
        const res = await fetch(item.url, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'MeridianPress/1.0 (+https://meridian-press.local)',
            Accept: 'text/html,application/xhtml+xml',
          },
        });
        if (!res.ok) return;
        const html = await res.text();
        const ogUrl = extractOgImageFromHtml(html);
        if (ogUrl) {
          resolvedMap.set(item.id, ogUrl);
        }
      } catch {
        // Keep seeded local editorial fallback image
      } finally {
        clearTimeout(timer);
      }
    }),
  );

  if (resolvedMap.size === 0) return items;
  return items.map((item) => {
    const enriched = resolvedMap.get(item.id);
    return enriched ? { ...item, imageUrl: enriched } : item;
  });
}

async function buildNewsFeed(forceRefresh: boolean): Promise<NewsFeedResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedFeed && now - cachedFeed.timestamp < CACHE_TTL_MS) {
    return cachedFeed.payload;
  }

  const results = await Promise.allSettled(KEYLESS_PUBLIC_FEEDS.map(fetchSingleFeed));
  const liveItems: NewsItem[] = [];
  const sourcesUsed: string[] = [];

  for (const res of results) {
    if (res.status === 'fulfilled' && res.value.items.length > 0) {
      sourcesUsed.push(res.value.source);
      liveItems.push(...res.value.items.slice(0, 6));
    }
  }

  const enrichedLiveItems = await enrichImagelessArticles(liveItems);
  const editorialItems = getEditorialEdition(now);
  const combined = diversifyFeedImages(
    deduplicateAndSortNews([...editorialItems, ...enrichedLiveItems]).slice(0, 54),
  );

  const payload: NewsFeedResponse = {
    items: combined,
    fetchedAt: new Date(now).toISOString(),
    liveSourceCount: sourcesUsed.length,
    sourcesUsed: sourcesUsed.length > 0 ? sourcesUsed : ['Meridian Press Editorial Desk'],
    mode: sourcesUsed.length > 0 ? 'live-hybrid' : 'editorial-fallback',
  };

  cachedFeed = { timestamp: now, payload };
  return payload;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get('/api/news', async (req, res) => {
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    try {
      const feed = await buildNewsFeed(forceRefresh);
      res.setHeader('Cache-Control', 'no-store');
      res.json(feed);
    } catch {
      const fallbackNow = Date.now();
      res.json({
        items: getEditorialEdition(fallbackNow),
        fetchedAt: new Date(fallbackNow).toISOString(),
        liveSourceCount: 0,
        sourcesUsed: ['Meridian Press Editorial Desk'],
        mode: 'editorial-fallback',
      } satisfies NewsFeedResponse);
    }
  });

  app.get('/api/article/:id', async (req, res) => {
    const articleId = req.params.id;
    if (typeof articleId !== 'string' || articleId.length === 0 || articleId.length > 120) {
      res.status(400).json({ paragraphs: [] });
      return;
    }
    const feed = cachedFeed?.payload ?? (await buildNewsFeed(false));
    const item = feed.items.find((entry) => entry.id === articleId);
    if (!item) {
      res.status(404).json({ paragraphs: [] });
      return;
    }

    const fallbackParagraphs =
      item.detailsParagraphs && item.detailsParagraphs.length > 0
        ? item.detailsParagraphs
        : [item.summary, ...item.keyPoints];

    if (!item.isLiveFeed || !/^https?:\/\//i.test(item.url)) {
      res.json({ paragraphs: fallbackParagraphs });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const response = await fetch(item.url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'MeridianPress/1.0 (+https://meridian-press.local)',
          Accept: 'text/html,application/xhtml+xml',
        },
      });
      if (!response.ok) {
        res.json({ paragraphs: fallbackParagraphs });
        return;
      }
      const html = await response.text();
      const extracted = extractArticleParagraphs(html, 4);
      const resultParagraphs = extracted.length > 0 ? extracted : fallbackParagraphs;
      item.detailsParagraphs = resultParagraphs;
      res.json({ paragraphs: resultParagraphs });
    } catch {
      res.json({ paragraphs: fallbackParagraphs });
    } finally {
      clearTimeout(timer);
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Meridian Press server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
