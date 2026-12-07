import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  computeAntArrivalTime,
  evaluateAntOnRope,
} from '@/engines/electrical-math/antRubberRope';
import { AntSprite } from '@/components/shared/CartoonCharacters';
import { Pause, Play, RotateCcw } from 'lucide-react';

export const AntRubberRopeGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [l0] = useState(1.0);
  const [stretchRate, setStretchRate] = useState(2.0); // m/s (faster than ant!)
  const [antSpeed, setAntSpeed] = useState(1.0); // m/s
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);

  const arrivalT = computeAntArrivalTime({
    initialLengthM: l0,
    stretchSpeedMps: stretchRate,
    antSpeedMps: antSpeed,
  });

  const snap = evaluateAntOnRope(
    { initialLengthM: l0, stretchSpeedMps: stretchRate, antSpeedMps: antSpeed },
    time
  );

  useEffect(() => {
    if (!running || snap.reachedEnd) return;
    const t = setInterval(() => {
      setTime((prev) => {
        const dt = Math.max(0.03, arrivalT / 140);
        const next = prev + dt;
        if (next >= arrivalT) {
          setRunning(false);
          return arrivalT;
        }
        return next;
      });
    }, 45);
    return () => clearInterval(t);
  }, [running, snap.reachedEnd, arrivalT]);

  const handleVerify = () => {
    onLogEvent({
      action: `Ant Reached End at t = ${arrivalT.toFixed(2)}s`,
      detail: `Stretch rate ${stretchRate} m/s > Ant speed ${antSpeed} m/s yet θ(t) reached 100%!`,
      status: 'valid',
    });
    onComplete({
      completed: true,
      score: 100,
      moves: 1,
      elapsedSeconds: 0,
      hintsUsed: 0,
      summaryText: `Demonstrated logarithmic convergence θ(t) = (v/c)·ln(1+ct/L₀) → 100% at T = ${arrivalT.toFixed(2)}s even with rope stretching faster than the ant.`,
    });
  };

  const visualWidthPct = Math.min(100, 18 + (snap.ropeLengthM / Math.max(1.5, l0 + stretchRate * arrivalT)) * 82);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Rope Stretch Rate c: <strong className="font-mono text-amber-400">{stretchRate.toFixed(1)} m/s</strong>
          </span>
          <input
            type="range"
            min={0.5}
            max={customMode ? 5.0 : 3.5}
            step={0.5}
            value={stretchRate}
            onChange={(e) => {
              setRunning(false);
              setTime(0);
              setStretchRate(Number(e.target.value));
            }}
            className="w-full accent-amber-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Ant Walking Speed v: <strong className="font-mono text-cyan-400">{antSpeed.toFixed(1)} m/s</strong>
          </span>
          <input
            type="range"
            min={0.5}
            max={2.5}
            step={0.25}
            value={antSpeed}
            onChange={(e) => {
              setRunning(false);
              setTime(0);
              setAntSpeed(Number(e.target.value));
            }}
            className="w-full accent-cyan-400"
          />
        </label>
      </div>

      {/* Stretching Rope Animation */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-5 space-y-4">
        <div className="flex items-center justify-between text-xs font-mono">
          <span>Rope Length: {snap.ropeLengthM.toFixed(2)} m</span>
          <span className="text-cyan-400 font-bold">
            Fraction Covered θ(t): {(snap.fractionCovered * 100).toFixed(1)}%
          </span>
        </div>

        <div className="relative h-14 flex items-center pt-3">
          <div
            className="relative h-3.5 rounded-full bg-amber-400/45 border-2 border-[#18223D]/30 transition-all"
            style={{ width: `${visualWidthPct}%` }}
          >
            {/* Covered portion behind ant */}
            <div
              className="h-full rounded-l-full bg-[#1474E0]/70"
              style={{ width: `${snap.fractionCovered * 100}%` }}
            />
            {/* Cartoon Ant marker */}
            <div
              className="absolute -top-7 h-9 w-9 -ml-4 flex items-center justify-center drop-shadow-sm transition-all"
              style={{ left: `${snap.fractionCovered * 100}%` }}
              title="Ant marching along the stretching rope"
            >
              <AntSprite className="w-9 h-9" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={snap.reachedEnd}
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Simulate Ant & Stretch'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setTime(0);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-2 text-xs text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset t=0
          </button>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Comoving Equation: dθ/dt = v / (L₀ + c·t) ⇒ θ(t) = (v/c)·ln(1 + ct/L₀). Exact
          arrival time T = (L₀/c)(e^(c/v) - 1) = {arrivalT.toFixed(2)} s.
        </div>
      )}

      <button
        type="button"
        disabled={!snap.reachedEnd}
        onClick={handleVerify}
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Confirm Logarithmic Convergence (Run until Ant reaches 100%: {(snap.fractionCovered * 100).toFixed(0)}%)
      </button>
    </div>
  );
};

export default AntRubberRopeGame;
