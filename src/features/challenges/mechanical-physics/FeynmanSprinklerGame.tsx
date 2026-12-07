import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  SprinklerFlowMode,
  SprinklerParams,
  createSprinklerState,
  stepSprinkler,
} from '@/engines/mechanical-physics/feynmanSprinkler';
import { RotateCcw } from 'lucide-react';

export const FeynmanSprinklerGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [params, setParams] = useState<SprinklerParams>({
    mode: 'outflow',
    flowRate: 1.2,
    bearingFriction: 0.1,
    viscousElbowAsymmetry: 0.14,
  });
  const [state, setState] = useState(() => createSprinklerState());
  const [testedModes, setTestedModes] = useState<Set<SprinklerFlowMode>>(new Set(['outflow']));

  useEffect(() => {
    const t = setInterval(() => {
      setState((prev) => stepSprinkler(prev, params, 0.04));
    }, 40);
    return () => clearInterval(t);
  }, [params]);

  const setMode = (mode: SprinklerFlowMode) => {
    setParams((p) => ({ ...p, mode }));
    setTestedModes((s) => new Set(s).add(mode));
    onLogEvent({
      action: `Switch Mode → ${mode.toUpperCase()}`,
      detail:
        mode === 'outflow'
          ? 'Fluid expelled outward from S-tips.'
          : 'Fluid drawn inward under submerged suction.',
      status: 'info',
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Qualitative educational control-volume model (NOT quantitatively validated Navier-Stokes CFD). Real reverse-sprinkler rotation depends delicately on internal elbow flow separation and bearing friction.
      </div>

      <div className="flex flex-wrap gap-2">
        {(['outflow', 'suction'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
              params.mode === m
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                : 'border-lab-border bg-lab-panel text-lab-muted'
            }`}
          >
            {m === 'outflow' ? 'Outflow Mode (Expelling Jets)' : 'Reverse Suction Mode (Drawing In)'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Flow Rate Q: <strong className="font-mono text-cyan-400">{params.flowRate.toFixed(1)}</strong>
          </span>
          <input
            type="range"
            min={0.4}
            max={2.0}
            step={0.1}
            value={params.flowRate}
            onChange={(e) => setParams((p) => ({ ...p, flowRate: Number(e.target.value) }))}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Bearing Friction: <strong className="font-mono text-amber-400">{params.bearingFriction.toFixed(2)}</strong>
          </span>
          <input
            type="range"
            min={0.02}
            max={0.4}
            step={0.02}
            value={params.bearingFriction}
            onChange={(e) => setParams((p) => ({ ...p, bearingFriction: Number(e.target.value) }))}
            className="w-full accent-amber-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Internal Elbow Asymmetry: <strong className="font-mono text-emerald-400">{params.viscousElbowAsymmetry.toFixed(2)}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={0.3}
            step={0.02}
            value={params.viscousElbowAsymmetry}
            onChange={(e) =>
              setParams((p) => ({ ...p, viscousElbowAsymmetry: Number(e.target.value) }))
            }
            className="w-full accent-emerald-400"
          />
        </label>
      </div>

      {/* S-Sprinkler Top-Down Tank */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4 flex flex-col items-center gap-3">
        <svg viewBox="0 0 240 200" className="w-60 h-48" aria-label="Feynman S sprinkler">
          <circle cx="120" cy="100" r="85" fill="#0c4a6e" fillOpacity="0.25" stroke="#0284c7" strokeWidth="1.5" />
          <g transform={`translate(120, 100) rotate(${(state.angleRad * 180) / Math.PI})`}>
            <path
              d="M 0,0 L 42,0 L 42,-24 M 0,0 L -42,0 L -42,24"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="9" fill="#06b6d4" />
            {/* Flow direction indicator */}
            <circle cx="42" cy="-28" r="3" fill={params.mode === 'outflow' ? '#38bdf8' : '#f59e0b'} />
            <circle cx="-42" cy="28" r="3" fill={params.mode === 'outflow' ? '#38bdf8' : '#f59e0b'} />
          </g>
        </svg>

        <div className="grid grid-cols-3 gap-2 w-full text-xs font-mono text-center">
          <div className="rounded bg-lab-panel p-2">
            Angular Speed ω:{' '}
            <strong className="text-cyan-400">{state.angularVelocity.toFixed(2)} rad/s</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            Nozzle Torque: <strong>{state.nozzleMomentumTorque.toFixed(2)}</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            Internal Elbow Torque: <strong className="text-amber-300">{state.internalElbowTorque.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Control Volume Balance: Net Fluid Torque = {state.netFluidTorque.toFixed(3)}. In
          inviscid steady suction (Elbow Asymmetry = 0), incoming nozzle angular momentum cancels
          internal elbow impingement!
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setState(createSprinklerState())}
          className="inline-flex items-center gap-1 rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Brake Rotor
        </button>
        <button
          type="button"
          disabled={testedModes.size < 2}
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: testedModes.size,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText:
                'Compared outward jet recoil against reverse-suction control-volume momentum cancellation and viscous asymmetry.',
            })
          }
          className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          Complete Control-Volume Lab (Test Outflow &amp; Reverse Suction: {testedModes.size}/2)
        </button>
      </div>
    </div>
  );
};

export default FeynmanSprinklerGame;
