/** Puts values into a content string: `fill('{n} of {total}', { n: 1, total: 3 })` gives `1 of 3`. */
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (Object.hasOwn(values, key) ? String(values[key]) : whole));
}
