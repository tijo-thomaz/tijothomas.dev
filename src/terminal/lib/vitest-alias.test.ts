// PLAT-AC-05 probe: proves vitest collects tests under src/terminal/lib and resolves the `@/` alias.
import { describe, expect, it } from 'vitest';

import { profile } from '@/content/profile';

describe('vitest config', () => {
  it('PLAT-AC-05 loads a module imported through the @/ alias from a test under lib/', () => {
    expect(profile.name).toBe('Tijo Thomas');
  });
});
