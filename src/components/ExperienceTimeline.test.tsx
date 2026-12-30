// RED-AC-15 to RED-AC-18: the experience timeline as native accordions.
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { experience } from '@/content/experience';
import { profile } from '@/content/profile';
import type { ExperienceEntry } from '@/content/types';

import { ExperienceTimeline } from './ExperienceTimeline';

const { labels, sections } = profile;
const renderIt = (entries: readonly ExperienceEntry[]) =>
  render(<ExperienceTimeline entries={entries} section={sections.experience} labels={labels} />);

describe('ExperienceTimeline', () => {
  it('RED-AC-15 is section#experience with the h2 and intro', () => {
    const { container } = renderIt(experience);
    expect(container.querySelector('section#experience h2')?.textContent).toBe(sections.experience.title);
    expect(container.textContent).toContain(sections.experience.intro);
  });

  it('RED-AC-15 sorts entries by start date descending, whatever the input order', () => {
    const { container } = renderIt([...experience].reverse());
    const order = Array.from(container.querySelectorAll('[data-entry]')).map((e) => e.getAttribute('data-entry'));
    // Hard-coded expected order, so the test does not reuse the implementation's comparator.
    expect(order).toEqual(['opteamix', 'relocation', 'bet365', 'infosys', 'netobjex', 'qburst', 'speridian']);
  });

  it('RED-AC-15 only the entry without an end date shows "present" and the "Now" badge', () => {
    const { container } = renderIt(experience);
    const current = container.querySelector('[data-entry="opteamix"]');
    expect(current?.textContent).toContain('Apr 2026 to present');
    expect(current?.querySelector('.now')?.textContent).toBe(labels.now);
    const others = Array.from(container.querySelectorAll('[data-entry]')).filter((e) => e !== current);
    expect(others.filter((e) => e.textContent?.includes(labels.present) || e.querySelector('.now'))).toEqual([]);
  });

  it('RED-AC-16 every company, title, date, place, gap and bullet is in the HTML', () => {
    const { container } = renderIt(experience);
    const text = container.textContent ?? '';
    const facts = experience.flatMap((e) =>
      e.kind === 'gap' ? [e.label] : [e.company, e.title, e.location, e.workMode, ...e.bullets],
    );
    expect(facts.filter((fact) => fact && !text.includes(fact))).toEqual([]);
    expect(text).toContain('Feb 2023 to Nov 2025');
    expect(text).toContain('Manchester, UK, Hybrid');
  });

  it('RED-AC-16 a gap is a plain row that does not open', () => {
    const { container } = renderIt(experience);
    const gap = container.querySelector('[data-entry="relocation"]');
    expect(gap?.querySelector('details')).toBeNull();
    expect(gap?.textContent).toContain('Relocation: UK to India with family');
    expect(gap?.textContent).toContain('Dec 2025 to Mar 2026');
  });

  it('RED-AC-17 the jobs are one named group of accordions and only the newest is open', () => {
    const { container } = renderIt(experience);
    const jobs = Array.from(container.querySelectorAll('details'));
    expect(jobs).toHaveLength(experience.filter((e) => e.kind === 'job').length);
    expect(new Set(jobs.map((d) => d.getAttribute('name')))).toEqual(new Set(['experience']));
    expect(jobs.map((d) => d.open)).toEqual(jobs.map((_, i) => i === 0));
  });

  it('RED-AC-18 a summary holds no heading, because screen readers drop headings inside it', () => {
    const { container } = renderIt(experience);
    expect(container.querySelectorAll('summary :is(h1, h2, h3, h4, h5, h6)')).toHaveLength(0);
  });

  it('RED-AC-03 no control reads "+" or "Open all"', () => {
    const { container } = renderIt(experience);
    expect(container.textContent).not.toMatch(/\+|Open all/);
  });

  it('RED-AC-16 a job with 0 bullets renders no bullet list', () => {
    const job = experience.find((e) => e.id === 'qburst');
    if (job?.kind !== 'job') throw new Error('fixture');
    const { container } = renderIt([{ ...job, bullets: [] }]);
    expect(container.querySelector('[data-entry="qburst"] ul')).toBeNull();
    expect(container.querySelector('.company')?.textContent).toBe('QBurst Technologies');
  });
});
