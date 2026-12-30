import type { Profile } from '@/content/types';

type ContactProfile = Pick<Profile, 'sections' | 'availability' | 'links' | 'labels'>;

// HOME-AC-17: LinkedIn and GitHub only (ADR-P5: no email). Availability is omitted while null.
export function Contact({ profile }: { profile: ContactProfile }) {
  const { sections, availability, links, labels } = profile;
  const contactLinks = [
    { href: links.linkedin, label: labels.linkedin },
    { href: links.github, label: labels.github },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title">
      <div className="contact wrap">
        <div className="contact-copy">
          <h2 id="contact-title" className="contact-title">
            {sections.contact.title}
          </h2>
          <p className="contact-intro">{sections.contact.intro}</p>
          {availability ? (
            <p>
              <strong>{labels.availability}:</strong> {availability}
            </p>
          ) : null}
        </div>
        <ul className="contact-links">
          {contactLinks.map((l) => (
            <li key={l.href}>
              <a href={l.href} rel="me noopener noreferrer" className="contact-link">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
