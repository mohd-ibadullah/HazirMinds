// Material Symbols is a large font, so only ask Google Fonts for the icons the source mentions.
// Every quoted or tag-wrapped lowercase word is a candidate; Google ignores words that aren't icons.
// Server side only: this reads all source files at build time.
const files = import.meta.glob('../**/*.{astro,ts,js,html}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const names = new Set<string>();
for (const source of Object.values(files)) {
  for (const m of source.matchAll(/(?<!\w)['"`]([a-z][a-z0-9_]{1,40})['"`]|>\s*([a-z][a-z0-9_]{1,40})\s*</g)) names.add(m[1] ?? m[2]);
}

// Google Fonts requires the list in alphabetical order.
export const iconNames = [...names].sort().join(',');
