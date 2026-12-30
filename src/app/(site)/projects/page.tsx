import { SubPage } from '@/components/SubPage';
import { WorkCard } from '@/components/WorkCard';
import { profile } from '@/content/profile';
import { work } from '@/content/work';
import { isShowPlanned } from '@/lib/flags';
import { playLinks } from '@/lib/projects';
import { siteUrl } from '@/lib/site';
import { visible } from '@/lib/visible';

import type { Metadata } from 'next';

// PROJ-AC-16: indexable, with its own title, description and canonical. No `openGraph` object here: it
// would replace the inherited one and drop the og:image of opengraph-image.tsx (U-15 review #1).
export const metadata: Metadata = {
  title: profile.labels.projects,
  description: profile.sections.work.intro,
  alternates: { canonical: `${siteUrl}/projects` },
};

// PROJ-AC-07: /projects, one card per visible registry item. A static server page; SHOW_PLANNED and
// the demo origins are read at build time.
export default function ProjectsPage() {
  const { labels } = profile;
  const items = visible(work, isShowPlanned(process.env.SHOW_PLANNED));
  const play = playLinks(work, process.env);
  return (
    <SubPage profile={profile}>
      <div className="stack-lg">
        <header className="stack-sm">
          <h1 className="page-title">{labels.projects}</h1>
          <p className="section-intro">{profile.sections.work.intro}</p>
        </header>
        {items.length > 0 ? (
          <div className="card-list">
            {items.map((item) => (
              <WorkCard key={item.slug} item={item} labels={labels} playHref={play[item.slug]} headingLevel={2} />
            ))}
          </div>
        ) : (
          <p>{profile.sections.work.empty}</p>
        )}
      </div>
    </SubPage>
  );
}
