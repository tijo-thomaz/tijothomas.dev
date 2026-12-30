// RED-AC-27: the 4 original themes. Their colours are in globals.css as `.theme-<name>`.
export const THEMES = [
  { name: 'terminal', label: 'Terminal' },
  { name: 'light', label: 'Light' },
  { name: 'dark', label: 'Dark' },
  { name: 'cyber', label: 'Cyber' },
] as const;

export type ThemeName = (typeof THEMES)[number]['name'];

export const DEFAULT_THEME: ThemeName = 'dark';

/** The one thing the terminal stores on the visitor's device (see src/content/privacy.ts). */
export const THEME_KEY = 'tijothomas-theme';

export const themeOf = (value: string | null): ThemeName =>
  THEMES.find((theme) => theme.name === value)?.name ?? DEFAULT_THEME;
