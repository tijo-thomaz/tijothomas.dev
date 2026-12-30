import type { Profile } from '@/content/types';

// HOME-AC-15: a region named by its h2, with the five steps as an ordered list.
export function HowIWork({ steps, title }: { steps: Profile['howIWork']; title: string }) {
  return (
    <section aria-labelledby="how-title" className="section wrap stack-lg">
      <h2 id="how-title" className="section-title">
        {title}
      </h2>
      <ol className="steps">
        {steps.map((step, i) => (
          <li key={step.title} className="step">
            <h3 className="step-title">{`${i + 1}. ${step.title}`}</h3>
            <p className="step-text">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
