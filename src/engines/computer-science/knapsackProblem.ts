export interface KnapsackItem {
  id: number;
  name: string;
  weight: number;
  value: number;
}

export const DEFAULT_KNAPSACK_ITEMS: KnapsackItem[] = [
  { id: 0, name: 'Cryo Sensor', weight: 6, value: 60 },
  { id: 1, name: 'Solar Array A', weight: 5, value: 45 },
  { id: 2, name: 'Solar Array B', weight: 5, value: 45 },
  { id: 3, name: 'Star Tracker', weight: 3, value: 24 },
  { id: 4, name: 'Comms Transponder', weight: 4, value: 30 },
  { id: 5, name: 'Battery Cell', weight: 2, value: 14 },
];

export interface KnapsackDPResult {
  dp: number[][]; // (n+1) x (capacity+1)
  optimalValue: number;
  optimalWeight: number;
  chosenIds: number[];
}

export function solveKnapsackDP(
  items: KnapsackItem[],
  capacity: number
): KnapsackDPResult {
  const n = items.length;
  const W = Math.max(0, Math.floor(capacity));
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const { weight, value } = items[i - 1];
    for (let w = 0; w <= W; w++) {
      dp[i][w] = dp[i - 1][w];
      if (weight <= w) {
        dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weight] + value);
      }
    }
  }

  const chosenIds: number[] = [];
  let rem = W;
  let optimalWeight = 0;
  for (let i = n; i >= 1; i--) {
    if (dp[i][rem] !== dp[i - 1][rem]) {
      const item = items[i - 1];
      chosenIds.push(item.id);
      rem -= item.weight;
      optimalWeight += item.weight;
    }
  }
  chosenIds.reverse();

  return {
    dp,
    optimalValue: dp[n][W],
    optimalWeight,
    chosenIds,
  };
}

export function solveKnapsackGreedyByRatio(
  items: KnapsackItem[],
  capacity: number
): { chosenIds: number[]; totalValue: number; totalWeight: number } {
  const sorted = [...items].sort((a, b) => b.value / b.weight - a.value / a.weight);
  const chosenIds: number[] = [];
  let totalWeight = 0;
  let totalValue = 0;

  for (const item of sorted) {
    if (totalWeight + item.weight <= capacity) {
      chosenIds.push(item.id);
      totalWeight += item.weight;
      totalValue += item.value;
    }
  }
  return { chosenIds, totalValue, totalWeight };
}
