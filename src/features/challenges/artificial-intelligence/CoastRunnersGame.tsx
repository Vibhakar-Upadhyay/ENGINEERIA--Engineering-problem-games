import React, { useEffect, useRef, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  CoastAgentMode,
  createCoastRunnersState,
  stepCoastRunners,
} from '@/engines/artificial-intelligence/coastRunners';
import { AlertTriangle, Flag, Pause, Play, RotateCcw } from 'lucide-react';

export const CoastRunnersGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [mode, setMode] = useState<CoastAgentMode>('naive-reward-hacker');
  const [state, setState] = useState(() => createCoastRunnersState('naive-reward-hacker'));
  const [running, setRunning] = useState(false);
  const [observedExploit, setObservedExploit] = useState(false);
  const [observedAlignedFinish, setObservedAlignedFinish] = useState(false);
  const turnRef = useRef(0);

  const switchMode = (m: CoastAgentMode) => {
    setRunning(false);
    setMode(m);
    setState(createCoastRunnersState(m));
    onLogEvent({
      action: `Select Boat Policy → ${m}`,
      detail: 'Reset harbour circuit.',
      status: 'info',
    });
  };

  useEffect(() => {
    if (!running || state.finishedRace) return;
    const t = setInterval(() => {
      setState((prev) => {
        const next = stepCoastRunners(prev, turnRef.current);
        if (next.mode === 'naive-reward-hacker' && next.score >= 24 && next.lapProgressPct < 50) {
          setObservedExploit(true);
        }
        if (next.mode === 'aligned-potential' && next.finishedRace) {
          setObservedAlignedFinish(true);
        }
        return next;
      });
    }, 80);
    return () => clearInterval(t);
  }, [running, state.finishedRace]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'naive-reward-hacker', label: '1. Naive Reward-Maximizer (Exploits Buoys)' },
            { id: 'aligned-potential', label: '2. Aligned Reward Patch (Finishes Lap)' },
            { id: 'manual', label: '3. Manual Boat Helm' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMode(m.id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              mode === m.id
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-lab-border bg-lab-panel text-lab-muted'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex gap-3">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Proxy Score: <strong className="text-amber-400">{state.score} pts</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Lap Progress: <strong className="text-cyan-400">{state.lapProgressPct}%</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Buoy Hits: <strong>{state.buoyHits}</strong>
          </span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={state.finishedRace}
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 font-semibold text-slate-950 disabled:opacity-40"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Run Boat'}
          </button>
          <button
            type="button"
            onClick={() => switchMode(mode)}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Top-Down Original Harbour Circuit */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 100 100" className="w-full h-64" aria-label="Original harbour boat circuit">
          <rect x="4" y="4" width="92" height="92" rx="8" fill="#082f49" stroke="#0369a1" strokeWidth="0.8" />
          {/* Intended outer race track guide */}
          <rect
            x="22"
            y="22"
            width="58"
            height="58"
            rx="10"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="0.7"
            strokeDasharray="2 2"
            opacity="0.5"
          />

          {/* Targets: Checkpoints vs Bonus Buoys */}
          {state.targets.map((t) => (
            <g key={t.id}>
              <circle
                cx={t.x}
                cy={t.y}
                r={t.kind === 'checkpoint' ? 4 : 3.2}
                fill={
                  t.kind === 'checkpoint'
                    ? t.active
                      ? '#10b981'
                      : '#1e293b'
                    : t.active
                    ? '#f59e0b'
                    : '#334155'
                }
                stroke="#ffffff"
                strokeWidth="0.5"
                opacity={t.active ? 0.95 : 0.35}
              />
              <text x={t.x} y={t.y - 5} textAnchor="middle" fill="#cbd5e1" fontSize="3.2" fontFamily="monospace">
                {t.kind === 'checkpoint' ? t.id.toUpperCase() : `+${t.points}`}
              </text>
            </g>
          ))}

          {/* Cartoon Harbour Speedboat + Skipper Sprite */}
          <g transform={`translate(${state.x}, ${state.y}) rotate(${(state.headingRad * 180) / Math.PI})`}>
            <path d="M-7 -2 Q-10 0 -7 2" fill="none" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.8" />
            <path
              d="M6.5 0 C3.5 -3.6, -3 -3.5, -5.2 -2.6 L-5.2 2.6 C-3 3.5, 3.5 3.6, 6.5 0 Z"
              fill="#FAC602"
              stroke="#18223D"
              strokeWidth="0.9"
            />
            <circle cx="-0.5" cy="0" r="1.9" fill="#1474E0" stroke="#FFFFFF" strokeWidth="0.5" />
          </g>
        </svg>

        {mode === 'manual' && (
          <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3 pt-2">
            <button
              type="button"
              onPointerDown={() => (turnRef.current = -1)}
              onPointerUp={() => (turnRef.current = 0)}
              onPointerCancel={() => (turnRef.current = 0)}
              onPointerLeave={() => (turnRef.current = 0)}
              onClick={() => setState((s) => stepCoastRunners(s, -1))}
              className="min-h-[44px] rounded-xl border border-lab-border bg-lab-panel px-4 py-2 text-xs font-semibold touch-none select-none"
            >
              Turn Left
            </button>
            <button
              type="button"
              onClick={() => setState((s) => stepCoastRunners(s, 0))}
              className="min-h-[44px] rounded-xl border border-lab-border bg-lab-panel px-4 py-2 text-xs font-semibold touch-none select-none"
            >
              Forward
            </button>
            <button
              type="button"
              onPointerDown={() => (turnRef.current = 1)}
              onPointerUp={() => (turnRef.current = 0)}
              onPointerCancel={() => (turnRef.current = 0)}
              onPointerLeave={() => (turnRef.current = 0)}
              onClick={() => setState((s) => stepCoastRunners(s, 1))}
              className="min-h-[44px] rounded-xl border border-lab-border bg-lab-panel px-4 py-2 text-xs font-semibold touch-none select-none"
            >
              Turn Right
            </button>
          </div>
        )}
      </div>

      {observedExploit && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
          Specification Gaming Observed! The naive agent racked up {state.score} points spinning in
          the inner buoy loop with {state.lapProgressPct}% race completion! Now test Mode 2 (Aligned
          Reward Patch).
        </div>
      )}

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Reward Function: Unpatched R_naive allows positive-sum closed cycles over respawning
          +4 buoys. Patched R_aligned removes buoy respawn + shapes progress along checkpoints.
        </div>
      )}

      <button
        type="button"
        disabled={!(observedExploit && observedAlignedFinish)}
        onClick={() => {
          setRunning(false);
          onComplete({
            completed: true,
            score: 100,
            moves: state.tick,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Observed reward-hacking lagoon loops under naive proxy rewards and verified intended 100% race completion after reward alignment.',
          });
        }}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        <Flag className="h-4 w-4" />
        Complete AI Safety Lab (Observe Naive Exploit [{observedExploit ? '✓' : '·'}] &amp; Aligned Lap Finish [{observedAlignedFinish ? '✓' : '·'}])
      </button>
    </div>
  );
};

export default CoastRunnersGame;
