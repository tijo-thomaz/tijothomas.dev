import type { Profile } from '@/content/types';

type HeroProfile = Pick<Profile, 'location' | 'relocation' | 'headline' | 'hero'>;

// HOME-AC-01: the page's only h1. HOME-AC-07: the location line, intro and "View work" are on the first screen.
export function Hero({ profile }: { profile: HeroProfile }) {
  const { location, relocation, headline, hero } = profile;
  const facts = [location, relocation.summary, relocation.visaSponsorshipRequired ? relocation.visaLabel : null];

  return (
    <section id="top" className="hero wrap">
      <h1 className="hero-title">{headline}</h1>
      <div className="hero-copy">
        <p className="hero-intro">{hero.intro}</p>
        <p className="hero-line">{`${facts.filter(Boolean).join('. ')}.`}</p>
      </div>
      <div className="cta-row">
        <a href={hero.primaryCta.href} className="btn">
          {hero.primaryCta.label}
        </a>
        <a href={hero.secondaryCta.href} className="cta-link">
          {hero.secondaryCta.label}
        </a>
      </div>
    </section>
  );
}
