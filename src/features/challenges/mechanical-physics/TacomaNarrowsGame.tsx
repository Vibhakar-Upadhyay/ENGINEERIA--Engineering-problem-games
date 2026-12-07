import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  TacomaParams,
  computeCriticalFlutterMph,
  createTacomaState,
  stepTacomaPhysics,
} from '@/engines/mechanical-physics/tacomaNarrows';
import { AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';

export const TacomaNarrowsGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [params, setParams] = useState<TacomaParams>({
    windMph: 42,
    stiffness: 1.0,
    damping: 0.14,
    aerodynamicFairing: false,
  });
  const [state, setState] = useState(() => createTacomaState());
  const [running, setRunning] = useState(false);
  const [observedFlutter, setObservedFlutter] = useState(false);
  const [stableRunTicks, setStableRunTicks] = useState(0);

  const vCrit = computeCriticalFlutterMph(params);

  useEffect(() => {
    if (!running || state.collapsed) return;
    const t = setInterval(() => {
      setState((prev) => {
        const next = stepTacomaPhysics(prev, params, 0.04);
        if (Math.abs((next.thetaRad * 180) / Math.PI) > 10) {
          setObservedFlutter(true);
        }
        if (!next.fluttering && Math.abs((next.thetaRad * 180) / Math.PI) < 4) {
          setStableRunTicks((c) => c + 1);
        }
        return next;
      });
    }, 45);
    return () => clearInterval(t);
  }, [running, params, state.collapsed]);

  const twistDeg = (state.thetaRad * 180) / Math.PI;
  const canComplete = observedFlutter && stableRunTicks >= 25;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Simplified 2-DOF educational aeroelastic flutter model (NOT a CFD or structural certification tool).
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Wind Speed: <strong className="font-mono text-cyan-400">{params.windMph} mph</strong>
          </span>
          <input
            type="range"
            min={10}
            max={65}
            value={params.windMph}
            onChange={(e) => setParams((p) => ({ ...p, windMph: Number(e.target.value) }))}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Torsional Stiffness: <strong className="font-mono text-emerald-400">{params.stiffness.toFixed(2)}×</strong>
          </span>
          <input
            type="range"
            min={0.6}
            max={2.4}
            step={0.1}
            value={params.stiffness}
            onChange={(e) => setParams((p) => ({ ...p, stiffness: Number(e.target.value) }))}
            className="w-full accent-emerald-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Structural Damping: <strong className="font-mono text-amber-400">{params.damping.toFixed(2)}</strong>
          </span>
          <input
            type="range"
            min={0.05}
            max={0.55}
            step={0.05}
            value={params.damping}
            onChange={(e) => setParams((p) => ({ ...p, damping: Number(e.target.value) }))}
            className="w-full accent-amber-400"
          />
        </label>
        <div className="flex flex-col justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              setParams((p) => ({ ...p, aerodynamicFairing: !p.aerodynamicFairing }))
            }
            className={`rounded-lg border px-3 py-1.5 font-medium ${
              params.aerodynamicFairing
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                : 'border-lab-border bg-lab-bg text-lab-muted'
            }`}
          >
            {params.aerodynamicFairing ? 'Aerodynamic Fairing: ON' : 'H-Girder Deck (Legacy)'}
          </button>
          <span className="font-mono text-[11px] text-lab-muted">
            V_crit ≈ {vCrit.toFixed(1)} mph
          </span>
        </div>
      </div>

      {/* Bridge Cross-Section & Span Visual */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className={state.fluttering ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
            {state.collapsed
              ? 'STRUCTURAL COLLAPSE (Twist ≥ 38°)'
              : state.fluttering
              ? `FLUTTER INSTABILITY (Wind ${params.windMph} > V_crit ${vCrit.toFixed(1)} mph)`
              : `STABLE DECK (Wind ${params.windMph} ≤ V_crit ${vCrit.toFixed(1)} mph)`}
          </span>
          <span className="text-cyan-300">Twist: {twistDeg.toFixed(1)}°</span>
        </div>

        <svg viewBox="0 0 360 150" className="w-full h-40" aria-label="Bridge cross section torsion">
          {/* Wind arrows */}
          <line x1="15" y1="65" x2="65" y2="65" stroke="#38bdf8" strokeWidth="2" />
          <polygon points="65,61 75,65 65,69" fill="#38bdf8" />
          <text x="15" y="55" fill="#38bdf8" fontSize="10" fontFamily="monospace">
            {params.windMph} mph
          </text>

          {/* Twisting Bridge Deck Cross-Section */}
          <g transform={`translate(180, ${80 + state.heave * 18}) rotate(${twistDeg})`}>
            <rect
              x="-75"
              y="-6"
              width="150"
              height="12"
              rx="2"
              fill={state.collapsed ? '#f43f5e' : state.fluttering ? '#f59e0b' : '#06b6d4'}
              opacity="0.85"
            />
            {/* H-girder side plates unless aerodynamic fairing */}
            {!params.aerodynamicFairing ? (
              <>
                <rect x="-75" y="-18" width="6" height="36" fill="#94a3b8" />
                <rect x="69" y="-18" width="6" height="36" fill="#94a3b8" />
              </>
            ) : (
              <>
                <polygon points="-75,-6 -95,0 -75,6" fill="#10b981" />
                <polygon points="75,-6 95,0 75,6" fill="#10b981" />
              </>
            )}
            {/* Suspender cables */}
            <line x1="-65" y1="-6" x2="-65" y2="-55" stroke="#64748b" strokeWidth="1.5" />
            <line x1="65" y1="-6" x2="65" y2="-55" stroke="#64748b" strokeWidth="1.5" />
          </g>
        </svg>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={state.collapsed}
            onClick={() => {
              setRunning((r) => !r);
              onLogEvent({
                action: running ? 'Pause Wind Tunnel' : 'Run Wind Tunnel',
                detail: `Wind=${params.windMph}mph, V_crit=${vCrit.toFixed(1)}mph`,
                status: params.windMph > vCrit ? 'suboptimal' : 'valid',
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Start Wind Tunnel'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setState(createTacomaState());
              setStableRunTicks(0);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-2 text-xs text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Deck
          </button>
        </div>
      </div>

      {state.collapsed && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          Torsional aeroelastic flutter exceeded 38° structural failure threshold! Reset deck, add
          stiffness/fairing, and stabilize at 42+ mph.
        </div>
      )}

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted space-y-1">
          <div className="text-cyan-300 font-semibold">X-RAY Aeroelastic Energy Balance</div>
          <div>
            I·θ̈ + (c_struct - c_aero(V))·θ̇ + k_θ·θ = 0 · Peak Twist Observed:{' '}
            {state.maxTwistDeg.toFixed(1)}°
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!canComplete}
        onClick={() => {
          setRunning(false);
          onComplete({
            completed: true,
            score: 100,
            moves: 2,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Observed self-excited aeroelastic flutter (>10° twist) and then stabilized the deck above critical damping.',
          });
        }}
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Aeroelastic Lab (Observe Flutter [{observedFlutter ? '✓' : '·'}] &amp; Stabilize Deck [{stableRunTicks}/25 ticks])
      </button>
    </div>
  );
};

export default TacomaNarrowsGame;
