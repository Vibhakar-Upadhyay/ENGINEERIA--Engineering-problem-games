export interface MCState {
  mWest: number; // 0..3
  cWest: number; // 0..3
  boatSide: 'west' | 'east';
  moves: number;
  solved: boolean;
}

export function createMCState(): MCState {
  return { mWest: 3, cWest: 3, boatSide: 'west', moves: 0, solved: false };
}

export function isMCSafe(mWest: number, cWest: number): boolean {
  if (mWest < 0 || mWest > 3 || cWest < 0 || cWest > 3) return false;
  const mEast = 3 - mWest;
  const cEast = 3 - cWest;
  if (mWest > 0 && cWest > mWest) return false;
  if (mEast > 0 && cEast > mEast) return false;
  return true;
}

export function moveMC(
  state: MCState,
  mBoat: number,
  cBoat: number
): { state: MCState; error?: string } {
  const total = mBoat + cBoat;
  if (total < 1 || total > 2) {
    return { state, error: 'Boat must carry 1 or 2 passengers (cannot cross empty).' };
  }
  const dir = state.boatSide === 'west' ? -1 : 1;
  const nextMWest = state.mWest + dir * mBoat;
  const nextCWest = state.cWest + dir * cBoat;

  if (nextMWest < 0 || nextMWest > 3 || nextCWest < 0 || nextCWest > 3) {
    return { state, error: 'Not enough passengers on the active bank for that boat load.' };
  }
  if (!isMCSafe(nextMWest, nextCWest)) {
    return {
      state,
      error: 'Unsafe bank state: Cannibals would outnumber Missionaries!',
    };
  }

  const nextBoat = state.boatSide === 'west' ? 'east' : 'west';
  const solved = nextMWest === 0 && nextCWest === 0 && nextBoat === 'east';
  return {
    state: {
      mWest: nextMWest,
      cWest: nextCWest,
      boatSide: nextBoat,
      moves: state.moves + 1,
      solved,
    },
  };
}

const BOAT_OPTIONS: [number, number][] = [
  [2, 0],
  [0, 2],
  [1, 1],
  [1, 0],
  [0, 1],
];

export interface SearchTraceResult {
  algorithm: 'BFS' | 'DFS';
  path: { mWest: number; cWest: number; boatSide: 'west' | 'east'; mBoat: number; cBoat: number }[];
  visitedOrder: string[];
  nodesExpanded: number;
}

function stateKey(s: { mWest: number; cWest: number; boatSide: 'west' | 'east' }): string {
  return `(${s.mWest},${s.cWest},${s.boatSide[0].toUpperCase()})`;
}

export function solveMCWithSearch(algorithm: 'BFS' | 'DFS'): SearchTraceResult {
  const start = createMCState();
  const visited = new Set<string>([stateKey(start)]);
  const visitedOrder: string[] = [];

  type Node = {
    state: MCState;
    path: SearchTraceResult['path'];
  };

  const frontier: Node[] = [{ state: start, path: [] }];
  let nodesExpanded = 0;

  while (frontier.length > 0) {
    const cur = algorithm === 'BFS' ? frontier.shift()! : frontier.pop()!;
    nodesExpanded++;
    visitedOrder.push(stateKey(cur.state));

    if (cur.state.solved) {
      return {
        algorithm,
        path: cur.path,
        visitedOrder,
        nodesExpanded,
      };
    }

    const neighbors = algorithm === 'BFS' ? BOAT_OPTIONS : [...BOAT_OPTIONS].reverse();
    for (const [m, c] of neighbors) {
      const res = moveMC(cur.state, m, c);
      if (res.error) continue;
      const k = stateKey(res.state);
      if (visited.has(k)) continue;
      visited.add(k);
      frontier.push({
        state: res.state,
        path: [
          ...cur.path,
          {
            mWest: res.state.mWest,
            cWest: res.state.cWest,
            boatSide: res.state.boatSide,
            mBoat: m,
            cBoat: c,
          },
        ],
      });
    }
  }

  return { algorithm, path: [], visitedOrder, nodesExpanded };
}
