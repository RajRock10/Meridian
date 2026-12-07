import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getFooterTransition,
  getPostMarqueeTransition,
  getPostVideoTransition,
  getPreVideoTransition,
} from './sectionTransitions';

test('getPostMarqueeTransition targets On Your Radar on default All feed', () => {
  const res = getPostMarqueeTransition(false);
  assert.equal(res.targetId, 'for-you');
  assert.equal(res.actionLabel, 'On Your Radar');
  assert.equal(res.variant, 'editorial');
});

test('getPostMarqueeTransition targets Lens Reports when focused tab is active', () => {
  const res = getPostMarqueeTransition(true);
  assert.equal(res.targetId, 'visual-feed');
  assert.equal(res.actionLabel, 'Lens Reports');
  assert.equal(res.variant, 'editorial');
});

test('getPreVideoTransition uses stage-enter variant into video-reels', () => {
  const res = getPreVideoTransition();
  assert.equal(res.targetId, 'video-reels');
  assert.equal(res.actionLabel, 'Motion Briefs');
  assert.equal(res.variant, 'stage-enter');
});

test('getPostVideoTransition uses stage-exit when VideoReelsSection is visible', () => {
  const defaultExit = getPostVideoTransition(false, true);
  assert.equal(defaultExit.targetId, 'visual-feed');
  assert.equal(defaultExit.actionLabel, 'Lens Reports');
  assert.equal(defaultExit.variant, 'stage-exit');

  const focusedExit = getPostVideoTransition(true, true);
  assert.equal(focusedExit.targetId, 'for-you');
  assert.equal(focusedExit.actionLabel, 'On Your Radar');
  assert.equal(focusedExit.variant, 'stage-exit');
});

test('getPostVideoTransition falls back to editorial seam when no video clips exist', () => {
  const res = getPostVideoTransition(true, false);
  assert.equal(res.targetId, 'for-you');
  assert.equal(res.actionLabel, 'On Your Radar');
  assert.equal(res.variant, 'editorial');
});

test('getFooterTransition configures footer-horizon bridge back to top', () => {
  const res = getFooterTransition();
  assert.equal(res.targetId, 'top');
  assert.equal(res.variant, 'footer-horizon');
});
