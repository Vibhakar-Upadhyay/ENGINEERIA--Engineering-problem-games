import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  BicycleStringParams,
  BicycleStringState,
  computeBicycleStringKinematics,
  stepBicycleString,
} from '@/engines/mechanical-physics/bicycleString';
import { RotateCcw } from 'lucide-react';

export const BicycleStringGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [params, setParams] = useState<BicycleStringParams>({
    outerRadiusM: 0.35,
    spoolRadiusM: 0.14,
    gearRatio: 1.0,
    pullForceN: 8,
  });
  const [state, setState] = useState<BicycleStringState>(() => ({
    xMeters: 3.0,
    wheelAngleRad: 0,
    ...computeBicycleStringKinematics({
      outerRadiusM: 0.35,
      spoolRadiusM: 0.14,
      gearRatio: 1.0,
      pullForceN: 8,
    }),
  }));
  const [testedCount, setTestedCount] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setState((prev) => stepBicycleString(prev, params, 0.04));
    }, 45);
    return () => clearInterval(t);
  }, [params]);

  const updateParam = (patch: Partial<BicycleStringParams>, note: string) => {
    setParams((p) => ({ ...p, ...patch }));
    setTestedCount((c) => c + 1);
    onLogEvent({ action: note, detail: JSON.stringify(patch), status: 'info' });
  };

  const wheelPxR = params.outerRadiusM * 140;
  const spoolPxR = params.spoolRadiusM * 140;
  const cx = 60 + ((state.xMeters / 10) * 260);
  const cy = 135 - wheelPxR;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Explicitly labelled educational kinematics variant: horizontal string wrapped under inner spool of radius r &lt; R with pure rolling contact.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Wheel Radius R: <strong className="font-mono text-cyan-400">{params.outerRadiusM.toFixed(2)} m</strong>
          </span>
          <input
            type="range"
            min={0.25}
            max={0.48}
            step={0.01}
            value={params.outerRadiusM}
            onChange={(e) => {
              const R = Number(e.target.value);
              updateParam(
                { outerRadiusM: R, spoolRadiusM: Math.min(params.spoolRadiusM, R - 0.04) },
                'Adjust Outer Radius R'
              );
            }}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Inner Spool r: <strong className="font-mono text-amber-400">{params.spoolRadiusM.toFixed(2)} m</strong>
          </span>
          <input
            type="range"
            min={0.05}
            max={Number((params.outerRadiusM - 0.04).toFixed(2))}
            step={0.01}
            value={params.spoolRadiusM}
            onChange={(e) => updateParam({ spoolRadiusM: Number(e.target.value) }, 'Adjust Spool Radius r')}
            className="w-full accent-amber-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Gear Ratio: <strong className="font-mono text-emerald-400">{params.gearRatio.toFixed(1)}×</strong>
          </span>
          <input
            type="range"
            min={0.5}
            max={2.5}
            step={0.1}
            value={params.gearRatio}
            onChange={(e) => updateParam({ gearRatio: Number(e.target.value) }, 'Adjust Gear Ratio')}
            className="w-full accent-emerald-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Pull Force F: <strong className="font-mono text-cyan-300">{params.pullForceN} N</strong>
          </span>
          <input
            type="range"
            min={-16}
            max={16}
            step={2}
            value={params.pullForceN}
            onChange={(e) => updateParam({ pullForceN: Number(e.target.value) }, 'Adjust Pull Force')}
            className="w-full accent-cyan-400"
          />
        </label>
      </div>

      {/* Wheel & Spool SVG */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 380 160" className="w-full h-44" aria-label="Rolling wheel and string spool">
          <line x1="15" y1="135" x2="365" y2="135" stroke="#475569" strokeWidth="3" />
          {/* Spool string pulling from bottom of inner spool */}
          <line
            x1={cx}
            y1={cy + spoolPxR}
            x2={params.pullForceN >= 0 ? cx + 95 : cx - 95}
            y2={cy + spoolPxR}
            stroke="#f59e0b"
            strokeWidth="2.5"
          />
          <g transform={`translate(${cx}, ${cy}) rotate(${(state.wheelAngleRad * 180) / Math.PI})`}>
            <circle cx="0" cy="0" r={wheelPxR} fill="none" stroke="#06b6d4" strokeWidth="3" />
            <circle cx="0" cy="0" r={spoolPxR} fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <line x1="0" y1={-wheelPxR} x2="0" y2={wheelPxR} stroke="#334155" strokeWidth="1.5" />
            <line x1={-wheelPxR} y1="0" x2={wheelPxR} y2="0" stroke="#334155" strokeWidth="1.5" />
          </g>
          {xrayEnabled && (
            <g>
              <circle cx={cx} cy="135" r="4" fill="#10b981" />
              <line x1={cx} y1="135" x2={cx} y2={cy + spoolPxR} stroke="#10b981" strokeWidth="2" strokeDasharray="3 2" />
              <text x={cx + 8} y="149" fill="#10b981" fontSize="9" fontFamily="monospace">
                ICZV (v=0) · Lever (R-r)={(params.outerRadiusM - params.spoolRadiusM).toFixed(2)}m
              </text>
            </g>
          )}
        </svg>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-2">
          <div className="rounded bg-lab-panel p-2">
            Motion: <strong className="text-cyan-400">{state.directionLabel}</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            v_cm: <strong>{state.linearVelocityMps.toFixed(2)} m/s</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            ω: <strong>{state.angularVelocityRadS.toFixed(2)} rad/s</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            τ_P: <strong className="text-amber-300">{state.contactTorqueNm.toFixed(2)} N·m</strong>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setParams({ outerRadiusM: 0.35, spoolRadiusM: 0.14, gearRatio: 1.0, pullForceN: 8 })}
          className="inline-flex items-center gap-1 rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <button
          type="button"
          disabled={testedCount < 2}
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: testedCount,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText:
                'Analyzed rolling contact torque τ_P = F·(R - r) about the instantaneous center of zero velocity.',
            })
          }
          className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          Complete Kinematics Lab (Vary ≥ 2 parameters: {Math.min(2, testedCount)}/2)
        </button>
      </div>
    </div>
  );
};

export default BicycleStringGame;
