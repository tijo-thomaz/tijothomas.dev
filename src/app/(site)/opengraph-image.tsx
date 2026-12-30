import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import { profile } from '@/content/profile';

// SEO-AC-02, C-18: the share image for `/`: the confirmed name and headline, 1200x630 PNG, built at
// build time. Bold Familjen Grotesk (the site's typeface) is read from a committed font file
// (@fontsource/familjen-grotesk 5.3.1, latin 700, SIL OFL 1.1, see fonts/OFL.txt), so the build makes no
// network fetch (T-56, R8). The latin subset covers the ASCII text guarded by the unit test.
export const alt = profile.headline;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const FONT = join(process.cwd(), 'src', 'app', '(site)', 'fonts', 'familjen-grotesk-latin-700-normal.woff');
const NAVY = '#0f1b2d';
const ORANGE = '#ff7a33';
const QUIET = '#cbd8e8';
const WHITE = '#ffffff';

export default async function OpengraphImage() {
  const siteFont = await readFile(FONT);
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '72px 88px',
          background: NAVY,
          color: WHITE,
          fontFamily: 'Familjen Grotesk',
        }}
      >
        <div style={{ width: 96, height: 12, borderRadius: 6, background: ORANGE, marginBottom: 40 }} />
        <div style={{ fontSize: 44, fontWeight: 700, color: QUIET }}>{profile.name}</div>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, marginTop: 20, maxWidth: 980 }}>
          {profile.headline}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Familjen Grotesk', data: siteFont, weight: 700, style: 'normal' }] },
  );
}
