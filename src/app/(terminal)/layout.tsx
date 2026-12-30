// Root layout of the (terminal) route group. Its own <html> root keeps the terminal's styles and theme
// out of the (site) group. The metadata is here because src/terminal never reads src/content (PLAT-AC-09).
import type { Metadata, Viewport } from 'next';

import { profile } from '@/content/profile';
import { siteUrl } from '@/lib/site';
import TerminalRootLayout from '@/terminal/layout';

const title = `${profile.labels.terminalMode} · ${profile.name}`;
const { description } = profile.seo;

// The page metadata adds `robots` and the canonical address (TERM-AC-03).
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  icons: { icon: '/favicon.svg' },
  openGraph: { type: 'website', url: `${siteUrl}/terminal`, siteName: profile.name, title, description },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default TerminalRootLayout;
