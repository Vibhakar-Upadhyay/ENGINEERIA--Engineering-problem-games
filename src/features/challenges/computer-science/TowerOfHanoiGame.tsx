import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  createHanoiState,
  generateHanoiSolution,
  moveHanoiDisk,
} from '@/engines/computer-science/towerOfHanoi';
import { RotateCcw } from 'lucide-react';

export const TowerOfHanoiGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [diskCount, setDiskCount] = useState(4);
  const [state, setState] = useState(() => createHanoiState(4));
  const [selectedPeg, setSelectedPeg] = useState<0 | 1 | 2 | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePegClick = (pegIdx: 0 | 1 | 2) => {
    setError(null);
    if (state.solved) return;

    if (selectedPeg === null) {
      if (state.pegs[pegIdx].length === 0) {
        setError(`Peg ${pegIdx + 1} is empty.`);
        return;
      }
      setSelectedPeg(pegIdx);
      return;
    }

    if (selectedPeg === pegIdx) {
      setSelectedPeg(null);
      return;
    }

    const res = moveHanoiDisk(state, selectedPeg, pegIdx);
    setSelectedPeg(null);
    if (res.error) {
      setError(res.error);
      onLogEvent({
        action: `Invalid Move Peg ${selectedPeg + 1} → Peg ${pegIdx + 1}`,
        detail: res.error,
        status: 'invalid',
      });
      return;
    }

    setState(res.state);
    onLogEvent({
      action: `Move Disk ${res.movedDisk}: Peg ${selectedPeg + 1} → Peg ${pegIdx + 1}`,
      detail: `Move #${res.state.moves}`,
      status: res.state.moves > res.state.optimalMoves ? 'suboptimal' : 'valid',
    });

    if (res.state.solved) {
      const diff = res.state.moves - res.state.optimalMoves;
      const score = diff === 0 ? 100 : Math.max(60, 100 - diff * 3);
      onComplete({
        completed: true,
        score,
        moves: res.state.moves,
        optimalMoves: res.state.optimalMoves,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Transferred all ${res.state.diskCount} disks to Peg 3 in ${res.state.moves} moves.`,
        optimalComparison: `Exact minimum 2^${res.state.diskCount} - 1 = ${res.state.optimalMoves} moves.`,
      });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1') handlePegClick(0);
      if (e.key === '2') handlePegClick(1);
      if (e.key === '3') handlePegClick(2);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const optimalPlan = generateHanoiSolution(state.diskCount);

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3">
          <label className="text-xs text-amber-200 flex items-center gap-3">
            Disk Count N: <strong className="font-mono">{diskCount}</strong>
            <input
              type="range"
              min={3}
              max={7}
              value={diskCount}
              onChange={(e) => {
                const n = Number(e.target.value);
                setDiskCount(n);
                setState(createHanoiState(n));
                setSelectedPeg(null);
              }}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-xs text-amber-300">
            2^{diskCount} - 1 = {Math.pow(2, diskCount) - 1} moves
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex gap-3">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Moves: <strong className="text-cyan-400">{state.moves}</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Optimal (2^{state.diskCount}-1):{' '}
            <strong className="text-emerald-400">{state.optimalMoves}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setState(createHanoiState(diskCount));
            setSelectedPeg(null);
            setError(null);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-muted hover:text-lab-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Tower
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Three Pegs */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {([0, 1, 2] as const).map((pegIdx) => {
          const disks = state.pegs[pegIdx];
          const isSel = selectedPeg === pegIdx;
          return (
            <button
              key={pegIdx}
              type="button"
              onClick={() => handlePegClick(pegIdx)}
              aria-label={`Peg ${pegIdx + 1} (keyboard ${pegIdx + 1})`}
              className={`rounded-xl border p-2 sm:p-4 h-48 sm:h-60 flex flex-col justify-end items-center relative transition-colors ${
                isSel
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-lab-border bg-lab-panel hover:border-cyan-500/40'
              }`}
            >
              <div className="absolute top-2 left-2 sm:top-3 sm:left-3 text-[10px] sm:text-[11px] font-mono text-lab-muted">
                Peg {pegIdx + 1} <span className="hidden sm:inline">[{pegIdx + 1}]</span>
              </div>
              {/* Vertical rod */}
              <div className="absolute bottom-8 top-10 w-1.5 rounded bg-slate-600/60" />

              <div className="relative z-10 w-full flex flex-col-reverse items-center gap-1 mb-4">
                {disks.map((d, i) => {
                  const isTop = i === disks.length - 1;
                  const widthPct = 28 + (d / state.diskCount) * 66;
                  return (
                    <div
                      key={d}
                      style={{ width: `${widthPct}%` }}
                      className={`h-6 rounded-md border text-[11px] font-mono font-bold flex items-center justify-center transition-transform ${
                        isSel && isTop
                          ? '-translate-y-2 bg-cyan-400 text-slate-950 border-cyan-200'
                          : 'bg-cyan-600/40 text-cyan-100 border-cyan-400/50'
                      }`}
                    >
                      D{d}
                    </div>
                  );
                })}
              </div>

              <div className="h-2 w-full rounded bg-slate-600/70" />
            </button>
          );
        })}
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono space-y-1">
          <div className="text-cyan-300 font-semibold">
            X-RAY Recursive Call Decomposition T({state.diskCount}) = 2·T({state.diskCount - 1}) + 1
          </div>
          <div className="text-lab-muted max-h-24 overflow-y-auto">
            Optimal sequence ({optimalPlan.length} steps):{' '}
            {optimalPlan
              .slice(0, 16)
              .map((m) => `D${m.disk}:${m.from + 1}→${m.to + 1}`)
              .join(' · ')}
            {optimalPlan.length > 16 ? ' ...' : ''}
          </div>
        </div>
      )}
    </div>
  );
};

export default TowerOfHanoiGame;
