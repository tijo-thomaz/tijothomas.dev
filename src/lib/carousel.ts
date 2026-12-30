/** Index of the slide whose start is closest to the scroll position; the last one at the scroll end. */
export function nearestSlide(starts: readonly number[], scrollLeft: number, maxScroll: number): number {
  const last = starts.length - 1;
  if (last > 0 && scrollLeft >= maxScroll - 4) return last;
  const distances = starts.map((start) => Math.abs(start - scrollLeft));
  return Math.max(0, distances.indexOf(Math.min(...distances)));
}

/** Keeps an index inside 0..count-1. */
export const clampSlide = (index: number, count: number) => Math.min(Math.max(index, 0), count - 1);
