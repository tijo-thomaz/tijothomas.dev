import './globals.css';

import { Analytics } from '@vercel/analytics/react';
import type { Metadata, Viewport } from 'next';

import { profile } from '@/content/profile';
import { siteFont } from '@/lib/fonts';
import { siteUrl } from '@/lib/site';

// Root layout of the (site) route group. Its own <html> root: no terminal CSS and no hidden SEO block,
// so nothing from /terminal leaks into the public pages (HOME-AC-05).
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Pages set their own title; sub-pages (e.g. /work/sluice) get the name suffix.
  title: { default: profile.name, template: `%s · ${profile.name}` },
  icons: { icon: '/favicon.svg' }, // U-03 review finding, carried to U-09
};

// SEO-AC-03: zoom stays enabled (no maximumScale, no userScalable: false).
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f1b2d',
};

export default function SiteRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={siteFont.variable}>
      {/* Browser extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to <body> before
          React hydrates. suppressHydrationWarning ignores attribute differences on this element only;
          mismatches in its children are still reported. */}
      <body className="antialiased" suppressHydrationWarning>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
