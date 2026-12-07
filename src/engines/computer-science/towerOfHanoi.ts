export interface HanoiState {
  diskCount: number;
  pegs: [number[], number[], number[]]; // bottom to top; 1 is smallest, N is largest
  moves: number;
  optimalMoves: number;
  solved: boolean;
}

export function createHanoiState(diskCount = 4): HanoiState {
  const n = Math.max(3, Math.min(7, Math.floor(diskCount)));
  const initialPeg = Array.from({ length: n }, (_, i) => n - i); // [N, N-1, ..., 1]
  return {
    diskCount: n,
    pegs: [initialPeg, [], []],
    moves: 0,
    optimalMoves: Math.pow(2, n) - 1,
    solved: false,
  };
}

export function moveHanoiDisk(
  state: HanoiState,
  fromPeg: 0 | 1 | 2,
  toPeg: 0 | 1 | 2
): { state: HanoiState; movedDisk?: number; error?: string } {
  if (fromPeg === toPeg) {
    return { state, error: 'Source and destination pegs must differ.' };
  }
  const source = state.pegs[fromPeg];
  const dest = state.pegs[toPeg];
  if (source.length === 0) {
    return { state, error: `Peg ${fromPeg + 1} has no disk to move.` };
  }
  const movingDisk = source[source.length - 1];
  const destTop = dest.length > 0 ? dest[dest.length - 1] : Infinity;
  if (movingDisk > destTop) {
    return {
      state,
      error: `Rule violation: Cannot place larger Disk ${movingDisk} atop smaller Disk ${destTop}.`,
    };
  }

  const nextPegs: [number[], number[], number[]] = [
    [...state.pegs[0]],
    [...state.pegs[1]],
    [...state.pegs[2]],
  ];
  nextPegs[fromPeg].pop();
  nextPegs[toPeg].push(movingDisk);

  const solved = nextPegs[2].length === state.diskCount;
  return {
    state: {
      ...state,
      pegs: nextPegs,
      moves: state.moves + 1,
      solved,
    },
    movedDisk: movingDisk,
  };
}

export function generateHanoiSolution(
  n: number,
  from: 0 | 1 | 2 = 0,
  to: 0 | 1 | 2 = 2,
  aux: 0 | 1 | 2 = 1
): { from: 0 | 1 | 2; to: 0 | 1 | 2; disk: number }[] {
  if (n <= 0) return [];
  if (n === 1) return [{ from, to, disk: 1 }];
  return [
    ...generateHanoiSolution(n - 1, from, aux, to),
    { from, to, disk: n },
    ...generateHanoiSolution(n - 1, aux, to, from),
  ];
}
