import type { Metadata } from 'next';

import { experience } from '@/content/experience';
import { posts } from '@/content/posts';
import { profile } from '@/content/profile';
import { showcase } from '@/content/showcase';
import { work } from '@/content/work';
import { isShowPlanned } from '@/lib/flags';
import { siteUrl } from '@/lib/site';
import { terminalContent, terminalWelcome } from '@/lib/terminal-content';
import { visible } from '@/lib/visible';
import { Terminal } from '@/terminal/Terminal';

// TERM-AC-03: /terminal repeats the home page, so it stays out of the index but its links are followed.
// Page metadata replaces the layout's `robots` (Next merges metadata shallowly, page wins).
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  robots: { index: false, follow: true },
  alternates: { canonical: '/terminal' },
};

export default function TerminalPage() {
  const sluice = work.find((item) => item.slug === 'sluice');
  if (!sluice) throw new Error('src/content/work.ts has no item with the slug "sluice"');
  const shownPosts = visible(posts, isShowPlanned(process.env.SHOW_PLANNED));
  const content = terminalContent({ profile, experience, posts: shownPosts, sluice, showcase });
  return (
    <Terminal
      content={content}
      help={showcase.terminalHelp}
      welcome={terminalWelcome(profile, showcase.terminalWelcome)}
    />
  );
}
