import type { WorkItem } from '@/content/types';

// CONT-AC-01/02: the value, or "Not yet measured" when it is null. No row at all when metric is null.
export function MetricRow({ metric, notMeasured }: { metric: WorkItem['metric']; notMeasured: string }) {
  if (metric === null) return null;
  return (
    <p>
      <span>{metric.label}:</span> <strong>{metric.value ?? notMeasured}</strong>
    </p>
  );
}
