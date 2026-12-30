import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';

import { clampSlide, nearestSlide } from './carousel';

/** No scroll event for this long means the scroller has stopped (`scrollend` is not in every browser). */
const SETTLE_MS = 160;

const slideStarts = (track: HTMLElement) => {
  const lefts = Array.from(track.children, (slide) => (slide as HTMLElement).offsetLeft);
  return lefts.map((left) => left - lefts[0]);
};

const pause = (videos: Iterable<HTMLVideoElement>) => {
  for (const video of videos) if (!video.paused) video.pause();
};

const pauseHidden = (track: HTMLElement, current: number) => {
  const hidden = Array.from(track.children).filter((_, i) => i !== current);
  hidden.forEach((slide) => pause(slide.querySelectorAll('video')));
};

type Handlers = {
  onScroll: () => void;
  /** Goes to the slide `step` away from the one that is shown. */
  onStep: (step: number) => void;
};

/** Connects the scroller to the state. Returns the function that disconnects it. */
function listen(track: HTMLElement, { onScroll, onStep }: Handlers) {
  // A scroller must be reachable by keyboard, so the arrow keys can move it. Set here, because
  // without script the links inside it already give keyboard access.
  track.tabIndex = 0;
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    // With a modifier the key belongs to the browser: Alt+Left goes back.
    const modified = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
    if (event.target !== track || !step || modified) return;
    event.preventDefault();
    onStep(step);
  };
  const onPlay = (event: Event) => {
    pause(Array.from(track.querySelectorAll('video')).filter((video) => video !== event.target));
  };
  track.addEventListener('scroll', onScroll, { passive: true });
  track.addEventListener('keydown', onKeyDown);
  track.addEventListener('play', onPlay, true); // `play` does not bubble
  return () => {
    track.removeEventListener('scroll', onScroll);
    track.removeEventListener('keydown', onKeyDown);
    track.removeEventListener('play', onPlay, true);
  };
}

const slideAt = (track: HTMLElement) =>
  nearestSlide(slideStarts(track), track.scrollLeft, track.scrollWidth - track.clientWidth);

/** Returns a function that runs `callback` once, `ms` after the last call. */
function useDebounced(callback: () => void, ms: number) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(callback, ms);
  }, [callback, ms]);
}

/**
 * State and events of the project carousel (RED-AC-07 to RED-AC-09, RED-AC-23).
 * `current` is the slide the buttons show. `settled` is the slide to announce: null until the visitor
 * moves the carousel, then updated once per move, when the scrolling has stopped.
 */
export function useCarousel(ref: RefObject<HTMLElement | null>, count: number) {
  const [current, setCurrent] = useState(0);
  const [settled, setSettled] = useState<number | null>(null);
  const shown = useRef(0); // the latest `current`, also between two renders (quick presses)
  const moving = useRef(false); // true while a button or key press scrolls to a chosen slide

  const show = useCallback(
    (index: number) => {
      if (index === shown.current) return;
      shown.current = index;
      setCurrent(index);
      if (ref.current) pauseHidden(ref.current, index);
    },
    [ref],
  );

  const settle = useCallback(() => {
    if (!ref.current) return;
    moving.current = false;
    show(slideAt(ref.current));
    setSettled(shown.current);
  }, [ref, show]);
  const settleSoon = useDebounced(settle, SETTLE_MS);

  /** Goes to `next(shown slide)`, kept inside the carousel. */
  const go = useCallback(
    (next: (from: number) => number) => {
      const track = ref.current;
      const index = clampSlide(next(shown.current), count);
      if (!track || index === shown.current) return;
      moving.current = true;
      show(index);
      track.scrollTo({ left: slideStarts(track)[index] });
      settleSoon();
    },
    [ref, count, show, settleSoon],
  );

  useEffect(() => {
    const track = ref.current;
    if (!track) return undefined;
    const onScroll = () => {
      if (!moving.current) show(slideAt(track));
      settleSoon();
    };
    return listen(track, { onScroll, onStep: (step) => go((from) => from + step) });
  }, [ref, go, show, settleSoon]);

  return { current, settled, go };
}
