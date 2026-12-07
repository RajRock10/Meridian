import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyTopicAndCategory,
  deduplicateAndSortNews,
  diversifyFeedImages,
  extractArticleParagraphs,
  extractImageUrlFromXmlBlock,
  extractOgImageFromHtml,
  parseRssOrAtomXml,
  upgradeImageResolution,
} from './rssParser';

test('extractArticleParagraphs extracts clean article paragraphs and skips cookie/newsletter boilerplate', () => {
  const html = `
    <html><body>
      <article>
        <p>Sign up for our daily newsletter to get breaking alerts and subscribe today.</p>
        <p>Semiconductor engineers confirmed that backside power delivery increased chip density by 22 percent in pilot runs across two facilities.</p>
        <p>Independent auditors verified the thermal readings during sustained workloads at full clock speeds.</p>
      </article>
    </body></html>
  `;
  const paragraphs = extractArticleParagraphs(html, 3);
  assert.equal(paragraphs.length, 2);
  assert.match(paragraphs[0], /Semiconductor engineers confirmed/);
  assert.match(paragraphs[1], /Independent auditors verified/);
});

test('parseRssOrAtomXml extracts RSS 2.0 items with media thumbnails and cleans HTML', () => {
  const sampleRss = `<?xml version="1.0" encoding="UTF-8" ?>
    <rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
      <channel>
        <item>
          <title><![CDATA[Open-Weight AI Reasoning Models Cut Inference Power by 40%]]></title>
          <link>https://example.com/ai-inference</link>
          <description><![CDATA[<p>New neural quantization chips reduce server power &amp; heat across clusters.</p>]]></description>
          <pubDate>Sun, 06 Dec 2026 09:00:00 GMT</pubDate>
          <media:thumbnail url="https://cdn.example.com/ai-rack.jpg" />
        </item>
      </channel>
    </rss>`;

  const items = parseRssOrAtomXml(sampleRss, {
    source: 'BBC Tech',
    defaultCategory: 'Tech & Chips',
  });

  assert.equal(items.length, 1);
  assert.equal(items[0].title, 'Open-Weight AI Reasoning Models Cut Inference Power by 40%');
  assert.equal(items[0].category, 'AI & Models');
  assert.equal(items[0].topicKey, 'ai');
  assert.equal(items[0].imageUrl, 'https://cdn.example.com/ai-rack.jpg');
  assert.match(items[0].summary, /New neural quantization chips/);
  assert.equal(items[0].isLiveFeed, true);
});

test('parseRssOrAtomXml extracts YouTube Atom entries as playable video items', () => {
  const sampleAtom = `<?xml version="1.0" encoding="UTF-8"?>
    <feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/" xmlns="http://www.w3.org/2005/Atom">
      <entry>
        <yt:videoId>dQw4w9WgXcQ</yt:videoId>
        <title>Inside NASA Next-Generation Lunar Orbital Relay</title>
        <link rel="alternate" href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" />
        <published>2026-12-06T08:30:00+00:00</published>
        <media:group>
          <media:content url="https://www.youtube.com/v/dQw4w9WgXcQ?version=3" type="application/x-shockwave-flash" width="640" height="390" />
          <media:thumbnail url="https://i1.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg" />
          <media:description>Engineering walkthrough of solar thermal orbital relays.</media:description>
        </media:group>
      </entry>
    </feed>`;

  const items = parseRssOrAtomXml(sampleAtom, {
    source: 'NASA Video',
    defaultCategory: 'Science & Space',
    defaultMediaType: 'video',
  });

  assert.equal(items.length, 1);
  assert.equal(items[0].mediaType, 'video');
  assert.equal(items[0].youtubeEmbedId, 'dQw4w9WgXcQ');
  assert.equal(items[0].category, 'Science & Space');
  assert.equal(items[0].imageUrl, 'https://i1.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
});

test('classifyTopicAndCategory uses word boundaries so "said" or "California" do not match AI', () => {
  const worldResult = classifyTopicAndCategory(
    'Authorities said coastal landmarks in California remain open after summit',
    'Local officials explained the regional infrastructure agreement.',
    'World Affairs',
  );
  assert.equal(worldResult.category, 'World Affairs');
  assert.equal(worldResult.topicKey, 'world');

  const nasaResult = classifyTopicAndCategory(
    'APOD: Parker Solar Probe Captures Sounds of the Solar Wind',
    'NASA spacecraft orbits closer to the Sun.',
    'Science & Space',
  );
  assert.equal(nasaResult.category, 'Science & Space');
  assert.equal(nasaResult.topicKey, 'science');
});

test('classifyTopicAndCategory prioritizes matching domain keywords over default category', () => {
  const result = classifyTopicAndCategory(
    'Tokamak Fusion Reactor Breaks Confinement Record for Clean Grid Energy',
    'Superconducting coils stabilize zero-carbon plasma.',
    'World Affairs',
  );
  assert.equal(result.category, 'Climate & Energy');
  assert.equal(result.topicKey, 'climate');
});

test('extractImageUrlFromXmlBlock upgrades BBC 240px thumbnails to high-res 976px', () => {
  const xml = `<item><media:thumbnail url="https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/abc.jpg" /></item>`;
  assert.equal(
    extractImageUrlFromXmlBlock(xml),
    'https://ichef.bbci.co.uk/ace/standard/976/cpsprodpb/abc.jpg',
  );
  assert.equal(
    upgradeImageResolution('https://ichef.bbci.co.uk/news/240/cpsprodpb/xyz.jpg'),
    'https://ichef.bbci.co.uk/news/976/cpsprodpb/xyz.jpg',
  );
});

test('deduplicateAndSortNews removes duplicate headlines and orders newest first', () => {
  const base = parseRssOrAtomXml(
    `<rss><channel>
      <item><title>Global Summit Reaches Accord</title><link>https://a.com/1</link><pubDate>Sun, 06 Dec 2026 07:00:00 GMT</pubDate></item>
      <item><title>Global Summit Reaches Accord!</title><link>https://b.com/1</link><pubDate>Sun, 06 Dec 2026 08:00:00 GMT</pubDate></item>
      <item><title>Silicon Wafer Lithography Milestone</title><link>https://a.com/2</link><pubDate>Sun, 06 Dec 2026 10:00:00 GMT</pubDate></item>
    </channel></rss>`,
    { source: 'Wire', defaultCategory: 'World Affairs' },
  );

  const sorted = deduplicateAndSortNews(base);
  assert.equal(sorted.length, 2);
  assert.equal(sorted[0].title, 'Silicon Wafer Lithography Milestone');
});

test('extractOgImageFromHtml extracts article hero image and upgrades Guardian/NASA URLs', () => {
  const html = `
    <html><head>
      <meta property="og:image" content="https://techcrunch.com/wp-content/uploads/2026/12/ai-chip.jpg?resize=1200,686" />
    </head></html>
  `;
  assert.equal(
    extractOgImageFromHtml(html),
    'https://techcrunch.com/wp-content/uploads/2026/12/ai-chip.jpg?resize=1200,686',
  );
  assert.equal(
    extractOgImageFromHtml('<meta property="og:image" content="https://techcrunch.com/tc-logo-2018.png" />'),
    null,
  );
  assert.equal(
    upgradeImageResolution('https://i.guim.co.uk/img/media/abc/4492.jpg?width=140&quality=85'),
    'https://i.guim.co.uk/img/media/abc/4492.jpg?width=960&quality=85',
  );
  assert.equal(
    upgradeImageResolution('https://assets.science.nasa.gov/dynamicimage/assets/solar.jpg?w=360&h=384&fit=clip'),
    'https://assets.science.nasa.gov/dynamicimage/assets/solar.jpg?w=1200&fit=clip',
  );
});

test('diversifyFeedImages ensures items in the same category do not share duplicate images', () => {
  const sameCategoryRss = parseRssOrAtomXml(
    `<rss><channel>
      <item><title>AI Safety Benchmark Published Today</title><link>https://a.com/1</link><pubDate>Sun, 06 Dec 2026 10:00:00 GMT</pubDate></item>
      <item><title>AI Reasoning Model Cuts Latency</title><link>https://a.com/2</link><pubDate>Sun, 06 Dec 2026 09:00:00 GMT</pubDate></item>
      <item><title>AI Multimodal Triage Scales Globally</title><link>https://a.com/3</link><pubDate>Sun, 06 Dec 2026 08:00:00 GMT</pubDate></item>
    </channel></rss>`,
    { source: 'TechCrunch AI', defaultCategory: 'AI & Models' },
  );

  const diversified = diversifyFeedImages(sameCategoryRss);
  const uniqueUrls = new Set(diversified.map((item) => item.imageUrl));
  assert.equal(uniqueUrls.size, 3);
});

test('deduplicateAndSortNews collapses same-source near-duplicate headlines while keeping distinct stories', () => {
  const feed = parseRssOrAtomXml(
    `<rss><channel>
      <item>
        <title>Keep AI under human control or risk extinction, Anthropic investor warns</title>
        <link>https://bbc.com/news/1</link>
        <pubDate>Sun, 06 Dec 2026 09:00:00 GMT</pubDate>
      </item>
      <item>
        <title>Anthropic investor warns of 'human extinction' threat from AI</title>
        <link>https://bbc.com/news/videos/1</link>
        <pubDate>Sun, 06 Dec 2026 08:30:00 GMT</pubDate>
      </item>
      <item>
        <title>Meet the face behind a viral AI chatbot</title>
        <link>https://bbc.com/news/2</link>
        <pubDate>Sun, 06 Dec 2026 08:00:00 GMT</pubDate>
      </item>
    </channel></rss>`,
    { source: 'BBC Technology', defaultCategory: 'AI & Models' },
  );

  const deduped = deduplicateAndSortNews(feed);
  assert.equal(deduped.length, 2);
  assert.match(deduped[0].title, /Keep AI under human control/);
  assert.match(deduped[1].title, /viral AI chatbot/);
});

test('extractImageUrlFromXmlBlock picks widest Guardian media:content and preserves signed signature', () => {
  const xml = `
    <item>
      <media:content width="140" url="https://i.guim.co.uk/img/media/abc/1200.jpg?width=140&amp;s=smallsig" />
      <media:content width="700" url="https://i.guim.co.uk/img/media/abc/1200.jpg?width=700&amp;s=largesig" />
    </item>
  `;
  assert.equal(
    extractImageUrlFromXmlBlock(xml),
    'https://i.guim.co.uk/img/media/abc/1200.jpg?width=700&s=largesig',
  );
});

