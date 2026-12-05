// Writes src/data/lastmod.json: the date each page's source last changed.
// Run after editing pages (needs full git history, which Vercel builds do not have).
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const now = new Date().toISOString().slice(0, 10);
const dirty = new Set(git('status', '--porcelain', '--', 'src/pages').split('\n').map((l) => l.replace(/^\s*\S+\s+/, '')));
const out = {};
for (const file of git('ls-files', 'src/pages').split('\n')) {
  if (!file.endsWith('.astro') || file.endsWith('404.astro')) continue;
  const route = '/' + file.slice('src/pages/'.length, -'.astro'.length).replace(/(^|\/)index$/, '');
  out[route] = dirty.has(file) ? now : git('log', '-1', '--format=%cs', '--', file);
}
writeFileSync('src/data/lastmod.json', JSON.stringify(out, null, 2) + '\n');
console.log(Object.keys(out).length + ' pages dated');
