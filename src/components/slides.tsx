import type { ReactNode } from 'react';

import type { Profile, Recording, Showcase, WorkItem } from '@/content/types';
import { fill } from '@/lib/fill';

import { MessageCheck } from './MessageCheck';
import { WorkCard } from './WorkCard';

type SpecStatus = { total: number; linked: number };

/** RED-AC-06: one slide, a group named "<name>, n of <total>". */
export function Slide({ label, tone, children }: { label: string; tone: string; children: ReactNode }) {
  return (
    // <fieldset> is the HTML element with the role "group" that the ARIA carousel pattern asks for.
    <fieldset aria-roledescription="slide" aria-label={label} className={`slide slide--${tone}`}>
      {children}
    </fieldset>
  );
}

const outside = { target: '_blank', rel: 'noopener noreferrer' };

type SluiceProps = { item: WorkItem; copy: Showcase['sluice']; labels: Profile['labels']; playHref?: string };

export function SluiceSlide({ item, copy, labels, playHref }: SluiceProps) {
  return (
    <>
      <div className="panel panel--wide needs-script">
        <h3 className="panel-title">{copy.title}</h3>
        <p className="panel-text">{copy.intro}</p>
        <MessageCheck copy={copy} />
      </div>
      <div className="panel panel--soft">
        <h3 className="panel-title">{item.name}</h3>
        <p className="panel-lead">{item.subtitle}</p>
        <p className="panel-text">{item.summary}</p>
        <p className="panel-text">{`${item.stack.join(', ')}.`}</p>
        {item.formerName ? <p className="panel-text">{`${labels.formerly} ${item.formerName}`}</p> : null}
        <p className="panel-lead">{copy.status}</p>
        <p className="link-row">
          <a href={`/work/${item.slug}`} className="work-link">
            {labels.caseStudy}
          </a>
          {playHref ? (
            <a href={playHref} className="work-link">
              {labels.play}
            </a>
          ) : null}
        </p>
      </div>
    </>
  );
}

/** Defers the poster until the video is near the screen. React types do not know the attribute yet. */
const lazy = { loading: 'lazy' } as object;

// RED-AC-22: nothing loads before the visitor presses play. The spoken words are in a text track that is
// off until it is turned on.
function Video({ recording, id }: { recording: Recording; id: string }) {
  return (
    <figure className="recording">
      <video
        controls
        playsInline
        preload="none"
        width={1280}
        height={720}
        poster={recording.poster}
        src={recording.src}
        aria-label={recording.title}
        aria-describedby={id}
        {...lazy}
      >
        <track kind="captions" src={recording.captions} srcLang="en" label={recording.captionsLabel} />
      </video>
      <figcaption>
        <strong>{recording.title}</strong>
        <span id={id}>{recording.description}</span>
      </figcaption>
    </figure>
  );
}

export function ZeroSlide({ copy }: { copy: Showcase['zero'] }) {
  return (
    <>
      <div className="recordings">
        {copy.recordings.map((recording, i) => (
          <Video key={recording.src} recording={recording} id={`recording-${i + 1}`} />
        ))}
      </div>
      <div className="panel panel--row">
        <div className="panel-part">
          <h3 className="panel-title panel-title--big">{copy.name}</h3>
          <p className="panel-lead">{copy.tagline}</p>
        </div>
        <div className="panel-part">
          <p>{copy.summary}</p>
          <p>{copy.numbers}</p>
          <p>{copy.stack}</p>
          <p>
            <a href={copy.repo.href} className="work-link" {...outside}>
              {copy.repo.label}
            </a>
          </p>
        </div>
      </div>
    </>
  );
}

// RED-AC-14: one square per requirement of this site, filled when a test or a check names it. The
// numbers come from src/content/spec-status.ts, which a gate compares with the specs.
function Requirements({ copy, status }: { copy: Showcase['edd']['requirements']; status: SpecStatus }) {
  const squares = Array.from({ length: status.total }, (_, i) => i);
  return (
    <div className="panel panel--wide">
      <h4 className="panel-lead">{copy.title}</h4>
      <div className="squares" aria-hidden="true">
        {squares.map((i) => (
          <span key={i} className={i < status.linked ? 'square square--linked' : 'square'} />
        ))}
      </div>
      <p className="panel-text">{fill(copy.linked, status)}</p>
      <p className="panel-text">{fill(copy.rest, { rest: status.total - status.linked })}</p>
    </div>
  );
}

export function EddSlide({ copy, status }: { copy: Showcase['edd']; status: SpecStatus }) {
  return (
    <>
      <div className="panel">
        <h3 className="panel-title panel-title--big">{copy.name}</h3>
        <p className="panel-lead">{copy.tagline}</p>
        <p className="panel-text">{copy.summary}</p>
        <p className="panel-text">{copy.numbers}</p>
        <p>
          <a href={copy.repo.href} className="work-link" {...outside}>
            {copy.repo.label}
          </a>
        </p>
      </div>
      <Requirements copy={copy.requirements} status={status} />
    </>
  );
}

/** CONT-AC-04: a project without its own slide (a planned one) shows its card. */
export function CardSlide({ item, labels, playHref }: { item: WorkItem; labels: Profile['labels']; playHref?: string }) {
  return <WorkCard item={item} labels={labels} playHref={playHref} />;
}
