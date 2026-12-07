export type IPDMove = 'C' | 'D';
export type IPDStrategyId =
  | 'always-cooperate'
  | 'always-defect'
  | 'tit-for-tat'
  | 'grudger'
  | 'pavlov'
  | 'random';

export const IPD_PAYOFFS = {
  T: 5, // Temptation (D vs C)
  R: 3, // Reward (C vs C)
  P: 1, // Punishment (D vs D)
  S: 0, // Sucker (C vs D)
};

export function scoreIPDRound(a: IPDMove, b: IPDMove): [number, number] {
  if (a === 'C' && b === 'C') return [IPD_PAYOFFS.R, IPD_PAYOFFS.R];
  if (a === 'C' && b === 'D') return [IPD_PAYOFFS.S, IPD_PAYOFFS.T];
  if (a === 'D' && b === 'C') return [IPD_PAYOFFS.T, IPD_PAYOFFS.S];
  return [IPD_PAYOFFS.P, IPD_PAYOFFS.P];
}

export function chooseStrategyMove(
  strategy: IPDStrategyId,
  myHistory: IPDMove[],
  oppHistory: IPDMove[],
  rng: () => number = Math.random
): IPDMove {
  const round = myHistory.length;
  switch (strategy) {
    case 'always-cooperate':
      return 'C';
    case 'always-defect':
      return 'D';
    case 'tit-for-tat':
      return round === 0 ? 'C' : oppHistory[round - 1];
    case 'grudger':
      return oppHistory.includes('D') ? 'D' : 'C';
    case 'pavlov': {
      if (round === 0) return 'C';
      const lastMe = myHistory[round - 1];
      const lastOpp = oppHistory[round - 1];
      // Win-stay (both C or I exploited D vs C), Lose-shift
      return (lastMe === 'C' && lastOpp === 'C') || (lastMe === 'D' && lastOpp === 'C')
        ? lastMe
        : lastMe === 'C'
        ? 'D'
        : 'C';
    }
    case 'random':
      return rng() < 0.5 ? 'C' : 'D';
  }
}

export function playIPDMatch(
  stratA: IPDStrategyId,
  stratB: IPDStrategyId,
  rounds = 20,
  rng: () => number = Math.random
): { scoreA: number; scoreB: number; historyA: IPDMove[]; historyB: IPDMove[] } {
  const historyA: IPDMove[] = [];
  const historyB: IPDMove[] = [];
  let scoreA = 0;
  let scoreB = 0;

  for (let r = 0; r < rounds; r++) {
    const mA = chooseStrategyMove(stratA, historyA, historyB, rng);
    const mB = chooseStrategyMove(stratB, historyB, historyA, rng);
    const [pA, pB] = scoreIPDRound(mA, mB);
    scoreA += pA;
    scoreB += pB;
    historyA.push(mA);
    historyB.push(mB);
  }

  return { scoreA, scoreB, historyA, historyB };
}

export function runIPDTournament(
  strategies: IPDStrategyId[],
  roundsPerMatch = 25
): { strategy: IPDStrategyId; totalScore: number }[] {
  const totals: Record<string, number> = Object.fromEntries(strategies.map((s) => [s, 0]));
  let seed = 77;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  for (let i = 0; i < strategies.length; i++) {
    for (let j = i; j < strategies.length; j++) {
      const res = playIPDMatch(strategies[i], strategies[j], roundsPerMatch, rng);
      totals[strategies[i]] += res.scoreA;
      if (i !== j) totals[strategies[j]] += res.scoreB;
    }
  }

  return strategies
    .map((strategy) => ({ strategy, totalScore: totals[strategy] }))
    .sort((a, b) => b.totalScore - a.totalScore);
}
