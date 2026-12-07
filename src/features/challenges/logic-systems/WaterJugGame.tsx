import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  JugOpType,
  createWaterJugState,
  executeJugOperation,
  isWaterJugSolvable,
  solveWaterJugBFS,
} from '@/engines/logic-systems/waterJug';
import { Droplets, RotateCcw } from 'lucide-react';

export const WaterJugGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [capA, setCapA] = useState(3);
  const [capB, setCapB] = useState(5);
  const [target, setTarget] = useState(4);
  const [state, setState] = useState(() => createWaterJugState(3, 5, 4));
  const [error, setError] = useState<string | null>(null);

  const bfsSolution = useMemo(
    () => solveWaterJugBFS(state.capA, state.capB, state.target),
    [state.capA, state.capB, state.target]
  );

  const applyCustom = (nextA: number, nextB: number, nextT: number) => {
    setCapA(nextA);
    setCapB(nextB);
    setTarget(nextT);
    setState(createWaterJugState(nextA, nextB, nextT));
    setError(
      isWaterJugSolvable(nextA, nextB, nextT)
        ? null
        : `Target ${nextT}L is unreachable: gcd(${nextA},${nextB}) does not divide ${nextT}.`
    );
  };

  const handleOp = (op: JugOpType) => {
    const res = executeJugOperation(state, op);
    if (res.error) {
      setError(res.error);
      onLogEvent({ action: res.label, detail: res.error, status: 'invalid' });
      return;
    }
    setError(null);
    setState(res.state);
    onLogEvent({
      action: res.label,
      detail: `State → (${res.state.a}L, ${res.state.b}L)`,
      status: 'valid',
      stateSnapshot: { a: res.state.a, b: res.state.b },
    });

    if (res.state.solved) {
      const opt = res.state.optimalSteps ?? res.state.moves;
      const score =
        res.state.moves <= opt ? 100 : Math.max(60, 100 - (res.state.moves - opt) * 6);
      onComplete({
        completed: true,
        score,
        moves: res.state.moves,
        optimalMoves: opt,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Measured exact ${res.state.target}L in ${res.state.moves} operations!`,
        optimalComparison: `BFS shortest sequence takes ${opt} steps.`,
      });
    }
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-amber-200">Jug A Capacity ({capA}L)</span>
            <input
              type="range"
              min={2}
              max={12}
              value={capA}
              onChange={(e) => applyCustom(Number(e.target.value), capB, Math.min(target, Math.max(Number(e.target.value), capB)))}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-amber-200">Jug B Capacity ({capB}L)</span>
            <input
              type="range"
              min={2}
              max={15}
              value={capB}
              onChange={(e) => applyCustom(capA, Number(e.target.value), Math.min(target, Math.max(capA, Number(e.target.value))))}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-amber-200">Target ({target}L)</span>
            <input
              type="range"
              min={1}
              max={Math.max(capA, capB)}
              value={target}
              onChange={(e) => applyCustom(capA, capB, Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex gap-3">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Target: <strong className="text-emerald-400">{state.target}L</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Moves: <strong className="text-cyan-400">{state.moves}</strong>
            {state.optimalSteps !== null ? ` (BFS Optimal: ${state.optimalSteps})` : ''}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setState(createWaterJugState(capA, capB, target));
            setError(null);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-xs text-lab-muted hover:text-lab-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Empty Both
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[
          { label: `Jug A (${state.capA}L)`, val: state.a, cap: state.capA, fill: 'fillA' as const, empty: 'emptyA' as const, pour: 'pourAtoB' as const, pourLabel: 'Pour A → B' },
          { label: `Jug B (${state.capB}L)`, val: state.b, cap: state.capB, fill: 'fillB' as const, empty: 'emptyB' as const, pour: 'pourBtoA' as const, pourLabel: 'Pour B → A' },
        ].map((jug) => (
          <div
            key={jug.label}
            className="rounded-xl border border-lab-border bg-lab-panel p-5 flex flex-col items-center gap-4"
          >
            <div className="text-sm font-semibold text-lab-text flex items-center gap-2">
              <Droplets className="h-4 w-4 text-cyan-400" />
              {jug.label}
            </div>
            <div className="relative h-44 w-28 rounded-b-2xl border-2 border-t-0 border-cyan-400/50 bg-lab-bg overflow-hidden flex items-end">
              <div
                className="w-full bg-cyan-500/50 border-t-2 border-cyan-300 transition-all duration-300"
                style={{ height: `${(jug.val / jug.cap) * 100}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-mono text-lg font-bold text-white drop-shadow">
                {jug.val}L
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 w-full">
              <button
                type="button"
                disabled={state.solved}
                onClick={() => handleOp(jug.fill)}
                className="rounded-lg border border-lab-border bg-lab-surface py-1.5 text-xs font-medium text-lab-text hover:border-cyan-400 disabled:opacity-40"
              >
                Fill
              </button>
              <button
                type="button"
                disabled={state.solved}
                onClick={() => handleOp(jug.pour)}
                className="rounded-lg bg-cyan-500/20 border border-cyan-500/40 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/30 disabled:opacity-40"
              >
                {jug.pourLabel}
              </button>
              <button
                type="button"
                disabled={state.solved}
                onClick={() => handleOp(jug.empty)}
                className="rounded-lg border border-lab-border bg-lab-surface py-1.5 text-xs font-medium text-lab-muted hover:text-lab-text disabled:opacity-40"
              >
                Empty
              </button>
            </div>
          </div>
        ))}
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs space-y-1.5 font-mono">
          <div className="text-cyan-300 font-semibold">
            X-RAY BFS Optimal Path ({bfsSolution ? `${bfsSolution.length} steps` : 'Unreachable'})
          </div>
          {bfsSolution && (
            <div className="text-lab-muted">
              (0,0) →{' '}
              {bfsSolution.map((s) => `${s.label} (${s.a},${s.b})`).join(' → ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WaterJugGame;
