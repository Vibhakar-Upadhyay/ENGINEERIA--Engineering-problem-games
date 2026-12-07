export type CoinPolarity = 'heavy' | 'light';
export type ScaleOutcome = 'left-heavy' | 'right-heavy' | 'balanced';

export interface CoinHypothesis {
  coin: number; // 0..11
  polarity: CoinPolarity;
}

export interface WeighingRecord {
  round: number;
  left: number[];
  right: number[];
  outcome: ScaleOutcome;
  remainingHypothesesCount: number;
}

export interface TwelveCoinsState {
  secretCoin: number; // 0..11
  secretPolarity: CoinPolarity;
  maxWeighings: number;
  weighings: WeighingRecord[];
  /** Currently surviving (coin, polarity) hypotheses out of 24 */
  candidates: CoinHypothesis[];
  submittedGuess: CoinHypothesis | null;
  solved: boolean | null;
}

export function all24Hypotheses(): CoinHypothesis[] {
  const list: CoinHypothesis[] = [];
  for (let coin = 0; coin < 12; coin++) {
    list.push({ coin, polarity: 'heavy' });
    list.push({ coin, polarity: 'light' });
  }
  return list;
}

export function evaluateScaleAgainstHypothesis(
  left: number[],
  right: number[],
  hyp: CoinHypothesis
): ScaleOutcome {
  const inLeft = left.includes(hyp.coin);
  const inRight = right.includes(hyp.coin);
  const delta = hyp.polarity === 'heavy' ? 1 : -1;
  const leftDiff = (inLeft ? delta : 0) - (inRight ? delta : 0) + (left.length - right.length) * 10;
  if (leftDiff > 0) return 'left-heavy';
  if (leftDiff < 0) return 'right-heavy';
  return 'balanced';
}

export function createTwelveCoinsState(
  secretCoin?: number,
  secretPolarity?: CoinPolarity
): TwelveCoinsState {
  const coin = secretCoin !== undefined ? secretCoin : Math.floor(Math.random() * 12);
  const polarity: CoinPolarity =
    secretPolarity ?? (Math.random() < 0.5 ? 'heavy' : 'light');

  return {
    secretCoin: coin,
    secretPolarity: polarity,
    maxWeighings: 3,
    weighings: [],
    candidates: all24Hypotheses(),
    submittedGuess: null,
    solved: null,
  };
}

export function weighTwelveCoins(
  state: TwelveCoinsState,
  left: number[],
  right: number[]
): { state: TwelveCoinsState; outcome?: ScaleOutcome; error?: string } {
  if (state.weighings.length >= state.maxWeighings) {
    return { state, error: 'All 3 weighings have been used.' };
  }
  const cleanLeft = Array.from(new Set(left));
  const cleanRight = Array.from(new Set(right));

  if (cleanLeft.length === 0 || cleanRight.length === 0) {
    return { state, error: 'Place at least 1 coin on both Left and Right pans.' };
  }
  if (cleanLeft.some((c) => cleanRight.includes(c))) {
    return { state, error: 'A coin cannot be placed on both pans simultaneously.' };
  }

  const outcome = evaluateScaleAgainstHypothesis(cleanLeft, cleanRight, {
    coin: state.secretCoin,
    polarity: state.secretPolarity,
  });

  const nextCandidates = state.candidates.filter(
    (h) => evaluateScaleAgainstHypothesis(cleanLeft, cleanRight, h) === outcome
  );

  const record: WeighingRecord = {
    round: state.weighings.length + 1,
    left: cleanLeft,
    right: cleanRight,
    outcome,
    remainingHypothesesCount: nextCandidates.length,
  };

  return {
    state: {
      ...state,
      weighings: [...state.weighings, record],
      candidates: nextCandidates,
    },
    outcome,
  };
}

export function submitTwelveCoinsGuess(
  state: TwelveCoinsState,
  guess: CoinHypothesis
): TwelveCoinsState {
  const solved =
    guess.coin === state.secretCoin && guess.polarity === state.secretPolarity;
  return {
    ...state,
    submittedGuess: guess,
    solved,
  };
}

/**
 * Adaptive 3-weighing ternary solver guaranteed to identify all 24 (coin, polarity) states.
 * Coins are 0-indexed (0..11).
 */
export function runOptimalAdaptiveTwelveCoinsSolver(
  weighFn: (left: number[], right: number[]) => ScaleOutcome
): CoinHypothesis {
  // Round 1: {0,1,2,3} vs {4,5,6,7}
  const r1 = weighFn([0, 1, 2, 3], [4, 5, 6, 7]);

  if (r1 === 'balanced') {
    // Counterfeit is in {8,9,10,11}; {0..7} are genuine
    const r2 = weighFn([8, 9, 10], [0, 1, 2]);
    if (r2 === 'balanced') {
      // Must be 11
      const r3 = weighFn([11], [0]);
      return { coin: 11, polarity: r3 === 'left-heavy' ? 'heavy' : 'light' };
    }
    const isHeavy = r2 === 'left-heavy';
    const r3 = weighFn([8], [9]);
    if (r3 === 'balanced') return { coin: 10, polarity: isHeavy ? 'heavy' : 'light' };
    if (r3 === 'left-heavy') return { coin: isHeavy ? 8 : 9, polarity: isHeavy ? 'heavy' : 'light' };
    return { coin: isHeavy ? 9 : 8, polarity: isHeavy ? 'heavy' : 'light' };
  }

  // Normalize so heavySide = [0,1,2,3] candidate heavy, lightSide = [4,5,6,7] candidate light
  const H = r1 === 'left-heavy' ? [0, 1, 2, 3] : [4, 5, 6, 7];
  const L = r1 === 'left-heavy' ? [4, 5, 6, 7] : [0, 1, 2, 3];
  const G = 8; // known genuine

  // Round 2: {H0, H1, L0} vs {H2, L1, G}
  const r2 = weighFn([H[0], H[1], L[0]], [H[2], L[1], G]);

  if (r2 === 'balanced') {
    // Survivors: H3 (heavy), L2 (light), L3 (light)
    const r3 = weighFn([L[2]], [L[3]]);
    if (r3 === 'balanced') return { coin: H[3], polarity: 'heavy' };
    if (r3 === 'left-heavy') return { coin: L[3], polarity: 'light' };
    return { coin: L[2], polarity: 'light' };
  }

  if (r2 === 'left-heavy') {
    // Survivors: H0 (heavy), H1 (heavy), L1 (light)
    const r3 = weighFn([H[0]], [H[1]]);
    if (r3 === 'balanced') return { coin: L[1], polarity: 'light' };
    if (r3 === 'left-heavy') return { coin: H[0], polarity: 'heavy' };
    return { coin: H[1], polarity: 'heavy' };
  }

  // r2 === 'right-heavy': Survivors: H2 (heavy), L0 (light)
  const r3 = weighFn([H[2]], [G]);
  if (r3 === 'left-heavy') return { coin: H[2], polarity: 'heavy' };
  return { coin: L[0], polarity: 'light' };
}
