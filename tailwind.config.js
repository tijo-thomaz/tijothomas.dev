/**
 * Tailwind config for the terminal only (`src/terminal/globals.css` points here via @config).
 * The terminal is styled with plain CSS; Tailwind provides the preflight reset, `sr-only` and the font.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  // PLAT-AC-06: every folder that may hold markup.
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/terminal/**/*.{ts,tsx}',
    './src/content/**/*.{ts,tsx}',
  ],
  theme: {
    extend: { fontFamily: { mono: ['var(--font-mono)', 'JetBrains Mono', 'Consolas', 'monospace'] } },
  },
  plugins: [],
};
