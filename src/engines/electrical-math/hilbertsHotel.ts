export type HilbertScenarioId = 'one-guest' | 'k-guests' | 'infinite-bus';
export type HilbertRuleId = 'n+1' | 'n+5' | '2n' | '2n-1' | 'n';

export interface HilbertRoomMapping {
  oldRoom: number;
  newRoom: number;
}

export function applyHilbertRule(n: number, rule: HilbertRuleId): number {
  switch (rule) {
    case 'n':
      return n;
    case 'n+1':
      return n + 1;
    case 'n+5':
      return n + 5;
    case '2n':
      return 2 * n;
    case '2n-1':
      return 2 * n - 1;
  }
}

export function evaluateHilbertMapping(
  scenario: HilbertScenarioId,
  rule: HilbertRuleId,
  windowSize = 24
): {
  validForScenario: boolean;
  collisions: number;
  freedRoomsSample: number[];
  mappings: HilbertRoomMapping[];
  reason: string;
} {
  const mappings: HilbertRoomMapping[] = [];
  const used = new Set<number>();
  let collisions = 0;

  for (let n = 1; n <= windowSize; n++) {
    const target = applyHilbertRule(n, rule);
    if (used.has(target) || target < 1) collisions++;
    used.add(target);
    mappings.push({ oldRoom: n, newRoom: target });
  }

  const freedRoomsSample: number[] = [];
  for (let r = 1; r <= windowSize; r++) {
    if (!used.has(r)) freedRoomsSample.push(r);
  }

  let validForScenario = false;
  let reason = '';

  if (collisions > 0) {
    reason = 'Mapping collides or assigns invalid room index < 1.';
  } else if (scenario === 'one-guest') {
    validForScenario = rule === 'n+1' || rule === 'n+5' || rule === '2n';
    reason = validForScenario
      ? `Injective mapping frees room(s) ${freedRoomsSample.slice(0, 5).join(', ')} without evicting anyone.`
      : 'Mapping leaves zero rooms vacant!';
  } else if (scenario === 'k-guests') {
    validForScenario = rule === 'n+5' || rule === '2n';
    reason = validForScenario
      ? `Frees at least 5 rooms (${freedRoomsSample.slice(0, 5).join(', ')}) for all 5 arriving guests.`
      : 'Only frees fewer than 5 rooms — not enough for all 5 arriving guests!';
  } else {
    validForScenario = rule === '2n';
    reason = validForScenario
      ? 'Mapping n → 2n frees ALL infinitely many odd rooms {1, 3, 5, 7, ...} for the infinite bus!'
      : 'A finite shift n+k only frees finitely many rooms — cannot seat an infinite bus!';
  }

  return {
    validForScenario,
    collisions,
    freedRoomsSample,
    mappings,
    reason,
  };
}
