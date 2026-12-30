import { useEffect, useState } from 'react';

import { DEFAULT_THEME, THEME_KEY, type ThemeName, themeOf, THEMES } from './themes';

const apply = (theme: ThemeName) => {
  const { classList } = document.documentElement;
  classList.remove(...THEMES.map(({ name }) => `theme-${name}`));
  classList.add(`theme-${theme}`);
};

// Storage can be blocked by the browser settings; the terminal then starts with the default theme.
const stored = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
};

const store = (theme: ThemeName) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // The choice still applies until the page closes.
  }
};

// RED-AC-27: the 4 original themes. The choice is kept on this device.
export function ThemePicker() {
  const [theme, setTheme] = useState<ThemeName>(DEFAULT_THEME);

  useEffect(() => {
    const saved = themeOf(stored());
    apply(saved);
    setTheme(saved);
  }, []);

  const choose = (name: ThemeName) => {
    apply(name);
    store(name);
    setTheme(name);
  };

  return (
    <fieldset className="themes needs-script">
      <legend className="sr-only">Theme</legend>
      {THEMES.map(({ name, label }) => (
        <button key={name} type="button" className="theme" aria-pressed={theme === name} onClick={() => choose(name)}>
          {label}
        </button>
      ))}
    </fieldset>
  );
}
