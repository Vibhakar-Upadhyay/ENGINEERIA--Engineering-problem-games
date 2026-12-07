export interface QueenCoord {
  row: number;
  col: number;
}

export function findQueenConflicts(queens: QueenCoord[]): Set<string> {
  const conflicted = new Set<string>();
  for (let i = 0; i < queens.length; i++) {
    for (let j = i + 1; j < queens.length; j++) {
      const a = queens[i];
      const b = queens[j];
      const sameRow = a.row === b.row;
      const sameCol = a.col === b.col;
      const sameDiag = Math.abs(a.row - b.row) === Math.abs(a.col - b.col);
      if (sameRow || sameCol || sameDiag) {
        conflicted.add(`${a.row},${a.col}`);
        conflicted.add(`${b.row},${b.col}`);
      }
    }
  }
  return conflicted;
}

export function isValidNQueensSolution(size: number, queens: QueenCoord[]): boolean {
  if (queens.length !== size) return false;
  for (const q of queens) {
    if (q.row < 0 || q.row >= size || q.col < 0 || q.col >= size) return false;
  }
  return findQueenConflicts(queens).size === 0;
}

export interface BacktrackStep {
  queens: QueenCoord[];
  note: string;
}

export function solveNQueensBacktracking(size: number): {
  solution: QueenCoord[] | null;
  nodesVisited: number;
  trace: BacktrackStep[];
} {
  const cols = new Set<number>();
  const diag1 = new Set<number>(); // r - c
  const diag2 = new Set<number>(); // r + c
  const current: QueenCoord[] = [];
  const trace: BacktrackStep[] = [];
  let nodesVisited = 0;
  let found: QueenCoord[] | null = null;

  const backtrack = (row: number): boolean => {
    if (row === size) {
      found = current.map((q) => ({ ...q }));
      trace.push({ queens: found, note: `Solved all ${size} rows!` });
      return true;
    }
    for (let col = 0; col < size; col++) {
      nodesVisited++;
      if (cols.has(col) || diag1.has(row - col) || diag2.has(row + col)) {
        continue;
      }
      cols.add(col);
      diag1.add(row - col);
      diag2.add(row + col);
      current.push({ row, col });
      if (trace.length < 80) {
        trace.push({
          queens: current.map((q) => ({ ...q })),
          note: `Place queen at (${row + 1}, ${col + 1})`,
        });
      }
      if (backtrack(row + 1)) return true;
      current.pop();
      cols.delete(col);
      diag1.delete(row - col);
      diag2.delete(row + col);
    }
    return false;
  };

  backtrack(0);
  return { solution: found, nodesVisited, trace };
}
