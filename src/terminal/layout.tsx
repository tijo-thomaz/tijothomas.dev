import './globals.css';

import { Analytics } from '@vercel/analytics/react';
import { JetBrains_Mono } from 'next/font/google';

import { DEFAULT_THEME } from './themes';

const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

// suppressHydrationWarning: ThemePicker changes the class of <html>, and browser extensions add
// attributes to <body>. It covers the attributes of these two elements only.
export default function TerminalLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mono.variable} theme-${DEFAULT_THEME}`} suppressHydrationWarning>
      <body className="font-mono" suppressHydrationWarning>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
