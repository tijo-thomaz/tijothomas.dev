import type { Profile } from '@/content/types';

type Props = {
  nav: Profile['nav'];
  /** `/` on every page except the home page, so the links lead back to its sections (UI-AC-10). */
  base?: '' | '/';
};

// HOME-AC-11: brand -> #top, then the section anchors in content order. No CV button (Q8b).
export function Nav({ nav, base = '' }: Props) {
  return (
    <header className="site-header wrap">
      <nav aria-label="Main" className="nav">
        <a href={base || '#top'} className="nav-brand">
          {nav.brand}
        </a>
        <ul className="nav-list">
          {nav.items.map((item) => (
            <li key={item.href}>
              <a href={`${base}${item.href}`} className="nav-link">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
