import type { ReactNode } from 'react';

import type { Profile } from '@/content/types';

import { StatusBadge } from './StatusBadge';
import { SubPage } from './SubPage';

type Props = {
  title: string;
  subtitle: string;
  badge?: { text: string; tone: string };
  profile: Pick<Profile, 'name' | 'nav' | 'labels'>;
  children?: ReactNode;
};

// SEO-AC-07: the noindex page behind /writing/[slug] until real content exists, and
// /play/[slug] while a demo is not deployed (PROJ-AC-05). Every string comes from src/content.
export function Placeholder({ title, subtitle, badge, profile, children }: Props) {
  return (
    <SubPage profile={profile}>
      <article className="stack-sm">
        <h1 className="page-title">{title}</h1>
        <p className="section-intro">{subtitle}</p>
        {badge ? <StatusBadge text={badge.text} tone={badge.tone} /> : null}
        {children}
      </article>
    </SubPage>
  );
}
