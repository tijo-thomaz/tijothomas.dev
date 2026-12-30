import type { CSSProperties, ReactNode } from 'react';

import type { ExperienceEntry, ExperienceGap, ExperienceJob, Profile } from '@/content/types';
import { formatRange } from '@/lib/format';

type Labels = Profile['labels'];

/** Order of a bullet, read by the stylesheet to bring the bullets in one after another (RED-AC-20). */
const order = (n: number) => ({ '--n': n }) as CSSProperties;

// The drawn line of one row: the rail on the left, the dot and the slightly tilted rule on top
// (RED-AC-19). Decoration only. The stylesheet mirrors every second row and draws the orange copy when
// the job is open.
function Line() {
  return (
    <>
      <svg className="rail" viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M5 0L15 100" />
        <path className="rail-hot" d="M5 0L15 100" />
      </svg>
      <span className="rule" aria-hidden="true" />
      <span className="dot" aria-hidden="true" />
    </>
  );
}

function Row({ entry, children }: { entry: ExperienceEntry; children: ReactNode }) {
  return (
    <li className={`row row--${entry.kind}`} data-entry={entry.id}>
      <Line />
      {children}
    </li>
  );
}

function When({ entry, labels, place }: { entry: ExperienceEntry; labels: Labels; place?: string }) {
  return (
    <span className="when">
      <span>{formatRange(entry.start, entry.end, labels.present)}</span>
      {place ? <span>{place}</span> : null}
    </span>
  );
}

// RED-AC-16 to RED-AC-18: a native <details>, so every bullet is in the HTML and opens without script,
// with the keyboard too. The shared `name` closes the open job when another one opens. The company is
// not a heading: screen readers drop headings inside <summary> (MWG accordion guide).
function Job({ entry, labels, open }: { entry: ExperienceJob; labels: Labels; open: boolean }) {
  const place = [entry.location, entry.workMode].filter(Boolean).join(', ');
  return (
    <details name="experience" open={open}>
      <summary className="job">
        <span className="job-name">
          <span>
            <strong className="company">{entry.company}</strong>
            {entry.end === null ? <span className="now">{labels.now}</span> : null}
          </span>
          <span className="job-title">{entry.title}</span>
        </span>
        <When entry={entry} labels={labels} place={place} />
      </summary>
      {entry.bullets.length > 0 ? (
        <ul className="bullets">
          {entry.bullets.map((b, n) => (
            <li key={b} style={order(n)}>
              {b}
            </li>
          ))}
        </ul>
      ) : null}
    </details>
  );
}

function Gap({ entry, labels }: { entry: ExperienceGap; labels: Labels }) {
  return (
    <div className="job job--gap">
      <span>{entry.label}</span>
      <When entry={entry} labels={labels} />
    </div>
  );
}

// RED-AC-15, RED-AC-17: newest first whatever the input order; the newest job starts open.
export function ExperienceTimeline({
  entries,
  section,
  labels,
}: {
  entries: readonly ExperienceEntry[];
  section: Profile['sections']['experience'];
  labels: Labels;
}) {
  const sorted = [...entries].sort((a, b) => b.start.localeCompare(a.start));
  const newest = sorted.find((e) => e.kind === 'job');
  return (
    <section id="experience" aria-labelledby="experience-title" className="section wrap split">
      <header className="split-head stack-sm">
        <h2 id="experience-title" className="section-title">
          {section.title}
        </h2>
        <p className="section-intro">{section.intro}</p>
      </header>
      <ol className="timeline split-body">
        {sorted.map((e) => (
          <Row key={e.id} entry={e}>
            {e.kind === 'job' ? <Job entry={e} labels={labels} open={e === newest} /> : <Gap entry={e} labels={labels} />}
          </Row>
        ))}
      </ol>
    </section>
  );
}
