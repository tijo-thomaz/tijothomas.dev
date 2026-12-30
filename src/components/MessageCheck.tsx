'use client';

import { useState } from 'react';

import type { Showcase } from '@/content/types';
import { checkMessage, MAX_MESSAGE } from '@/lib/message-rules';

type Copy = Pick<Showcase['sluice'], 'messageLabel' | 'samplesLabel' | 'samples'>;

// RED-AC-12, RED-AC-13: checks the message while it is typed. Nothing is sent and nothing is stored.
export function MessageCheck({ copy }: { copy: Copy }) {
  const [text, setText] = useState(copy.samples[0].text);
  const result = checkMessage(text);
  return (
    <div className="check">
      <fieldset className="check-samples">
        <legend className="sr-only">{copy.samplesLabel}</legend>
        {copy.samples.map((sample) => (
          <button
            key={sample.label}
            type="button"
            className="sample"
            aria-pressed={text === sample.text}
            onClick={() => setText(sample.text)}
          >
            {sample.label}
          </button>
        ))}
      </fieldset>
      <label htmlFor="message" className="check-label">
        {copy.messageLabel}
      </label>
      <textarea
        id="message"
        className="check-text"
        rows={3}
        maxLength={MAX_MESSAGE}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <output htmlFor="message" className={`verdict verdict--${result.verdict.toLowerCase()}`}>
        <strong>{result.verdict}</strong>
        <span>{result.reason}</span>
      </output>
    </div>
  );
}
