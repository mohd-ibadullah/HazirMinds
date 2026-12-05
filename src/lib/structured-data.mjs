// After the build, publish FAQPage and BreadcrumbList data read from each page's visible HTML,
// so the markup cannot drift from what visitors see.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const text = (html) =>
  html
    .replace(/<span class="[^"]*\bms\b[^"]*"[^>]*>[^<]*<\/span>/g, '') // icon font ligatures
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) =>
      e[0] === '#' ? String.fromCodePoint(Number(e[1].toLowerCase() === 'x' ? '0' + e.slice(1) : e.slice(1))) : ENTITIES[e] ?? m)
    .replace(/\s+/g, ' ')
    .replace(/ ([.,?!;:])/g, '$1')
    .trim();

function faq(html) {
  const items = [...html.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map(([, q, a]) => ({ q: text(q), a: text(a) }))
    .filter(({ q, a }) => q.endsWith('?') && a);
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}

function breadcrumbs(html, site, pageUrl) {
  const nav = html.match(/<nav[^>]*aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/);
  if (!nav) return null;
  const crumbs = [...nav[1].matchAll(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>|<span[^>]*aria-current="page"[^>]*>([\s\S]*?)<\/span>/g)]
    .map(([, href, linkText, current]) => ({ name: text(linkText ?? current), item: href ? new URL(href, site).href : pageUrl }));
  if (crumbs.length < 2) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
  };
}

export default function structuredData() {
  let site;
  return {
    name: 'structured-data',
    hooks: {
      'astro:config:done': ({ config }) => { site = config.site; },
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        for (const file of await readdir(root, { recursive: true })) {
          if (!file.endsWith('index.html')) continue;
          const full = path.join(root, file);
          const html = await readFile(full, 'utf8');
          const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
          if (!canonical) continue;
          const data = [html.includes('"@type":"FAQPage"') ? null : faq(html), breadcrumbs(html, site, canonical)].filter(Boolean);
          if (!data.length) continue;
          const tags = data.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`).join('');
          await writeFile(full, html.replace('</head>', () => tags + '</head>'));
        }
      },
    },
  };
}
