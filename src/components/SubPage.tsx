import type { ReactNode } from 'react';

import type { Profile } from '@/content/types';

import { Footer } from './Footer';
import { Nav } from './Nav';
import { SkipLink } from './SkipLink';

type Props = { profile: Pick<Profile, 'name' | 'nav' | 'labels'>; children: ReactNode };

// UI-AC-10, UI-AC-11, RED-AC-04: the frame of every page except `/`: skip link, the same header with
// links back to the home sections, main, footer.
export function SubPage({ profile, children }: Props) {
  return (
    <>
      <SkipLink label={profile.labels.skipLink} />
      <Nav nav={profile.nav} base="/" />
      <main id="main" tabIndex={-1} className="sub-page wrap">
        {children}
      </main>
      <Footer profile={profile} />
    </>
  );
}
