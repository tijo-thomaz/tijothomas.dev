import { describe, expect, it } from 'vitest';

import { clampSlide, nearestSlide } from './carousel';
import { fill } from './fill';

describe('nearestSlide', () => {
  const starts = [0, 1000, 2000];

  it.each([
    [0, 0],
    [499, 0],
    [501, 1],
    [1600, 1], // the scroller cannot go further: 1600 is not the end here
    [1900, 2],
  ])('RED-AC-07 at %i the slide is %i', (scrollLeft, index) => {
    expect(nearestSlide(scrollLeft === 1600 ? [0, 1000, 2300] : starts, scrollLeft, 1900)).toBe(index);
  });

  it('RED-AC-09 the end of the scroller is the last slide, even when its start cannot be reached', () => {
    expect(nearestSlide(starts, 1497, 1500)).toBe(2);
  });

  it('RED-AC-08 an index stays inside the carousel', () => {
    expect([-1, 0, 3].map((i) => clampSlide(i, 3))).toEqual([0, 0, 2]);
  });
});

describe('fill', () => {
  it('RED-AC-06 fills known names and leaves unknown ones', () => {
    expect(fill('{name}, {n} of {total} {x}', { name: 'Zero', n: 2, total: 3 })).toBe('Zero, 2 of 3 {x}');
  });
});
