type Theme = 'light' | 'dark';
type ThemeEnvironment = Pick<Window, 'localStorage' | 'matchMedia'>;
const key = 'esp32-theme';

export function readThemePreference(browser: ThemeEnvironment = window): Theme {
  try {
    const saved = browser.localStorage.getItem(key);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Storage may be blocked by browser privacy settings.
  }
  return browser.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveThemePreference(theme: Theme, browser: ThemeEnvironment = window): void {
  try {
    browser.localStorage.setItem(key, theme);
  } catch {
    // The selected theme remains usable in memory even if it cannot be saved.
  }
}
