export type BankSide = 'west' | 'east';

export interface BridgePerson {
  id: number;
  label: string;
  time: number;
  side: BankSide;
}

export interface BridgeState {
  people: BridgePerson[];
  torchSide: BankSide;
  totalTime: number;
  optimalTime: number;
  moves: number;
  solved: boolean;
}

/**
 * Exact Dijkstra shortest-path solver for arbitrary positive crossing times (up to 6 people).
 */
export function solveOptimalBridgeTime(times: number[]): number {
  const n = times.length;
  if (n === 0) return 0;
  if (n === 1) return times[0];

  const fullMask = (1 << n) - 1;
  // State key: (westMask << 1) | torchIsWest (1 = west, 0 = east)
  const totalStates = 1 << (n + 1);
  const dist = new Float64Array(totalStates).fill(Infinity);
  const visited = new Uint8Array(totalStates);

  const startKey = (fullMask << 1) | 1;
  const goalKey = (0 << 1) | 0;
  dist[startKey] = 0;

  while (true) {
    let bestKey = -1;
    let bestDist = Infinity;
    for (let k = 0; k < totalStates; k++) {
      if (!visited[k] && dist[k] < bestDist) {
        bestDist = dist[k];
        bestKey = k;
      }
    }
    if (bestKey === -1 || bestKey === goalKey) break;
    visited[bestKey] = 1;

    const westMask = bestKey >> 1;
    const torchWest = (bestKey & 1) === 1;

    if (torchWest) {
      // Pick 1 or 2 people currently on west
      const indices: number[] = [];
      for (let i = 0; i < n; i++) {
        if (westMask & (1 << i)) indices.push(i);
      }
      for (let i = 0; i < indices.length; i++) {
        const a = indices[i];
        const next1 = ((westMask ^ (1 << a)) << 1) | 0;
        if (bestDist + times[a] < dist[next1]) dist[next1] = bestDist + times[a];
        for (let j = i + 1; j < indices.length; j++) {
          const b = indices[j];
          const cost = Math.max(times[a], times[b]);
          const next2 = ((westMask ^ (1 << a) ^ (1 << b)) << 1) | 0;
          if (bestDist + cost < dist[next2]) dist[next2] = bestDist + cost;
        }
      }
    } else {
      // Pick 1 or 2 people currently on east (not in westMask)
      const indices: number[] = [];
      for (let i = 0; i < n; i++) {
        if (!(westMask & (1 << i))) indices.push(i);
      }
      for (let i = 0; i < indices.length; i++) {
        const a = indices[i];
        const next1 = ((westMask | (1 << a)) << 1) | 1;
        if (bestDist + times[a] < dist[next1]) dist[next1] = bestDist + times[a];
        for (let j = i + 1; j < indices.length; j++) {
          const b = indices[j];
          const cost = Math.max(times[a], times[b]);
          const next2 = ((westMask | (1 << a) | (1 << b)) << 1) | 1;
          if (bestDist + cost < dist[next2]) dist[next2] = bestDist + cost;
        }
      }
    }
  }

  return dist[goalKey];
}

export function createBridgeState(times: number[] = [1, 2, 5, 10]): BridgeState {
  const clean = times.map((t) => Math.max(1, Math.round(t))).slice(0, 6);
  const optimalTime = solveOptimalBridgeTime(clean);
  return {
    people: clean.map((t, idx) => ({
      id: idx,
      label: `Eng-${String.fromCharCode(65 + idx)} (${t}m)`,
      time: t,
      side: 'west',
    })),
    torchSide: 'west',
    totalTime: 0,
    optimalTime,
    moves: 0,
    solved: false,
  };
}

export function crossBridge(
  state: BridgeState,
  personIds: number[]
): { state: BridgeState; cost: number; error?: string } {
  if (personIds.length < 1 || personIds.length > 2) {
    return { state, cost: 0, error: 'Select 1 or 2 people to cross with the torch.' };
  }
  const uniqueIds = Array.from(new Set(personIds));
  const selected = uniqueIds
    .map((id) => state.people.find((p) => p.id === id))
    .filter((p): p is BridgePerson => Boolean(p));

  if (selected.length !== uniqueIds.length) {
    return { state, cost: 0, error: 'Invalid person selected.' };
  }
  if (selected.some((p) => p.side !== state.torchSide)) {
    return {
      state,
      cost: 0,
      error: `Everyone crossing must start on the ${state.torchSide.toUpperCase()} bank where the torch is.`,
    };
  }

  const nextSide: BankSide = state.torchSide === 'west' ? 'east' : 'west';
  const cost = Math.max(...selected.map((p) => p.time));
  const nextPeople = state.people.map((p) =>
    uniqueIds.includes(p.id) ? { ...p, side: nextSide } : p
  );
  const solved = nextPeople.every((p) => p.side === 'east');

  return {
    state: {
      ...state,
      people: nextPeople,
      torchSide: nextSide,
      totalTime: state.totalTime + cost,
      moves: state.moves + 1,
      solved,
    },
    cost,
  };
}
