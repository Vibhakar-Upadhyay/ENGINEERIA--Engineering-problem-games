import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import module from 'node:module';

if (typeof (module as unknown as { registerHooks?: Function }).registerHooks === 'function') {
  (module as unknown as { registerHooks: Function }).registerHooks({
    resolve(specifier: string, context: unknown, nextResolve: Function) {
      if (specifier.startsWith('@/')) {
        const abs = path.resolve('src', specifier.slice(2));
        const target = fs.existsSync(abs)
          ? abs
          : fs.existsSync(`${abs}.ts`)
          ? `${abs}.ts`
          : `${abs}.tsx`;
        return { shortCircuit: true, url: pathToFileURL(target).href };
      }
      if (specifier.startsWith('./') || specifier.startsWith('../')) {
        const parentUrl = (context as { parentURL?: string }).parentURL;
        if (parentUrl) {
          const baseDir = path.dirname(
            decodeURIComponent(new URL(parentUrl).pathname).replace(/^\/([A-Za-z]:)/, '$1')
          );
          const abs = path.resolve(baseDir, specifier);
          if (!fs.existsSync(abs) && fs.existsSync(`${abs}.ts`)) {
            return { shortCircuit: true, url: pathToFileURL(`${abs}.ts`).href };
          }
        }
      }
      return nextResolve(specifier, context);
    },
  });
}

const { CHALLENGE_REGISTRY } = await import('../src/data/challengeRegistry.ts');
const { DOMAINS } = await import('../src/data/domains.ts');

const baseUrl = (process.env.SITE_URL || 'https://engineeria.app').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

interface SitemapEntry {
  loc: string;
  changefreq: string;
  priority: string;
}

const entries: SitemapEntry[] = [
  { loc: `${baseUrl}/`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${baseUrl}/library`, changefreq: 'weekly', priority: '0.9' },
  ...DOMAINS.map((d: { id: string }) => ({
    loc: `${baseUrl}/domain/${d.id}`,
    changefreq: 'weekly',
    priority: '0.8',
  })),
  ...CHALLENGE_REGISTRY.map((c: { slug: string }) => ({
    loc: `${baseUrl}/challenge/${c.slug}`,
    changefreq: 'monthly',
    priority: '0.7',
  })),
];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map(
    (e) =>
      `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
  ),
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(path.resolve('public/sitemap.xml'), xml, 'utf8');
console.log(`Generated public/sitemap.xml with ${entries.length} indexable URLs.`);
