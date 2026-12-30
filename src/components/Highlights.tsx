import type { Highlight } from '@/content/types';

// HOME-AC-12: one text column per highlight; no list at all when there are none.
export function Highlights({ items, label }: { items: readonly Highlight[]; label: string }) {
  if (items.length === 0) return null;
  return (
    <ul aria-label={label} className="highlights wrap">
      {items.map((h) => (
        <li key={h.value} className="highlight">
          <strong className="highlight-value">{h.value}</strong>
          <span>{h.label}</span>
        </li>
      ))}
    </ul>
  );
}
