import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import module from 'node:module';

// Map Vite/TS '@/...' alias to './src/...' for direct Node 24 verification
if (typeof (module as unknown as { registerHooks?: Function }).registerHooks === 'function') {
  (module as unknown as { registerHooks: Function }).registerHooks({
    resolve(specifier: string, context: unknown, nextResolve: Function) {
      if (specifier.startsWith('@/')) {
        const sub = specifier.slice(2);
        const abs = path.resolve('src', sub);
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
const { CURRENT_SCHEMA_VERSION, parseProgressData } = await import('../src/lib/validation/storage.ts');
const { calculateOverallMastery } = await import('../src/lib/calculations/mastery.ts');

assert.equal(CHALLENGE_REGISTRY.length, 51, 'Registry must have exactly 51 challenges');
assert.equal(new Set(CHALLENGE_REGISTRY.map((c: { id: string }) => c.id)).size, 51);
assert.equal(new Set(CHALLENGE_REGISTRY.map((c: { slug: string }) => c.slug)).size, 51);
assert.equal(new Set(CHALLENGE_REGISTRY.map((c: { number: number }) => c.number)).size, 51);

for (const d of DOMAINS) {
  assert.equal(
    CHALLENGE_REGISTRY.filter((c: { domain: string }) => c.domain === d.id).length,
    d.challengeCount
  );
}

const mapSrc = fs.readFileSync(path.resolve('src/features/challenges/challengeComponents.ts'), 'utf8');
for (const c of CHALLENGE_REGISTRY) {
  const m = mapSrc.match(new RegExp(`'${c.id}':\\s*lazy\\(\\(\\)\\s*=>\\s*import\\('([^']+)'\\)\\)`));
  assert.ok(m, `Missing lazy component entry for ${c.id}`);
  const targetTsx = path.resolve('src/features/challenges', `${m[1]}.tsx`);
  assert.ok(fs.existsSync(targetTsx), `Missing component file ${targetTsx}`);
}

assert.deepEqual(parseProgressData('{broken').records, {});
const parsed = parseProgressData(
  JSON.stringify({
    schemaVersion: CURRENT_SCHEMA_VERSION,
    records: {
      'two-egg-drop': {
        challengeId: 'two-egg-drop',
        completed: true,
        bestScore: 100,
        attempts: 1,
        bestTimeSeconds: 15,
        bestMoves: 14,
        hintsUsedMin: 0,
        lastPlayedAt: '2026-12-07T00:00:00Z',
      },
    },
    badges: [],
  })
);
assert.equal(parsed.records['two-egg-drop'].bestScore, 100);
assert.equal(calculateOverallMastery(CHALLENGE_REGISTRY, parsed.records).totalCompleted, 1);

console.log('REGISTRY (51/51 COMPONENTS), STORAGE & MASTERY PASSED VERIFICATION');
