export interface BanditArm {
  id: number;
  label: string;
  trueMean: number; // hidden from player during manual run
}

export const DEFAULT_BANDIT_ARMS: BanditArm[] = [
  { id: 0, label: 'Arm A', trueMean: 0.25 },
  { id: 1, label: 'Arm B', trueMean: 0.45 },
  { id: 2, label: 'Arm C', trueMean: 0.78 }, // optimal arm
  { id: 3, label: 'Arm D', trueMean: 0.52 },
  { id: 4, label: 'Arm E', trueMean: 0.33 },
];

export interface BanditRunSummary {
  algorithm: string;
  rounds: number;
  totalReward: number;
  cumulativeRegret: number;
  armPulls: number[];
}

export function sampleBernoulliArm(trueMean: number, rng: () => number = Math.random): number {
  return rng() < trueMean ? 1 : 0;
}

export function runEpsilonGreedyPolicy(
  arms: BanditArm[],
  rounds: number,
  epsilon = 0.12,
  rng: () => number = Math.random
): BanditRunSummary {
  const k = arms.length;
  const counts = Array(k).fill(0);
  const values = Array(k).fill(0);
  const bestMean = Math.max(...arms.map((a) => a.trueMean));
  let totalReward = 0;

  for (let t = 1; t <= rounds; t++) {
    let chosen = 0;
    if (rng() < epsilon) {
      chosen = Math.floor(rng() * k);
    } else {
      let maxQ = -Infinity;
      for (let i = 0; i < k; i++) {
        if (values[i] > maxQ) {
          maxQ = values[i];
          chosen = i;
        }
      }
    }
    const reward = sampleBernoulliArm(arms[chosen].trueMean, rng);
    counts[chosen] += 1;
    values[chosen] += (reward - values[chosen]) / counts[chosen];
    totalReward += reward;
  }

  return {
    algorithm: `ε-Greedy (ε=${epsilon})`,
    rounds,
    totalReward,
    cumulativeRegret: rounds * bestMean - totalReward,
    armPulls: counts,
  };
}

export function runUCB1Policy(
  arms: BanditArm[],
  rounds: number,
  c = 1.4,
  rng: () => number = Math.random
): BanditRunSummary {
  const k = arms.length;
  const counts = Array(k).fill(0);
  const values = Array(k).fill(0);
  const bestMean = Math.max(...arms.map((a) => a.trueMean));
  let totalReward = 0;

  for (let t = 1; t <= rounds; t++) {
    let chosen = -1;
    // Pull each arm once first
    for (let i = 0; i < k; i++) {
      if (counts[i] === 0) {
        chosen = i;
        break;
      }
    }
    if (chosen === -1) {
      let bestUcb = -Infinity;
      for (let i = 0; i < k; i++) {
        const bonus = c * Math.sqrt(Math.log(t) / counts[i]);
        const score = values[i] + bonus;
        if (score > bestUcb) {
          bestUcb = score;
          chosen = i;
        }
      }
    }

    const reward = sampleBernoulliArm(arms[chosen].trueMean, rng);
    counts[chosen] += 1;
    values[chosen] += (reward - values[chosen]) / counts[chosen];
    totalReward += reward;
  }

  return {
    algorithm: `UCB1 (c=${c})`,
    rounds,
    totalReward,
    cumulativeRegret: rounds * bestMean - totalReward,
    armPulls: counts,
  };
}
