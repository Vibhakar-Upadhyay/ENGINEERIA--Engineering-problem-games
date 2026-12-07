import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  QueenCoord,
  findQueenConflicts,
  isValidNQueensSolution,
  solveNQueensBacktracking,
} from '@/engines/computer-science/nQueens';
import { Crown, RotateCcw, Sparkles } from 'lucide-react';

export const NQueensGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [size, setSize] = useState(8);
  const [queens, setQueens] = useState<QueenCoord[]>([]);

  const conflicts = useMemo(() => findQueenConflicts(queens), [queens]);
  const solver = useMemo(() => solveNQueensBacktracking(size), [size]);
  const solved = isValidNQueensSolution(size, queens);

  const toggleCell = (row: number, col: number) => {
    const exists = queens.some((q) => q.row === row && q.col === col);
    let next: QueenCoord[];
    if (exists) {
      next = queens.filter((q) => !(q.row === row && q.col === col));
      onLogEvent({
        action: `Remove Queen (${row + 1}, ${col + 1})`,
        detail: `${next.length} queens remaining.`,
        status: 'info',
      });
    } else {
      next = [...queens, { row, col }];
      const nextConflicts = findQueenConflicts(next);
      onLogEvent({
        action: `Place Queen (${row + 1}, ${col + 1})`,
        detail:
          nextConflicts.size > 0
            ? `Conflict detected across ${nextConflicts.size} queen(s)!`
            : `Conflict-free (${next.length}/${size} placed).`,
        status: nextConflicts.size > 0 ? 'invalid' : 'valid',
      });
    }
    setQueens(next);

    if (isValidNQueensSolution(size, next)) {
      onComplete({
        completed: true,
        score: 100,
        moves: next.length,
        optimalMoves: size,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Placed ${size} non-attacking queens on a ${size}×${size} chessboard!`,
        optimalComparison: `Backtracking solver visited ${solver.nodesVisited} nodes to locate a solution.`,
      });
    }
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3">
          <label className="text-xs text-amber-200 flex items-center gap-3">
            Board Size N×N: <strong className="font-mono">{size}×{size}</strong>
            <input
              type="range"
              min={4}
              max={10}
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setQueens([]);
              }}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-xs text-amber-300">
            Backtracker nodes: {solver.nodesVisited}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex gap-3">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Queens Placed: <strong className="text-cyan-400">{queens.length}/{size}</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Conflicts:{' '}
            <strong className={conflicts.size > 0 ? 'text-rose-400' : 'text-emerald-400'}>
              {conflicts.size}
            </strong>
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (solver.solution) setQueens(solver.solution);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-cyan-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Demonstrate Backtrack Solution
          </button>
          <button
            type="button"
            onClick={() => setQueens([])}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Chessboard */}
      <div className="w-full overflow-x-auto py-1 flex justify-center">
        <div
          className="grid gap-1 p-2 rounded-xl border border-lab-border bg-lab-panel w-fit"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: size }, (_, r) =>
            Array.from({ length: size }, (_, c) => {
              const hasQueen = queens.some((q) => q.row === r && q.col === c);
              const isConflict = conflicts.has(`${r},${c}`);
              const isAttacked = queens.some(
                (q) =>
                  q.row === r ||
                  q.col === c ||
                  Math.abs(q.row - r) === Math.abs(q.col - c)
              );
              const isDark = (r + c) % 2 === 1;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => toggleCell(r, c)}
                  aria-label={`Row ${r + 1} Column ${c + 1}${hasQueen ? ' Queen' : ''}`}
                  className={`h-8 w-8 sm:h-11 sm:w-11 shrink-0 rounded flex items-center justify-center border transition-colors ${
                    isConflict
                      ? 'bg-rose-500/35 border-rose-400 text-rose-200'
                      : hasQueen
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                      : xrayEnabled && isAttacked
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : isDark
                      ? 'bg-[#1E293B] border-[#334155] hover:border-[#1474E0]'
                      : 'bg-[#F8FAFC] border-[#CBD5E1] hover:border-[#1474E0]'
                  }`}
                >
                  {hasQueen && <Crown className="h-5 w-5" />}
                </button>
              );
            })
          )}
        </div>
      </div>

      {solved && (
        <button
          type="button"
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: queens.length,
              optimalMoves: size,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText: `Verified valid ${size}-Queens configuration with 0 conflicts.`,
            })
          }
          className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950"
        >
          Confirm Valid {size}-Queens Solution
        </button>
      )}

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          <span className="text-cyan-300 font-semibold">X-RAY Attacked Rays &amp; Backtracker:</span>{' '}
          Shaded squares show attacked rows, columns, and diagonals (r±c). Backtracking checks{' '}
          {solver.nodesVisited} nodes vs brute-force C({size * size}, {size}).
        </div>
      )}
    </div>
  );
};

export default NQueensGame;
