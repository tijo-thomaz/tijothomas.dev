// The owner's name in the block letters of the first terminal. Drawn as a shape, not as text: a phone
// without these characters in its font would show broken letters, and a screen reader would read each one.
const TIJO = [
  '████████╗██╗     ██╗ ██████╗ ',
  '╚══██╔══╝██║     ██║██╔═══██╗',
  '   ██║   ██║     ██║██║   ██║',
  '   ██║   ██║██   ██║██║   ██║',
  '   ██║   ██║╚█████╔╝╚██████╔╝',
  '   ╚═╝   ╚═╝ ╚════╝  ╚═════╝ ',
];

const THOMAS = [
  '████████╗██╗  ██╗ ██████╗ ███╗   ███╗ █████╗ ███████╗',
  '╚══██╔══╝██║  ██║██╔═══██╗████╗ ████║██╔══██╗██╔════╝',
  '   ██║   ███████║██║   ██║██╔████╔██║███████║███████╗',
  '   ██║   ██╔══██║██║   ██║██║╚██╔╝██║██╔══██║╚════██║',
  '   ██║   ██║  ██║╚██████╔╝██║ ╚═╝ ██║██║  ██║███████║',
  '   ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ╚═╝     ╚═╝╚═╝  ╚═╝╚══════╝',
];

/** One character is 10 wide and 20 high. These are its two lines, from its top left corner. */
const LINES: Readonly<Record<string, string>> = {
  '═': 'M0 8H10M0 12H10',
  '║': 'M3 0V20M7 0V20',
  '╔': 'M3 20V8H10M7 20V12H10',
  '╗': 'M0 8H7V20M0 12H3V20',
  '╚': 'M3 0V12H10M7 0V8H10',
  '╝': 'M0 12H7V0M0 8H3V0',
};

function Word({ rows }: { rows: readonly string[] }) {
  const cells = rows.flatMap((row, y) => [...row].map((char, x) => ({ char, x: x * 10, y: y * 20 })));
  const width = rows[0].length * 10;
  // The longer word may fill the line; the shorter one keeps the same letter size.
  const size = { inlineSize: `${width / 16}rem`, maxInlineSize: `${(100 * rows[0].length) / THOMAS[0].length}%` };
  return (
    <svg viewBox={`0 0 ${width} ${rows.length * 20}`} className="banner-word" style={size}>
      <path
        fill="currentColor"
        shapeRendering="crispEdges"
        d={cells.filter((c) => c.char === '█').map((c) => `M${c.x} ${c.y}h10v20h-10z`).join('')}
      />
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        {cells
          .filter((c) => c.char in LINES)
          .map((c) => (
            <path key={`${c.x}-${c.y}`} transform={`translate(${c.x} ${c.y})`} d={LINES[c.char]} />
          ))}
      </g>
    </svg>
  );
}

/** "TIJO THOMAS" side by side, or one word above the other when there is no room. */
export function Banner() {
  return (
    <div className="banner" aria-hidden="true">
      <Word rows={TIJO} />
      <Word rows={THOMAS} />
    </div>
  );
}
