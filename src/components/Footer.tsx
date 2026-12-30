import type { Profile } from '@/content/types';

type Props = { profile: Pick<Profile, 'name' | 'labels'> };

// HOME-AC-18: "© <build year> <name>" and the way back to the terminal. HOME-AC-27: the privacy notice.
export function Footer({ profile }: Props) {
  const { labels, name } = profile;
  const links = [
    { href: '/projects', label: labels.projects },
    { href: '/privacy', label: labels.privacy },
    { href: '/terminal', label: labels.terminalMode },
  ];
  return (
    <footer className="site-footer">
      <div className="footer-inner wrap">
        <span>
          © {new Date().getFullYear()} {name}
        </span>
        <span className="footer-links">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="footer-link">
              {link.label}
            </a>
          ))}
        </span>
      </div>
    </footer>
  );
}
