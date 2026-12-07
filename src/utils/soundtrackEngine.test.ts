import assert from 'node:assert/strict';
import test from 'node:test';
import type { TopicKey } from '../types/news';
import { clampVolume, getSoundtrackProfile } from './soundtrackEngine';

test('getSoundtrackProfile returns distinct, full-arrangement profiles for every topic theme', () => {
  const topics: TopicKey[] = ['ai', 'tech', 'world', 'science', 'climate'];
  const names = new Set<string>();

  for (const topic of topics) {
    const profile = getSoundtrackProfile(topic);
    assert.equal(profile.topicKey, topic);
    assert.ok(profile.trackName.length > 0);
    assert.ok(profile.arpFreqs.length >= 4);
    assert.ok(profile.padFreqs.length >= 3);
    assert.equal(profile.chordProgression.length, 4);
    assert.equal(profile.bassProgression.length, 4);
    assert.equal(profile.melodyPattern.length, 16);
    assert.ok(profile.tempoMs >= 180 && profile.tempoMs <= 300);
    assert.ok(profile.filterCutoffHz >= 2800, 'Filter cutoff must keep score bright and prominent');
    names.add(profile.trackName);
  }

  assert.equal(names.size, topics.length);
});

test('clampVolume clamps values safely within 0..1 with 0.85 fallback for non-finite inputs', () => {
  assert.equal(clampVolume(0.9), 0.9);
  assert.equal(clampVolume(-0.4), 0);
  assert.equal(clampVolume(1.5), 1);
  assert.equal(clampVolume(Number.NaN), 0.85);
});
