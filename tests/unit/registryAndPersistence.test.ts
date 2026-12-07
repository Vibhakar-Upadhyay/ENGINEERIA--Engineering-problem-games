import { describe, expect, it } from 'vitest';
import { CHALLENGE_REGISTRY } from '@/data/challengeRegistry';
import { DOMAINS } from '@/data/domains';
import {
  CURRENT_SCHEMA_VERSION,
  parseProgressData,
} from '@/lib/validation/storage';
import { calculateOverallMastery } from '@/lib/calculations/mastery';

describe('Platform Registry, Mastery & Storage Integrity', () => {
  it('registers exactly 51 unique challenges matching all 5 domains', () => {
    expect(CHALLENGE_REGISTRY.length).toBe(51);
    const ids = new Set(CHALLENGE_REGISTRY.map((c) => c.id));
    const slugs = new Set(CHALLENGE_REGISTRY.map((c) => c.slug));
    const numbers = new Set(CHALLENGE_REGISTRY.map((c) => c.number));
    expect(ids.size).toBe(51);
    expect(slugs.size).toBe(51);
    expect(numbers.size).toBe(51);

    for (const d of DOMAINS) {
      const count = CHALLENGE_REGISTRY.filter((c) => c.domain === d.id).length;
      expect(count).toBe(d.challengeCount);
    }
  });

  it('safely recovers from corrupted or outdated LocalStorage JSON', () => {
    expect(parseProgressData('not-json').records).toEqual({});
    expect(parseProgressData(JSON.stringify({ schemaVersion: 999, records: { a: {} } })).records).toEqual({});
    const valid = parseProgressData(
      JSON.stringify({
        schemaVersion: CURRENT_SCHEMA_VERSION,
        records: {
          'two-egg-drop': {
            challengeId: 'two-egg-drop',
            completed: true,
            bestScore: 100,
            attempts: 1,
            bestTimeSeconds: 20,
            bestMoves: 14,
            hintsUsedMin: 0,
            lastPlayedAt: '2026-12-07T00:00:00Z',
          },
        },
        badges: [],
      })
    );
    expect(valid.records['two-egg-drop'].bestScore).toBe(100);
  });

  it('computes transparent domain and overall mastery', () => {
    const m = calculateOverallMastery(CHALLENGE_REGISTRY, {
      'two-egg-drop': {
        challengeId: 'two-egg-drop',
        completed: true,
        bestScore: 100,
        attempts: 1,
        bestTimeSeconds: 12,
        bestMoves: 14,
        hintsUsedMin: 0,
        lastPlayedAt: '2026-12-07T00:00:00Z',
      },
    });
    expect(m.totalCompleted).toBe(1);
    expect(m.domainStats[0].masteryPercent).toBe(10);
  });
});
