import type { Profile } from '@/content/types';

import { SubPage } from './SubPage';

// UI-AC-18, RED-AC-04: the 404 page.
export function NotFound({ profile }: { profile: Pick<Profile, 'name' | 'nav' | 'labels'> }) {
  const { labels } = profile;
  return (
    <SubPage profile={profile}>
      <div className="stack-sm">
        <h1 className="page-title">{labels.notFoundTitle}</h1>
        <p className="section-intro">{labels.notFoundText}</p>
        <p className="link-row">
          <a href="/" className="work-link">
            {labels.home}
          </a>
          <a href="/projects" className="work-link">
            {labels.projects}
          </a>
        </p>
      </div>
    </SubPage>
  );
}
