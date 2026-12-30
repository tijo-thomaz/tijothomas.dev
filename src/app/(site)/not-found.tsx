import { NotFound } from '@/components/NotFound';
import { profile } from '@/content/profile';

// UI-AC-18: the 404 of the site routes, for example an unknown /work/<slug>. The layout comes from (site).
export default function SiteNotFound() {
  return <NotFound profile={profile} />;
}
