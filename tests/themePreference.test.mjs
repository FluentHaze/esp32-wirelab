import assert from 'node:assert/strict';
import test from 'node:test';
import { readThemePreference, saveThemePreference } from '../src/themePreference.ts';

function browser({ saved = null, dark = false, denyRead = false, denyWrite = false } = {}) {
  let value = saved;
  return {
    matchMedia: (query) => {
      assert.equal(query, '(prefers-color-scheme: dark)');
      return { matches: dark };
    },
    localStorage: {
      getItem(key) {
        assert.equal(key, 'esp32-theme');
        if (denyRead) throw new DOMException('denied', 'SecurityError');
        return value;
      },
      setItem(key, next) {
        assert.equal(key, 'esp32-theme');
        if (denyWrite) throw new DOMException('denied', 'QuotaExceededError');
        value = next;
      },
    },
  };
}

test('saved theme overrides the system preference', () => {
  assert.equal(readThemePreference(browser({ saved: 'light', dark: true })), 'light');
  assert.equal(readThemePreference(browser({ saved: 'dark' })), 'dark');
});

test('missing or invalid value uses system theme', () => {
  assert.equal(readThemePreference(browser({ dark: true })), 'dark');
  assert.equal(readThemePreference(browser({ saved: 'invalid' })), 'light');
});

test('storage reads can fail independently of writes', () => {
  const env = browser({ dark: true, denyRead: true });
  assert.equal(readThemePreference(env), 'dark');
  assert.doesNotThrow(() => saveThemePreference('light', env));
});

test('storage getter itself can throw before accessing methods', () => {
  const env = {
    matchMedia: () => ({ matches: false }),
    get localStorage() {
      throw new DOMException('denied', 'SecurityError');
    },
  };
  assert.equal(readThemePreference(env), 'light');
  assert.doesNotThrow(() => saveThemePreference('dark', env));
});

test('denied writes preserve existing stored preferences without throwing', () => {
  const env = browser({ saved: 'light', denyWrite: true });
  assert.doesNotThrow(() => saveThemePreference('dark', env));
  assert.equal(readThemePreference(env), 'light');
});

test('normal storage persists the chosen theme', () => {
  const env = browser({ dark: true });
  saveThemePreference('light', env);
  assert.equal(readThemePreference(env), 'light');
});
