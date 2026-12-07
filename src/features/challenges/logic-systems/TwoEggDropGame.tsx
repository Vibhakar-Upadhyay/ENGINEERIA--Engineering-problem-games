import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  computeMinimaxDP,
  createEggDropState,
  dropEggAtFloor,
  getOptimalTwoEggStepSequence,
} from '@/engines/logic-systems/twoEggDrop';
import { Egg, ShieldAlert, CheckCircle2, RotateCcw } from 'lucide-react';

export const TwoEggDropGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  reverseMode,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [floors, setFloors] = useState(100);
  const [state, setState] = useState(() => createEggDropState(100));
  const [selectedFloor, setSelectedFloor] = useState(14);
  const [reverseGuess, setReverseGuess] = useState('14');
  const [message, setMessage] = useState<string>('Select a floor and drop Egg #1.');

  useEffect(() => {
    setState(createEggDropState(floors));
    setSelectedFloor(Math.min(floors, computeMinimaxDP(2, floors).dp[2][floors]));
    setMessage(`New ${floors}-floor tower initialized. Minimize worst-case drops.`);
  }, [floors, customMode]);

  const optimalSeq = getOptimalTwoEggStepSequence(state.floors);

  const handleDrop = (floor: number) => {
    const res = dropEggAtFloor(state, floor);
    if (res.error) {
      setMessage(res.error);
      return;
    }

    const prevOptimalStep =
      state.history.length === 0 && floor > state.optimalWorstCase && state.eggsRemaining === 2;

    onLogEvent({
      action: `Drop from Floor ${floor}`,
      detail: res.broke
        ? `Egg BROKE at floor ${floor}. Safe ceiling ≤ ${floor - 1}.`
        : `Egg SURVIVED floor ${floor}. Safe floor ≥ ${floor}.`,
      status: res.broke && state.eggsRemaining === 2 && floor > state.optimalWorstCase
        ? 'suboptimal'
        : prevOptimalStep
        ? 'suboptimal'
        : 'valid',
      stateSnapshot: {
        floor,
        broke: res.broke,
        eggsLeft: res.state.eggsRemaining,
        range: `[${res.state.knownSafeMax}, ${res.state.knownBreakMin - 1}]`,
      },
    });

    setState(res.state);

    if (res.state.solved) {
      const drops = res.state.history.length;
      const score =
        drops <= res.state.optimalWorstCase
          ? 100
          : Math.max(55, 100 - (drops - res.state.optimalWorstCase) * 4);
      setMessage(
        `Critical floor pinned at ${res.state.knownSafeMax} in ${drops} drops!`
      );
      onComplete({
        completed: true,
        score,
        moves: drops,
        optimalMoves: res.state.optimalWorstCase,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Identified exact break threshold F = ${res.state.knownSafeMax} (breaks at ${res.state.knownBreakMin}) using ${drops} drops.`,
        optimalComparison: `Guaranteed minimax bound for ${res.state.floors} floors with 2 eggs is ${res.state.optimalWorstCase} drops.`,
      });
    } else if (res.state.failed) {
      setMessage(
        `Both eggs shattered before pinning the exact threshold (narrowed to [${res.state.knownSafeMax}, ${res.state.knownBreakMin - 1}]). Reset to retry!`
      );
      onLogEvent({
        action: 'Experiment Failed',
        detail: 'Ran out of eggs before isolating a single floor.',
        status: 'invalid',
      });
    } else {
      setMessage(
        res.broke
          ? `CRACK! Egg #1 broke at Floor ${floor}. Only 1 egg left — search linearly from Floor ${res.state.knownSafeMax + 1}.`
          : `Survived Floor ${floor}. Known safe range ≥ ${floor}.`
      );
    }
  };

  const handleReverseCheck = () => {
    const val = Number(reverseGuess);
    const { dp } = computeMinimaxDP(2, state.floors);
    const expected = dp[2][state.floors];
    const ok = val === expected;
    onLogEvent({
      action: 'Reverse Minimax Audit',
      detail: `Submitted initial step ${val} for ${state.floors} floors (expected ${expected}).`,
      status: ok ? 'valid' : 'invalid',
    });
    if (ok) {
      onComplete({
        completed: true,
        score: 100,
        moves: 1,
        optimalMoves: 1,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Reconstructed minimax first-drop floor ${expected} for ${state.floors} floors (${expected}×${expected + 1}/2 = ${(expected * (expected + 1)) / 2} ≥ ${state.floors}).`,
      });
    } else {
      setMessage(
        `If you start at floor ${val} on ${state.floors} floors, breaking on drop 1 leaves ${val - 1} linear checks (${val} worst case), or surviving may require > ${val} total drops. Recompute D(D+1)/2 ≥ ${state.floors}.`
      );
    }
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <label className="text-xs font-medium text-amber-200 flex items-center gap-3">
            Building Height (Floors): <strong className="font-mono">{floors}</strong>
            <input
              type="range"
              min={20}
              max={150}
              step={5}
              value={floors}
              onChange={(e) => setFloors(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
          <span className="text-xs font-mono text-amber-300">
            Minimax Worst-Case Bound: {state.optimalWorstCase} drops
          </span>
        </div>
      )}

      {reverseMode ? (
        <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-purple-300">
            Reverse Engineering Mode: Reconstruct the Optimal First Drop
          </h3>
          <p className="text-xs text-lab-muted">
            Given a {state.floors}-floor tower and 2 eggs, what exact starting floor minimizes the
            worst-case total drops?
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="number"
              min={1}
              max={state.floors}
              value={reverseGuess}
              onChange={(e) => setReverseGuess(e.target.value)}
              className="w-28 rounded-lg border border-lab-border bg-lab-panel px-3 py-2 font-mono text-sm text-lab-text"
            />
            <button
              type="button"
              onClick={handleReverseCheck}
              className="rounded-lg bg-purple-500 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-400"
            >
              Verify Minimax Floor
            </button>
          </div>
        </div>
      ) : null}

      {/* Telemetry Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-[11px] font-mono text-lab-muted">EGGS LEFT</div>
          <div className="mt-1 flex items-center gap-1.5 text-lg font-bold font-mono text-amber-400">
            <Egg className="h-4 w-4" />
            {state.eggsRemaining} / 2
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-[11px] font-mono text-lab-muted">DROPS USED</div>
          <div className="mt-1 text-lg font-bold font-mono text-lab-text">
            {state.history.length}
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-[11px] font-mono text-lab-muted">CANDIDATE RANGE</div>
          <div className="mt-1 text-lg font-bold font-mono text-cyan-400">
            [{state.knownSafeMax}, {state.knownBreakMin - 1}]
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-[11px] font-mono text-lab-muted">MINIMAX BOUND</div>
          <div className="mt-1 text-lg font-bold font-mono text-emerald-400">
            ≤ {state.optimalWorstCase}
          </div>
        </div>
      </div>

      {/* Status Message */}
      <div
        role="status"
        className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${
          state.failed
            ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            : state.solved
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
            : 'border-lab-border bg-lab-panel text-lab-text'
        }`}
      >
        <span className="flex items-center gap-2">
          {state.failed ? (
            <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
          ) : state.solved ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          ) : null}
          {message}
        </span>
        <button
          type="button"
          onClick={() => {
            setState(createEggDropState(floors));
            setMessage(`Tower reset (${floors} floors, new hidden break floor).`);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-surface px-2.5 py-1 text-xs text-lab-muted hover:text-lab-text"
        >
          <RotateCcw className="h-3 w-3" />
          New Tower
        </button>
      </div>

      {/* Floor Selector + Building Schematic */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 rounded-xl border border-lab-border bg-lab-panel p-4 space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-lab-muted">Target Drop Floor</span>
              <span className="text-cyan-400 font-bold">Floor {selectedFloor}</span>
            </div>
            <input
              type="range"
              aria-label="Drop floor selector"
              min={Math.max(1, state.knownSafeMax + 1)}
              max={Math.min(state.floors, state.knownBreakMin - 1)}
              value={Math.max(
                Math.max(1, state.knownSafeMax + 1),
                Math.min(Math.min(state.floors, state.knownBreakMin - 1), selectedFloor)
              )}
              onChange={(e) => setSelectedFloor(Number(e.target.value))}
              disabled={state.solved || state.failed}
              className="w-full accent-cyan-400"
            />
          </div>

          <button
            type="button"
            disabled={state.solved || state.failed}
            onClick={() =>
              handleDrop(
                Math.max(
                  Math.max(1, state.knownSafeMax + 1),
                  Math.min(Math.min(state.floors, state.knownBreakMin - 1), selectedFloor)
                )
              )
            }
            className="w-full rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
          >
            Drop Egg at Floor{' '}
            {Math.max(
              Math.max(1, state.knownSafeMax + 1),
              Math.min(Math.min(state.floors, state.knownBreakMin - 1), selectedFloor)
            )}
          </button>

          {state.history.length > 0 && (
            <div className="space-y-1.5 max-h-40 overflow-y-auto pt-1">
              <div className="text-[11px] font-mono uppercase text-lab-muted">Drop Log</div>
              {state.history.map((h) => (
                <div
                  key={h.attempt}
                  className="flex items-center justify-between rounded bg-lab-bg px-2.5 py-1 text-xs font-mono"
                >
                  <span>
                    #{h.attempt}: Floor {h.floor}
                  </span>
                  <span className={h.broke ? 'text-rose-400' : 'text-emerald-400'}>
                    {h.broke ? 'BROKE' : 'SURVIVED'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Visual Tower Map */}
        <div className="md:col-span-7 rounded-xl border border-lab-border bg-lab-panel p-4">
          <div className="flex items-center justify-between text-xs font-mono text-lab-muted mb-2">
            <span>Tower Schematic (Floors 1–{state.floors})</span>
            <span>Click a band to select</span>
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-1">
            {Array.from({ length: state.floors }, (_, i) => i + 1).map((f) => {
              const tested = state.history.find((h) => h.floor === f);
              const isEliminatedSafe = f <= state.knownSafeMax;
              const isEliminatedBreak = f >= state.knownBreakMin;
              const isOptimalMark = xrayEnabled && optimalSeq.includes(f);

              let cls = 'bg-lab-bg border-lab-border/70 text-lab-muted hover:border-cyan-400';
              if (tested?.broke) {
                cls = 'bg-rose-500/25 border-rose-500 text-rose-300 font-bold';
              } else if (tested && !tested.broke) {
                cls = 'bg-emerald-500/25 border-emerald-500 text-emerald-300 font-bold';
              } else if (isEliminatedSafe) {
                cls = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500/70';
              } else if (isEliminatedBreak) {
                cls = 'bg-rose-500/10 border-rose-500/20 text-rose-500/60';
              }

              return (
                <button
                  key={f}
                  type="button"
                  disabled={state.solved || state.failed || isEliminatedSafe || isEliminatedBreak}
                  onClick={() => setSelectedFloor(f)}
                  className={`relative rounded border min-h-[36px] sm:min-h-0 py-1.5 sm:py-1 text-xs sm:text-[10px] font-mono transition-colors ${cls} ${
                    selectedFloor === f ? 'ring-2 ring-cyan-400' : ''
                  }`}
                >
                  {f}
                  {isOptimalMark && (
                    <span
                      title="Optimal minimax jump floor"
                      className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs space-y-2">
          <div className="font-semibold text-cyan-300 font-mono">
            X-RAY: Triangular Minimax Step Schedule (D = {state.optimalWorstCase})
          </div>
          <p className="text-lab-muted">
            Optimal jump sequence if egg #1 survives:{' '}
            <span className="font-mono text-lab-text">{optimalSeq.join(' → ')}</span>. Each interval
            shrinks by 1 floor so worst-case total drops (jumps + linear fallback) never exceeds{' '}
            {state.optimalWorstCase}.
          </p>
        </div>
      )}
    </div>
  );
};

export default TwoEggDropGame;
