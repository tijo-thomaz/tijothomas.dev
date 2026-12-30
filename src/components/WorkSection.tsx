import type { ReactNode } from 'react';

import type { Profile, Showcase, WorkItem } from '@/content/types';
import { fill } from '@/lib/fill';

import { Carousel } from './Carousel';
import { CardSlide, EddSlide, Slide, SluiceSlide, ZeroSlide } from './slides';

type Props = {
  items: readonly WorkItem[];
  section: Profile['sections']['work'];
  labels: Profile['labels'];
  showcase: Showcase;
  specStatus: { total: number; linked: number };
  /** slug -> /play/<slug>, only for demos whose origin is set (PROJ-AC-10). */
  playLinks?: Readonly<Record<string, string>>;
};

type SlideData = { name: string; shortName: string; tone: string; body: ReactNode };

function slidesOf({ items, labels, showcase, specStatus, playLinks = {} }: Props): SlideData[] {
  const { sluice, zero, edd } = showcase;
  const demo = items.filter((item) => item.name === sluice.shortName);
  const others = items.filter((item) => !demo.includes(item));
  return [
    ...demo.map((item) => ({
      name: item.name,
      shortName: sluice.shortName,
      tone: 'white',
      body: <SluiceSlide item={item} copy={sluice} labels={labels} playHref={playLinks[item.slug]} />,
    })),
    { name: zero.name, shortName: zero.shortName, tone: 'orange', body: <ZeroSlide copy={zero} /> },
    { name: edd.name, shortName: edd.shortName, tone: 'pale', body: <EddSlide copy={edd} status={specStatus} /> },
    ...others.map((item) => ({
      name: item.name,
      shortName: item.name,
      tone: 'white',
      body: <CardSlide item={item} labels={labels} playHref={playLinks[item.slug]} />,
    })),
  ];
}

// RED-AC-06, UI-AC-28: the projects as a carousel; the empty line replaces it when no item is visible.
// The section keeps its id and h2 (CONT-AC-06).
export function WorkSection(props: Props) {
  const { items, section, showcase } = props;
  const slides = slidesOf(props);
  const isEmpty = items.length === 0;
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      aria-roledescription={isEmpty ? undefined : 'carousel'}
      className="section work-section"
    >
      <header className="wrap stack-sm">
        <h2 id="work-title" className="section-title">
          {section.title}
        </h2>
        <p className="section-intro">{section.intro}</p>
        {isEmpty ? <p>{section.empty}</p> : null}
      </header>
      {isEmpty ? null : (
        <Carousel slides={slides.map(({ name, shortName }) => ({ name, shortName }))} labels={showcase.labels}>
          {slides.map((slide, i) => (
            <Slide
              key={slide.name}
              tone={slide.tone}
              label={fill(showcase.labels.position, { name: slide.name, n: i + 1, total: slides.length })}
            >
              {slide.body}
            </Slide>
          ))}
        </Carousel>
      )}
    </section>
  );
}
