import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  AllocationStrategy,
  createDiningState,
  stepDiningSimulation,
} from '@/engines/computer-science/diningPhilosophers';
import { AlertOctagon, Pause, Play, RotateCcw, StepForward } from 'lucide-react';

export const DiningPhilosophersGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [strategy, setStrategy] = useState<AllocationStrategy>('naive');
  const [state, setState] = useState(() => createDiningState('naive'));
  const [running, setRunning] = useState(false);
  const [sawDeadlock, setSawDeadlock] = useState(false);

  useEffect(() => {
    if (!running || state.deadlocked) return;
    const timer = setInterval(() => {
      setState((prev) => stepDiningSimulation(prev, prev.strategy === 'naive'));
    }, 550);
    return () => clearInterval(timer);
  }, [running, state.deadlocked]);

  useEffect(() => {
    if (state.deadlocked && !sawDeadlock) {
      setSawDeadlock(true);
      setRunning(false);
      onLogEvent({
        action: 'Deadlock Detected',
        detail: 'All 5 philosophers hold 1 left fork and wait indefinitely for their right fork.',
        status: 'invalid',
        stateSnapshot: { tick: state.tick, strategy: state.strategy },
      });
    }
  }, [state.deadlocked, state.tick, state.strategy, sawDeadlock, onLogEvent]);

  const switchStrategy = (nextStrat: AllocationStrategy) => {
    setRunning(false);
    setStrategy(nextStrat);
    setState(createDiningState(nextStrat));
    onLogEvent({
      action: `Switch Strategy → ${nextStrat.toUpperCase()}`,
      detail: 'Reset table with new fork acquisition protocol.',
      status: 'info',
    });
  };

  const totalMeals = state.philosophers.reduce((s, p) => s + p.eatCount, 0);
  const canComplete = state.strategy !== 'naive' && !state.deadlocked && totalMeals >= 15;

  const statusColor = (status: string) => {
    switch (status) {
      case 'eating':
        return 'border-emerald-400 bg-emerald-500/20 text-emerald-300';
      case 'blocked':
        return 'border-rose-400 bg-rose-500/20 text-rose-300';
      case 'waiting':
        return 'border-amber-400 bg-amber-500/20 text-amber-300';
      default:
        return 'border-lab-border bg-lab-panel text-lab-muted';
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'naive', label: 'Naive (Left→Right)' },
              { id: 'hierarchy', label: 'Resource Hierarchy' },
              { id: 'arbitrator', label: 'Waiter Arbitrator' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => switchStrategy(s.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                strategy === s.id
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                  : 'border-lab-border bg-lab-panel text-lab-muted hover:text-lab-text'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            disabled={state.deadlocked}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-40"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Run'}
          </button>
          <button
            type="button"
            disabled={state.deadlocked}
            onClick={() =>
              setState((prev) => stepDiningSimulation(prev, prev.strategy === 'naive'))
            }
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-2.5 py-1.5 text-xs text-lab-text disabled:opacity-40"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setState(createDiningState(strategy));
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-2.5 py-1.5 text-xs text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {state.deadlocked && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
          <AlertOctagon className="h-4 w-4 text-rose-400 shrink-0" />
          <span>
            <strong>DEADLOCK TRIGGERED at Tick {state.tick}!</strong> Every philosopher holds their
            left fork and is permanently blocked waiting for their right fork. Switch to{' '}
            <em>Resource Hierarchy</em> or <em>Waiter Arbitrator</em> to break circular wait!
          </span>
        </div>
      )}

      {/* Circular Table Schematic + Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 flex justify-center">
          <svg viewBox="0 0 260 260" className="w-64 h-64" aria-label="Dining philosophers table">
            {/* Wooden Round Table */}
            <circle cx="130" cy="130" r="56" fill="#D99B52" stroke="#8B5A2B" strokeWidth="4" />
            <circle cx="130" cy="130" r="46" fill="#FDE68A" opacity="0.25" />
            <text x="130" y="126" textAnchor="middle" fill="#18223D" fontSize="10" fontWeight="bold" fontFamily="monospace">
              Tick {state.tick}
            </text>
            <text x="130" y="142" textAnchor="middle" fill="#1474E0" fontSize="10" fontWeight="bold" fontFamily="monospace">
              Meals: {totalMeals}
            </text>

            {state.philosophers.map((p, i) => {
              const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
              const px = 130 + Math.cos(angle) * 92;
              const py = 130 + Math.sin(angle) * 92;
              const forkAngle = angle - Math.PI / 5;
              const fx = 130 + Math.cos(forkAngle) * 66;
              const fy = 130 + Math.sin(forkAngle) * 66;
              const owner = state.forksOwner[i];
              const ringColor =
                p.status === 'eating'
                  ? '#53CE17'
                  : p.status === 'blocked'
                  ? '#E11D48'
                  : p.status === 'waiting'
                  ? '#FAC602'
                  : '#1474E0';

              return (
                <g key={p.id}>
                  {/* Fork Marker */}
                  <circle
                    cx={fx}
                    cy={fy}
                    r="8"
                    fill={owner === null ? '#FFFFFF' : '#FAC602'}
                    stroke="#18223D"
                    strokeWidth="1.5"
                  />
                  <text x={fx} y={fy + 3} textAnchor="middle" fill="#18223D" fontSize="7.5" fontWeight="bold" fontFamily="monospace">
                    F{i}
                  </text>

                  {/* Cute Cartoon Philosopher Avatar */}
                  <circle cx={px} cy={py} r="23" fill={ringColor} stroke="#18223D" strokeWidth="2.2" />
                  <circle cx={px} cy={py - 1} r="13.5" fill="#FDE68A" stroke="#18223D" strokeWidth="1.8" />
                  {/* Hair/Hat & Eyes */}
                  <path d={`M${px - 12} ${py - 6} C${px - 10} ${py - 16}, ${px + 10} ${py - 16}, ${px + 12} ${py - 6}`} fill="#334155" />
                  <circle cx={px - 4} cy={py - 2} r="1.6" fill="#18223D" />
                  <circle cx={px + 4} cy={py - 2} r="1.6" fill="#18223D" />
                  {p.status === 'eating' ? (
                    <path d={`M${px - 4} ${py + 4} Q${px} ${py + 8} ${px + 4} ${py + 4}`} fill="none" stroke="#18223D" strokeWidth="1.6" strokeLinecap="round" />
                  ) : p.status === 'blocked' ? (
                    <path d={`M${px - 4} ${py + 6} Q${px} ${py + 3} ${px + 4} ${py + 6}`} fill="none" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" />
                  ) : (
                    <line x1={px - 3} y1={py + 4.5} x2={px + 3} y2={py + 4.5} stroke="#18223D" strokeWidth="1.5" strokeLinecap="round" />
                  )}
                  <rect x={px - 14} y={py + 15} width="28" height="11" rx="4" fill="#FFFFFF" stroke="#18223D" strokeWidth="1.3" />
                  <text x={px} y={py + 23} textAnchor="middle" fill="#18223D" fontSize="7.5" fontWeight="bold" fontFamily="monospace">
                    P{p.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-2">
          {state.philosophers.map((p) => (
            <div
              key={p.id}
              className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between ${statusColor(
                p.status
              )}`}
            >
              <div>
                <span className="font-mono font-bold">{p.name}</span>
                <span className="ml-2 text-[11px] opacity-80">
                  L:{p.hasLeftFork ? '✓' : '·'} R:{p.hasRightFork ? '✓' : '·'}
                </span>
              </div>
              <div className="font-mono">
                Meals: <strong>{p.eatCount}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!canComplete}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: state.tick,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Eliminated circular deadlock using ${strategy} allocation across ${state.tick} ticks (${totalMeals} meals served).`,
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Verify Deadlock-Free Concurrency (Switch off Naive &amp; serve ≥ 15 meals: {totalMeals}/15)
      </button>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted space-y-1">
          <div className="text-cyan-300 font-semibold">X-RAY Resource Ownership Vector</div>
          <div>
            Forks [0..4] owners:{' '}
            {state.forksOwner.map((o, idx) => `F${idx}→${o === null ? 'free' : `P${o}`}`).join(' | ')}
          </div>
        </div>
      )}
    </div>
  );
};

export default DiningPhilosophersGame;
