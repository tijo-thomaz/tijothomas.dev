// U-06 HOME-AC-12: N highlights -> N text columns; none -> no list.
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { profile } from '@/content/profile';

import { Highlights } from './Highlights';

describe('Highlights', () => {
  it('HOME-AC-12 renders one text column (value + caption) per highlight inside the Highlights list', () => {
    render(<Highlights items={profile.highlights} label={profile.labels.highlights} />);
    const list = screen.getByRole('list', { name: 'Highlights' });
    const columns = within(list).getAllByRole('listitem');
    expect(columns).toHaveLength(profile.highlights.length);
    expect(columns.map((t) => t.textContent)).toEqual(profile.highlights.map((h) => `${h.value}${h.label}`));
  });

  it('HOME-AC-12 renders nothing when there are 0 highlights', () => {
    const { container } = render(<Highlights items={[]} label="Highlights" />);
    expect(container.innerHTML).toBe('');
  });
});
