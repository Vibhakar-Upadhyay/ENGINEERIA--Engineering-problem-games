import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// 1. Check public SEO files
for (const rel of [
  'public/robots.txt',
  'public/sitemap.xml',
  'public/site.webmanifest',
  'public/favicon.svg',
  'public/og-image.svg',
]) {
  assert.ok(fs.existsSync(path.resolve(rel)), `Missing SEO file: ${rel}`);
}

// 2. Validate sitemap.xml contains 58 URLs (1 home + 1 library + 5 domains + 51 challenges)
const sitemap = fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf8');
const locMatches = sitemap.match(/<loc>[^<]+<\/loc>/g) ?? [];
assert.equal(locMatches.length, 58, `Expected 58 URLs in sitemap.xml, got ${locMatches.length}`);

// 3. Validate index.html SEO tags & JSON-LD
const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
for (const required of [
  'rel="canonical"',
  'property="og:title"',
  'property="og:description"',
  'property="og:image"',
  'name="twitter:card"',
  'name="robots"',
  'application/ld+json',
  '<noscript>',
]) {
  assert.ok(html.includes(required), `index.html missing ${required}`);
}
const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(jsonLdMatch, 'Missing JSON-LD block in index.html');
const parsedLd = JSON.parse(jsonLdMatch[1]);
assert.equal(parsedLd['@type'], 'WebApplication');

// 4. Validate site.webmanifest is valid JSON
const manifest = JSON.parse(fs.readFileSync(path.resolve('public/site.webmanifest'), 'utf8'));
assert.equal(manifest.short_name, 'ENGINEERIA');

// 5. Validate all 7 pages invoke useSeo
for (const page of [
  'src/pages/Home/HomePage.tsx',
  'src/pages/ChallengeLibrary/ChallengeLibraryPage.tsx',
  'src/pages/Domain/DomainPage.tsx',
  'src/pages/Challenge/ChallengePage.tsx',
  'src/pages/Passport/PassportPage.tsx',
  'src/pages/Results/ResultsPage.tsx',
  'src/pages/Settings/SettingsPage.tsx',
]) {
  const src = fs.readFileSync(path.resolve(page), 'utf8');
  assert.ok(src.includes('useSeo('), `Page missing useSeo call: ${page}`);
}

console.log('SEO VERIFICATION PASSED: 58 sitemap URLs, index.html JSON-LD/OG/Twitter, robots.txt, manifest & 7-page useSeo.');
