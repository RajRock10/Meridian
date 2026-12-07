import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyThemeToDocument,
  getNextThemeMode,
  parseStoredTheme,
  THEME_MODES,
  THEME_MODE_ORDER,
} from './themeModes';

test('THEME_MODE_ORDER exposes three distinct color modes', () => {
  assert.deepEqual(THEME_MODE_ORDER, ['daylight', 'midnight', 'aurora']);
  assert.equal(THEME_MODES.daylight.isDark, false);
  assert.equal(THEME_MODES.midnight.isDark, true);
  assert.equal(THEME_MODES.aurora.isDark, true);
});

test('parseStoredTheme supports legacy light/dark and all three modes cleanly', () => {
  assert.equal(parseStoredTheme('light'), 'daylight');
  assert.equal(parseStoredTheme('daylight'), 'daylight');
  assert.equal(parseStoredTheme('dark'), 'midnight');
  assert.equal(parseStoredTheme('midnight'), 'midnight');
  assert.equal(parseStoredTheme('aurora'), 'aurora');
  assert.equal(parseStoredTheme(null, true), 'midnight');
  assert.equal(parseStoredTheme(null, false), 'daylight');
});

test('getNextThemeMode cycles cleanly through Daylight -> Midnight -> Aurora -> Daylight', () => {
  assert.equal(getNextThemeMode('daylight'), 'midnight');
  assert.equal(getNextThemeMode('midnight'), 'aurora');
  assert.equal(getNextThemeMode('aurora'), 'daylight');
});

test('applyThemeToDocument sets dark class and data-theme attribute accurately', () => {
  const classes = new Set<string>();
  const attrs = new Map<string, string>();
  const fakeRoot = {
    classList: {
      add: (name: string) => classes.add(name),
      remove: (name: string) => classes.delete(name),
    },
    setAttribute: (k: string, v: string) => attrs.set(k, v),
  } as unknown as HTMLElement;

  applyThemeToDocument('aurora', fakeRoot);
  assert.equal(classes.has('dark'), true);
  assert.equal(attrs.get('data-theme'), 'aurora');

  applyThemeToDocument('daylight', fakeRoot);
  assert.equal(classes.has('dark'), false);
  assert.equal(attrs.get('data-theme'), 'daylight');

  applyThemeToDocument('midnight', fakeRoot);
  assert.equal(classes.has('dark'), true);
  assert.equal(attrs.get('data-theme'), 'midnight');
});
