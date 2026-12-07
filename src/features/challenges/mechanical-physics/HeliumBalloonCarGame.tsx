import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  createCarBalloonState,
  stepCarBalloon,
} from '@/engines/mechanical-physics/heliumBalloonCar';
import { Gauge, RotateCcw } from 'lucide-react';

export const HeliumBalloonCarGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [targetAccel, setTargetAccel] = useState(0);
  const [state, setState] = useState(() => createCarBalloonState());
  const [testedForward, setTestedForward] = useState(false);
  const [testedBrake, setTestedBrake] = useState(false);

  useEffect(() => {
    const t = setInterval(() => {
      setState((prev) => stepCarBalloon(prev, targetAccel, 0.04));
    }, 40);
    return () => clearInterval(t);
  }, [targetAccel]);

  const applyAccel = (a: number) => {
    setTargetAccel(a);
    if (a > 1.5) setTestedForward(true);
    if (a < -1.5) setTestedBrake(true);
    onLogEvent({
      action: a > 0 ? `Accelerate Forward (${a} m/s²)` : a < 0 ? `Brake (${a} m/s²)` : 'Coast (0 m/s²)',
      detail: `Equivalence tilt angle: ${((Math.atan2(a, 9.81) * 180) / Math.PI).toFixed(1)}°`,
      status: 'valid',
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-semibold text-lab-text">
            <Gauge className="h-4 w-4 text-cyan-400" />
            Cabin Horizontal Acceleration: <strong className="font-mono text-cyan-400">{targetAccel.toFixed(1)} m/s²</strong>
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => applyAccel(-5)}
              className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 font-semibold text-rose-300"
            >
              Hard Brake (-5)
            </button>
            <button
              type="button"
              onClick={() => applyAccel(0)}
              className="rounded-lg border border-lab-border bg-lab-bg px-3 py-1.5 text-lab-muted"
            >
              Coast (0)
            </button>
            <button
              type="button"
              onClick={() => applyAccel(5)}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 font-semibold text-emerald-300"
            >
              Accelerate (+5)
            </button>
          </div>
        </div>
        <input
          type="range"
          min={-6}
          max={6}
          step={0.5}
          value={targetAccel}
          onChange={(e) => applyAccel(Number(e.target.value))}
          className="w-full accent-cyan-400"
        />
      </div>

      {/* Car Cabin Visual */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 380 175" className="w-full h-48" aria-label="Car cabin with helium and air balloons">
          {/* Road motion markers */}
          <line x1="10" y1="155" x2="370" y2="155" stroke="#334155" strokeWidth="3" />
          <text x="335" y="25" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            FRONT →
          </text>

          {/* Closed Car Cabin */}
          <rect x="65" y="38" width="250" height="96" rx="14" fill="#121824" stroke="#475569" strokeWidth="2.5" />
          <circle cx="115" cy="142" r="14" fill="#1e293b" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="265" cy="142" r="14" fill="#1e293b" stroke="#94a3b8" strokeWidth="3" />

          {/* Helium Balloon tethered to floor at x=145, y=132 (tilts +heliumTiltDeg = FORWARD/right) */}
          <g transform={`translate(145, 132) rotate(${state.heliumTiltDeg})`}>
            <line x1="0" y1="0" x2="0" y2="-52" stroke="#cbd5e1" strokeWidth="1.5" />
            <ellipse cx="0" cy="-64" rx="13" ry="16" fill="#06b6d4" opacity="0.85" />
            <text x="0" y="-61" textAnchor="middle" fill="#082f49" fontSize="8" fontWeight="bold" fontFamily="monospace">
              He
            </text>
          </g>

          {/* Heavy/Air Pendulum hanging from roof at x=240, y=40 (tilts -airPendulumTiltDeg so positive tilt swings back) */}
          <g transform={`translate(240, 40) rotate(${-state.airPendulumTiltDeg})`}>
            <line x1="0" y1="0" x2="0" y2="48" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="0" cy="58" r="11" fill="#f59e0b" opacity="0.9" />
            <text x="0" y="61" textAnchor="middle" fill="#451a03" fontSize="7" fontWeight="bold" fontFamily="monospace">
              AIR
            </text>
          </g>

          {/* Effective Gravity Vector in X-Ray */}
          {xrayEnabled && (
            <g transform={`translate(52, 85) rotate(${-state.effectiveGravityDeg})`}>
              <line x1="0" y1="0" x2="0" y2="38" stroke="#f43f5e" strokeWidth="2.5" />
              <polygon points="-4,34 4,34 0,42" fill="#f43f5e" />
              <text x="-12" y="-6" fill="#f43f5e" fontSize="8" fontFamily="monospace">
                g_eff
              </text>
            </g>
          )}
        </svg>

        <div className="grid grid-cols-3 gap-2 pt-2 text-xs font-mono text-center">
          <div className="rounded bg-lab-panel p-2">
            Helium Tilt:{' '}
            <strong className="text-cyan-400">
              {state.heliumTiltDeg >= 0 ? `+${state.heliumTiltDeg.toFixed(1)}° Fwd` : `${state.heliumTiltDeg.toFixed(1)}° Back`}
            </strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            Air Pendulum:{' '}
            <strong className="text-amber-400">
              {state.airPendulumTiltDeg >= 0 ? `+${state.airPendulumTiltDeg.toFixed(1)}° Fwd` : `${state.airPendulumTiltDeg.toFixed(1)}° Back`}
            </strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            Speed: <strong className="text-lab-text">{state.velocityMps.toFixed(1)} m/s</strong>
          </div>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          <span className="text-cyan-300 font-semibold">X-RAY Pressure Gradient:</span> Cabin air
          compresses toward the rear during forward acceleration (+a), creating a horizontal pressure
          gradient ∇P pointing backward — pushing low-density helium forward along -g_eff!
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setTargetAccel(0);
            setState(createCarBalloonState());
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <button
          type="button"
          disabled={!(testedForward && testedBrake)}
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: 2,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText:
                'Verified forward helium lean under acceleration and backward lean under braking via equivalence principle buoyancy.',
            })
          }
          className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          Complete Lab (Test Accelerate [{testedForward ? '✓' : '·'}] &amp; Brake [{testedBrake ? '✓' : '·'}])
        </button>
      </div>
    </div>
  );
};

export default HeliumBalloonCarGame;
