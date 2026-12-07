export interface PoisonedWineState {
  bottleCount: number; // default 1000
  stripCount: number; // default 10
  poisonedBottle: number; // 0-indexed (displayed as 1..1000 or 0..999)
  /** For each bottle 0..bottleCount-1, bitmask of strips it touches */
  bottleAssignments: number[];
  stripsTested: boolean;
  stripResults: boolean[]; // length stripCount
  decodedGuess: number | null;
  solved: boolean | null;
}

export function generateBinaryAssignments(bottleCount: number): number[] {
  return Array.from({ length: bottleCount }, (_, b) => b);
}

export function createPoisonedWineState(
  bottleCount = 1000,
  stripCount = 10,
  poisonedBottle?: number
): PoisonedWineState {
  const maxBottles = Math.min(1024, Math.max(8, bottleCount));
  const secret =
    poisonedBottle !== undefined
      ? Math.max(0, Math.min(maxBottles - 1, poisonedBottle))
      : Math.floor(Math.random() * maxBottles);

  return {
    bottleCount: maxBottles,
    stripCount,
    poisonedBottle: secret,
    bottleAssignments: generateBinaryAssignments(maxBottles),
    stripsTested: false,
    stripResults: Array(stripCount).fill(false),
    decodedGuess: null,
    solved: null,
  };
}

/**
 * Checks whether the current assignment matrix uniquely identifies every single bottle.
 */
export function countAmbiguousSignatures(assignments: number[]): number {
  const seen = new Map<number, number>();
  for (const mask of assignments) {
    seen.set(mask, (seen.get(mask) ?? 0) + 1);
  }
  let ambiguous = 0;
  for (const count of seen.values()) {
    if (count > 1) ambiguous += count;
  }
  return ambiguous;
}

export function runWinePoolTest(state: PoisonedWineState): PoisonedWineState {
  const poisonedMask = state.bottleAssignments[state.poisonedBottle] ?? 0;
  const stripResults = Array.from({ length: state.stripCount }, (_, s) =>
    Boolean((poisonedMask >> s) & 1)
  );
  return {
    ...state,
    stripsTested: true,
    stripResults,
  };
}

export function decodeStripMask(stripResults: boolean[]): number {
  return stripResults.reduce((acc, pos, bit) => (pos ? acc | (1 << bit) : acc), 0);
}

export function findMatchingBottles(
  assignments: number[],
  stripResults: boolean[]
): number[] {
  const mask = decodeStripMask(stripResults);
  const matches: number[] = [];
  for (let b = 0; b < assignments.length; b++) {
    if (assignments[b] === mask) matches.push(b);
  }
  return matches;
}

export function submitWineGuess(
  state: PoisonedWineState,
  guessedBottleZeroBased: number
): PoisonedWineState {
  return {
    ...state,
    decodedGuess: guessedBottleZeroBased,
    solved: guessedBottleZeroBased === state.poisonedBottle,
  };
}
