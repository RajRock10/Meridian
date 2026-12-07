import {
  CATEGORY_IMAGE_POOLS,
  getSeededFallbackImage,
  getTopicKeyFromCategory,
} from '../data/editorialEdition';
import type { NewsCategory, NewsItem, TopicKey } from '../types/news';

export interface FeedSourceMeta {
  source: string;
  defaultCategory: Exclude<NewsCategory, 'All'>;
  defaultMediaType?: 'photo' | 'video';
}

const NAMED_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&mdash;': '—',
  '&ndash;': '–',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“',
  '&hellip;': '…',
};

export function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  let output = input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  output = output.replace(
    /&(amp|lt|gt|quot|apos|nbsp|mdash|ndash|rsquo|lsquo|rdquo|ldquo|hellip);|&#39;/g,
    (match) => NAMED_ENTITIES[match] ?? match,
  );
  output = output.replace(/&#(\d+);/g, (_, dec) => {
    const code = Number(dec);
    return Number.isFinite(code) && code > 0 ? String.fromCharCode(code) : '';
  });
  output = output.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
    const code = parseInt(hex, 16);
    return Number.isFinite(code) && code > 0 ? String.fromCharCode(code) : '';
  });
  return output;
}

export function stripHtmlTags(input: string): string {
  const decoded = decodeHtmlEntities(input);
  return decoded
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTagContent(block: string, tagName: string): string {
  const escapedTag = tagName.replace(/[:]/g, '\\:');
  const regex = new RegExp(`<${escapedTag}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}>`, 'i');
  const match = block.match(regex);
  return match ? decodeHtmlEntities(match[1]).trim() : '';
}

function extractAtomLink(block: string): string {
  const alternateMatch = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (alternateMatch?.[1]) return decodeHtmlEntities(alternateMatch[1].trim());
  const hrefMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (hrefMatch?.[1]) return decodeHtmlEntities(hrefMatch[1].trim());
  return extractTagContent(block, 'link');
}

export function upgradeImageResolution(url: string): string {
  if (!url) return url;
  // Upgrade BBC small 240px thumbnails to crisp 976px editorial resolution
  if (url.includes('ichef.bbci.co.uk/ace/standard/240/')) {
    return url.replace('/ace/standard/240/', '/ace/standard/976/');
  }
  if (url.includes('ichef.bbci.co.uk/news/240/')) {
    return url.replace('/news/240/', '/news/976/');
  }
  // Upgrade unsigned Guardian thumbnails only; preserve HMAC-signed URLs (&s=...)
  if (url.includes('i.guim.co.uk/img/media/') && !/[?&]s=/i.test(url)) {
    return url.replace(/([?&]width=)\d+/i, '$1960');
  }
  // Upgrade NASA dynamicimage small thumbnails to 1200px wide
  if (url.includes('assets.science.nasa.gov/dynamicimage/')) {
    return url
      .replace(/([?&]w=)\d+/i, '$11200')
      .replace(/&h=\d+/i, '');
  }
  return url;
}

function isUsableImageUrl(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  if (/youtube\.com\/v\/|\.swf(\?|$)|\.mp4(\?|$)|\.m3u8(\?|$)/i.test(url)) return false;
  if (/pixel|tracker|spacer|1x1|blank\.gif|favicon|nasa-meatball/i.test(url)) return false;
  return true;
}

export function extractImageUrlFromXmlBlock(block: string): string | null {
  const mediaContentTags = block.match(/<media:content\b[^>]*>/gi) ?? [];
  const mediaCandidates: Array<{ url: string; width: number }> = [];
  for (const tag of mediaContentTags) {
    const urlMatch = tag.match(/url=["'](https?:\/\/[^"']+)["']/i);
    if (!urlMatch?.[1]) continue;
    const candidate = decodeHtmlEntities(urlMatch[1]);
    if (!isUsableImageUrl(candidate)) continue;

    const looksLikeImageTag =
      /medium=["']image["']|type=["']image\//i.test(tag) ||
      /\.(?:jpe?g|png|webp|avif)(?:[?#]|$)/i.test(candidate);
    if (looksLikeImageTag) {
      const widthMatch = tag.match(/width=["'](\d+)["']/i);
      const width = widthMatch?.[1] ? Number(widthMatch[1]) : 0;
      mediaCandidates.push({ url: upgradeImageResolution(candidate), width });
    }
  }
  if (mediaCandidates.length > 0) {
    mediaCandidates.sort((a, b) => b.width - a.width);
    return mediaCandidates[0].url;
  }

  const mediaThumbMatch = block.match(
    /<media:thumbnail[^>]*url=["'](https?:\/\/[^"']+)["'][^>]*>/i,
  );
  if (mediaThumbMatch?.[1]) {
    const candidate = decodeHtmlEntities(mediaThumbMatch[1]);
    if (isUsableImageUrl(candidate)) {
      return upgradeImageResolution(candidate);
    }
  }

  const enclosureMatch = block.match(
    /<enclosure[^>]*type=["']image\/[^"']*["'][^>]*url=["'](https?:\/\/[^"']+)["'][^>]*>/i,
  );
  if (enclosureMatch?.[1]) {
    const candidate = decodeHtmlEntities(enclosureMatch[1]);
    if (isUsableImageUrl(candidate)) return upgradeImageResolution(candidate);
  }

  const enclosureAltMatch = block.match(
    /<enclosure[^>]*url=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp|avif)[^"']*)["'][^>]*>/i,
  );
  if (enclosureAltMatch?.[1]) {
    const candidate = decodeHtmlEntities(enclosureAltMatch[1]);
    if (isUsableImageUrl(candidate)) return upgradeImageResolution(candidate);
  }

  const decoded = decodeHtmlEntities(block);
  const imgTagMatches = decoded.match(/<img[^>]*src=["'](https?:\/\/[^"']+)["'][^>]*>/gi) ?? [];
  for (const imgTag of imgTagMatches) {
    const srcMatch = imgTag.match(/src=["'](https?:\/\/[^"']+)["']/i);
    const candidate = srcMatch?.[1];
    if (candidate && isUsableImageUrl(candidate) && !/\.svg(\?|$)/i.test(candidate)) {
      return upgradeImageResolution(candidate);
    }
  }

  return null;
}

export function extractOgImageFromHtml(html: string): string | null {
  if (!html || typeof html !== 'string') return null;

  const patterns = [
    /<meta[^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["'][^>]+content=["'](https?:\/\/[^"']+)["'][^>]*>/i,
    /<meta[^>]+content=["'](https?:\/\/[^"']+)["'][^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["'][^>]*>/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (!match?.[1]) continue;
    const candidate = decodeHtmlEntities(match[1].trim());
    if (
      isUsableImageUrl(candidate) &&
      !/tc-logo|site-logo|default-logo|placeholder|avatar|badge|icon|meatball/i.test(candidate)
    ) {
      return upgradeImageResolution(candidate);
    }
  }

  return null;
}

export function extractYouTubeVideoId(link: string, block: string): string | null {
  const ytTag = extractTagContent(block, 'yt:videoId');
  if (ytTag && /^[a-zA-Z0-9_-]{8,15}$/.test(ytTag)) return ytTag;

  const watchMatch = link.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{8,15})/);
  if (watchMatch?.[1]) return watchMatch[1];

  return null;
}

interface KeywordRule {
  pattern: RegExp;
  label: string;
}

const AI_RULES: KeywordRule[] = [
  { pattern: /\bA\.?I\.?\b/i, label: 'ai' },
  { pattern: /\bartificial intelligence\b/i, label: 'artificial intelligence' },
  { pattern: /\b(llm|llms|large language model|foundation model)\b/i, label: 'llm' },
  { pattern: /\b(openai|anthropic|deepmind|gemini|claude|chatgpt|gpt-?\d*|copilot)\b/i, label: 'models' },
  { pattern: /\b(neural network|machine learning|generative|diffusion|agentic)\b/i, label: 'machine learning' },
];

const TECH_RULES: KeywordRule[] = [
  { pattern: /\b(semiconductor|semiconductors|chip|chips|microchip|silicon|lithography|wafer)\b/i, label: 'chips' },
  { pattern: /\b(nvidia|tsmc|intel|amd|qualcomm|arm|broadcom)\b/i, label: 'hardware' },
  { pattern: /\b(robot|robots|robotics|humanoid|actuator)\b/i, label: 'robotics' },
  { pattern: /\b(cybersecurity|ransomware|encryption|zero-day|software|open[- ]source|linux)\b/i, label: 'software' },
  { pattern: /\b(smartphone|wearable|vr|ar|headset|device|compute)\b/i, label: 'tech' },
];

const SCIENCE_RULES: KeywordRule[] = [
  { pattern: /\b(nasa|esa|spacex|rocket|launch|lunar|mars|moon|orbit|orbital)\b/i, label: 'space' },
  { pattern: /\b(telescope|james webb|astronomy|galaxy|planet|asteroid|parker solar|solar system|apod|messenger)\b/i, label: 'astronomy' },
  { pattern: /\b(quantum|physics|cern|particle|genome|biotech|crispr|neuroscience|satellite)\b/i, label: 'science' },
];

const CLIMATE_RULES: KeywordRule[] = [
  { pattern: /\b(climate|global warming|emissions|carbon|decarbonization|net[- ]zero)\b/i, label: 'climate' },
  { pattern: /\b(fusion|tokamak|nuclear energy|renewable|wind turbine|solar farm|solar power|solar panel|battery storage|clean energy|clean grid|geothermal)\b/i, label: 'energy' },
  { pattern: /\b(electric vehicle|ev fleet|grid storage|wildfire|glacier|sea level)\b/i, label: 'sustainability' },
];

const WORLD_RULES: KeywordRule[] = [
  { pattern: /\b(summit|parliament|treaty|diplomacy|trade|election|minister|president|prime minister)\b/i, label: 'policy' },
  { pattern: /\b(united nations|sanctions|central bank|geopolitics|border|ceasefire|accord)\b/i, label: 'world' },
];

export function classifyTopicAndCategory(
  title: string,
  summary: string,
  defaultCategory: Exclude<NewsCategory, 'All'>,
): { category: Exclude<NewsCategory, 'All'>; topicKey: TopicKey; keywords: string[] } {
  const titleText = title.trim();
  const bodyText = summary.trim();
  const matchedKeywords: string[] = [];

  const scoreRules = (rules: KeywordRule[], weight: number) =>
    rules.reduce((acc, rule) => {
      let points = 0;
      if (rule.pattern.test(titleText)) {
        points += 2.0 * weight;
        matchedKeywords.push(rule.label);
      } else if (rule.pattern.test(bodyText)) {
        points += 1.0 * weight;
        matchedKeywords.push(rule.label);
      }
      return acc + points;
    }, 0);

  const scores: Array<{ category: Exclude<NewsCategory, 'All'>; score: number }> = [
    { category: 'AI & Models', score: scoreRules(AI_RULES, 1.2) },
    { category: 'Tech & Chips', score: scoreRules(TECH_RULES, 1.1) },
    { category: 'Science & Space', score: scoreRules(SCIENCE_RULES, 1.15) },
    { category: 'Climate & Energy', score: scoreRules(CLIMATE_RULES, 1.15) },
    { category: 'World Affairs', score: scoreRules(WORLD_RULES, 1.05) },
  ];

  scores.sort((a, b) => b.score - a.score);
  const top = scores[0];
  const chosenCategory = top.score > 0 ? top.category : defaultCategory;
  const topicKey = getTopicKeyFromCategory(chosenCategory);

  return {
    category: chosenCategory,
    topicKey,
    keywords: Array.from(new Set(matchedKeywords)).slice(0, 6),
  };
}

function conciseSentence(raw: string, fallbackTitle: string): string {
  const cleaned = stripHtmlTags(raw);
  if (!cleaned || cleaned.length < 24) {
    return `${fallbackTitle} — full visual dispatch and key developments.`;
  }
  if (cleaned.length <= 145) return cleaned;
  const slice = cleaned.slice(0, 142);
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).trim()}…`;
}

function buildKeyPoints(rawSummary: string, title: string, category: string, source: string): string[] {
  const cleaned = stripHtmlTags(rawSummary);
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25 && s.length < 260);

  const points: string[] = [];
  for (const s of sentences.slice(0, 3)) {
    points.push(s);
  }

  if (points.length === 0) {
    points.push(`Live ${category} coverage reported by ${source}: ${title}.`);
  }
  if (points.length === 1) {
    points.push(`Filed under ${category} from ${source}'s active wire feed.`);
  }

  return points.slice(0, 3);
}

export function extractArticleParagraphs(html: string, limit: number = 4): string[] {
  if (!html || typeof html !== 'string') return [];

  const articleMatch = html.match(/<article\b[\s\S]*?<\/article>/i);
  const scope = articleMatch ? articleMatch[0] : html;
  const pMatches = scope.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) ?? [];

  const paragraphs: string[] = [];
  const seen = new Set<string>();

  for (const pBlock of pMatches) {
    const text = stripHtmlTags(pBlock);
    if (text.length < 55 || text.length > 650) continue;
    if (/cookie|subscribe|sign up|newsletter|privacy policy|all rights reserved|advertisement|javascript/i.test(text)) {
      continue;
    }
    const key = text.slice(0, 60).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    paragraphs.push(text);
    if (paragraphs.length >= limit) break;
  }

  return paragraphs;
}

function slugId(prefix: string, raw: string): string {
  const normalized = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return `${prefix}-${normalized || 'item'}`;
}

export function parseRssOrAtomXml(xml: string, feedMeta: FeedSourceMeta): NewsItem[] {
  if (!xml || typeof xml !== 'string') return [];

  const isAtom = /<feed[\s>]/i.test(xml) && /<entry[\s>]/i.test(xml);
  const blockRegex = isAtom ? /<entry\b[\s\S]*?<\/entry>/gi : /<item\b[\s\S]*?<\/item>/gi;
  const blocks = xml.match(blockRegex) ?? [];

  const items: NewsItem[] = [];

  for (const block of blocks.slice(0, 12)) {
    const rawTitle = extractTagContent(block, 'title');
    const title = stripHtmlTags(rawTitle);
    if (!title || title.length < 8) continue;

    const link = isAtom ? extractAtomLink(block) : extractTagContent(block, 'link') || extractAtomLink(block);
    if (!link || !/^https?:\/\//i.test(link)) continue;

    const rawDesc =
      extractTagContent(block, 'media:description') ||
      extractTagContent(block, 'description') ||
      extractTagContent(block, 'summary') ||
      extractTagContent(block, 'content:encoded') ||
      extractTagContent(block, 'content');

    const rawDate =
      extractTagContent(block, 'pubDate') ||
      extractTagContent(block, 'published') ||
      extractTagContent(block, 'updated') ||
      extractTagContent(block, 'dc:date');

    const parsedTime = rawDate ? Date.parse(rawDate) : NaN;
    const publishedAt = Number.isFinite(parsedTime) ? new Date(parsedTime).toISOString() : new Date().toISOString();

    const { category, topicKey, keywords } = classifyTopicAndCategory(
      title,
      rawDesc,
      feedMeta.defaultCategory,
    );

    const youtubeEmbedId = extractYouTubeVideoId(link, block) ?? undefined;
    const extractedImage = extractImageUrlFromXmlBlock(block);
    const seed = `${feedMeta.source}-${title}-${link}`;
    const fallbackImageUrl = getSeededFallbackImage(topicKey, seed);
    const imageUrl =
      (youtubeEmbedId && (!extractedImage || !extractedImage.includes('ytimg.com'))
        ? `https://i.ytimg.com/vi/${youtubeEmbedId}/hqdefault.jpg`
        : extractedImage) || fallbackImageUrl;

    const mediaType: 'photo' | 'video' =
      youtubeEmbedId || feedMeta.defaultMediaType === 'video' ? 'video' : 'photo';

    const rawEncoded = extractTagContent(block, 'content:encoded') || extractTagContent(block, 'content');
    const encodedParagraphs = extractArticleParagraphs(rawEncoded, 3);
    const cleanedDesc = stripHtmlTags(rawDesc);
    const detailsParagraphs =
      encodedParagraphs.length > 0
        ? encodedParagraphs
        : cleanedDesc.length > 35
          ? [cleanedDesc]
          : [`${title} — reported live by ${feedMeta.source} in ${category}.`];

    items.push({
      id: slugId(feedMeta.source.replace(/\s+/g, '-').toLowerCase(), `${title}-${publishedAt.slice(0, 10)}`),
      title,
      summary: conciseSentence(rawDesc, title),
      detailsParagraphs,
      keyPoints: buildKeyPoints(rawEncoded || rawDesc, title, category, feedMeta.source),
      category,
      topicKey,
      source: feedMeta.source,
      publishedAt,
      url: link,
      imageUrl,
      fallbackImageUrl,
      mediaType,
      videoDuration: mediaType === 'video' ? '02:30' : undefined,
      youtubeEmbedId,
      isLiveFeed: true,
      keywords: keywords.length > 0 ? keywords : [topicKey, category.toLowerCase()],
    });
  }

  return items;
}

export function diversifyFeedImages(items: NewsItem[]): NewsItem[] {
  const usedDisplayByCategory = new Map<TopicKey, Set<string>>();
  const usedFallbackByCategory = new Map<TopicKey, Set<string>>();
  const recentDisplayUrls: string[] = [];

  return items.map((item) => {
    const catDisplaySet = usedDisplayByCategory.get(item.topicKey) ?? new Set<string>();
    const catFallbackSet = usedFallbackByCategory.get(item.topicKey) ?? new Set<string>();

    let nextImageUrl = item.imageUrl;
    const isLocalImage = nextImageUrl.startsWith('/src/assets/images/');
    const isDuplicateInCategory = catDisplaySet.has(nextImageUrl);
    const isDuplicateInRecent = recentDisplayUrls.includes(nextImageUrl);

    if ((isLocalImage && (isDuplicateInCategory || isDuplicateInRecent)) || isDuplicateInCategory) {
      const pool = CATEGORY_IMAGE_POOLS[item.topicKey] ?? [];
      const blocked = new Set<string>([...catDisplaySet, ...recentDisplayUrls]);
      const freshFromPool = pool.find((img) => !blocked.has(img));
      nextImageUrl = freshFromPool ?? getSeededFallbackImage(item.topicKey, `${item.id}-disp`, blocked);
    }

    const fallbackBlocked = new Set<string>([
      nextImageUrl,
      ...catDisplaySet,
      ...catFallbackSet,
      ...recentDisplayUrls,
    ]);
    const nextFallbackUrl =
      item.fallbackImageUrl && !fallbackBlocked.has(item.fallbackImageUrl)
        ? item.fallbackImageUrl
        : getSeededFallbackImage(item.topicKey, `${item.id}-fb`, fallbackBlocked);

    catDisplaySet.add(nextImageUrl);
    catFallbackSet.add(nextFallbackUrl);
    usedDisplayByCategory.set(item.topicKey, catDisplaySet);
    usedFallbackByCategory.set(item.topicKey, catFallbackSet);

    recentDisplayUrls.push(nextImageUrl);
    if (recentDisplayUrls.length > 8) {
      recentDisplayUrls.shift();
    }

    return {
      ...item,
      imageUrl: nextImageUrl,
      fallbackImageUrl: nextFallbackUrl,
    };
  });
}

const HEADLINE_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'what', 'when',
  'where', 'who', 'why', 'how', 'are', 'was', 'were', 'has', 'have', 'had',
  'not', 'but', 'out', 'off', 'new', 'says', 'say', 'said', 'tells', 'told',
  'about', 'after', 'over', 'under', 'will', 'can', 'could', 'would', 'should',
]);

function extractHeadlineTokens(title: string): string[] {
  return Array.from(
    new Set(
      title
        .toLowerCase()
        .replace(/['’]s\b/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter((word) => word.length >= 2 && !HEADLINE_STOP_WORDS.has(word)),
    ),
  );
}

function isNearDuplicateStory(a: NewsItem, aTokens: string[], b: NewsItem, bTokens: string[]): boolean {
  if (aTokens.length === 0 || bTokens.length === 0) return false;
  const bSet = new Set(bTokens);
  let shared = 0;
  for (const token of aTokens) {
    if (bSet.has(token)) shared += 1;
  }

  const minLen = Math.min(aTokens.length, bTokens.length);
  const overlapRatio = shared / minLen;

  const sameSource = a.source.toLowerCase() === b.source.toLowerCase();
  const timeDeltaHours = Math.abs(Date.parse(a.publishedAt) - Date.parse(b.publishedAt)) / 3_600_000;
  const closeInTime = !Number.isFinite(timeDeltaHours) || timeDeltaHours <= 72;

  if (sameSource && closeInTime && (overlapRatio >= 0.55 || shared >= 4)) {
    return true;
  }

  if (a.topicKey === b.topicKey && (!Number.isFinite(timeDeltaHours) || timeDeltaHours <= 36)) {
    return overlapRatio >= 0.72 && shared >= 5;
  }

  return false;
}

export function deduplicateAndSortNews(items: NewsItem[]): NewsItem[] {
  const chronological = [...items].sort((a, b) => {
    const timeDiff = Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    if (Number.isFinite(timeDiff) && timeDiff !== 0) return timeDiff;
    return a.id.localeCompare(b.id);
  });

  const seenTitles = new Set<string>();
  const accepted: Array<{ item: NewsItem; tokens: string[] }> = [];

  for (const item of chronological) {
    const normalizedTitle = item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .slice(0, 64);

    if (!normalizedTitle || seenTitles.has(normalizedTitle)) continue;

    const tokens = extractHeadlineTokens(item.title);
    const nearDup = accepted.some((entry) => isNearDuplicateStory(item, tokens, entry.item, entry.tokens));
    if (nearDup) continue;

    seenTitles.add(normalizedTitle);
    accepted.push({ item, tokens });
  }

  return diversifyFeedImages(accepted.map((entry) => entry.item));
}
