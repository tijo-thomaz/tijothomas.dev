'use client';

import { type ReactNode, useRef } from 'react';

import type { Showcase } from '@/content/types';
import { fill } from '@/lib/fill';
import { useCarousel } from '@/lib/use-carousel';

type Props = {
  /** Short names for the buttons and full names for the announcement, in slide order. */
  slides: readonly { name: string; shortName: string }[];
  labels: Showcase['labels'];
  children: ReactNode;
};

// RED-AC-06 to RED-AC-11: a native scroller with scroll snapping. Swiping, scrolling and tabbing work
// without this script; it adds the buttons and the arrow keys, and pauses a video when its slide leaves.
// Nothing moves by itself. The <noscript> rule hides the controls when there is no script.
export function Carousel({ slides, labels, children }: Props) {
  const track = useRef<HTMLElement>(null);
  const { current, settled, go } = useCarousel(track, slides.length);
  const last = slides.length - 1;
  const steps = [
    { label: labels.previous, to: -1, disabled: current === 0 },
    { label: labels.next, to: 1, disabled: current === last },
  ];

  return (
    <div className="carousel wrap">
      <noscript>
        <style>{'.needs-script{display:none!important}'}</style>
      </noscript>
      <div className="carousel-controls needs-script">
        <fieldset className="carousel-names">
          <legend className="sr-only">{labels.choose}</legend>
          {slides.map((slide, i) => (
            <button key={slide.name} type="button" className="tab" aria-current={i === current} onClick={() => go(() => i)}>
              {slide.shortName}
            </button>
          ))}
        </fieldset>
        <div className="carousel-steps">
          {steps.map((step) => (
            <button
              key={step.label}
              type="button"
              className="btn-outline"
              aria-disabled={step.disabled}
              onClick={() => go((from) => from + step.to)}
            >
              {step.label}
            </button>
          ))}
        </div>
      </div>
      <section ref={track} className="track" aria-label={labels.projects}>
        {children}
      </section>
      <output className="sr-only">
        {settled === null ? '' : fill(labels.position, { name: slides[settled].name, n: settled + 1, total: slides.length })}
      </output>
    </div>
  );
}
