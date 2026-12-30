import { PrivacyNotice } from '@/components/PrivacyNotice';
import { SubPage } from '@/components/SubPage';
import { privacy } from '@/content/privacy';
import { profile } from '@/content/profile';
import { siteUrl } from '@/lib/site';

import type { Metadata } from 'next';

// HOME-AC-28: a static, indexable privacy notice; text from src/content/privacy.ts (ADR-P3).
export const metadata: Metadata = {
  title: privacy.title,
  description: privacy.description,
  alternates: { canonical: `${siteUrl}/privacy` },
};

export default function PrivacyPage() {
  return (
    <SubPage profile={profile}>
      <PrivacyNotice notice={privacy} />
    </SubPage>
  );
}
