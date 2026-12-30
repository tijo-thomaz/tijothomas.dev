import './(site)/globals.css';

import type { Metadata } from 'next';

import { NotFound } from '@/components/NotFound';
import { profile } from '@/content/profile';
import { siteFont } from '@/lib/fonts';

// RED-AC-04: the 404 of an address that matches no route. The app has two root layouts, so Next cannot
// pick one and this file renders its own <html> (experimental.globalNotFound in next.config.js).
export const metadata: Metadata = {
  title: `${profile.labels.notFoundTitle} · ${profile.name}`,
  robots: { index: false },
  icons: { icon: '/favicon.svg' },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={siteFont.variable}>
      <body className="antialiased">
        <NotFound profile={profile} />
      </body>
    </html>
  );
}
