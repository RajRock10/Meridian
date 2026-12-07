import assert from 'node:assert/strict';
import test from 'node:test';
import { getEditorialEdition } from '../data/editorialEdition';
import { resolveChapterCompletion } from './storyPlayback';

test('resolveChapterCompletion loops back to scene 0 inside the same card when single card is opened', () => {
  const videos = getEditorialEdition().filter((item) => item.mediaType === 'video');
  assert.ok(videos.length >= 2);

  const result = resolveChapterCompletion({
    story: videos[0],
    chapterIndex: 2,
    chapterCount: 3,
    autoPlaylistMode: false,
    videoPlaylist: videos,
  });

  assert.equal(result.action, 'loop-same-card');
  assert.equal(result.nextChapterIndex, 0);
  assert.equal(result.nextStory, undefined);
});

test('resolveChapterCompletion advances chapter index mid-story without changing card', () => {
  const videos = getEditorialEdition().filter((item) => item.mediaType === 'video');

  const result = resolveChapterCompletion({
    story: videos[0],
    chapterIndex: 0,
    chapterCount: 3,
    autoPlaylistMode: false,
    videoPlaylist: videos,
  });

  assert.equal(result.action, 'loop-same-card');
  assert.equal(result.nextChapterIndex, 1);
  assert.equal(result.nextStory, undefined);
});

test('resolveChapterCompletion advances playlist only when autoPlaylistMode is explicitly enabled', () => {
  const videos = getEditorialEdition().filter((item) => item.mediaType === 'video');
  assert.ok(videos.length >= 2);

  const result = resolveChapterCompletion({
    story: videos[0],
    chapterIndex: 2,
    chapterCount: 3,
    autoPlaylistMode: true,
    videoPlaylist: videos,
  });

  assert.equal(result.action, 'advance-playlist');
  assert.equal(result.nextChapterIndex, 0);
  assert.equal(result.nextStory?.id, videos[1].id);
});
