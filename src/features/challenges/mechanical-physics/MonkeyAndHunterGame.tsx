import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  MonkeyHunterSnapshot,
  evaluateMonkeyHunterAtTime,
  getDirectAimAngleDeg,
  simulateMonkeyHunterOutcome,
} from '@/engines/mechanical-physics/monkeyAndHunter';
import { Crosshair, Play, RotateCcw } from 'lucide-react';

export const MonkeyAndHunterGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [distanceX] = useState(40);
  const [heightY] = useState(25);
  const [muzzleSpeed, setMuzzleSpeed] = useState(34);
  const directAngle = getDirectAimAngleDeg(distanceX, heightY);
  const [aimDeg, setAimDeg] = useState(24);
  const [gravity, setGravity] = useState(9.81);

  const [animTime, setAnimTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [outcome, setOutcome] = useState<ReturnType<typeof simulateMonkeyHunterOutcome> | null>(null);

  const snap: MonkeyHunterSnapshot = evaluateMonkeyHunterAtTime(
    { targetDistanceX: distanceX, targetHeightY: heightY, muzzleSpeed, aimAngleDeg: aimDeg, gravity },
    animTime
  );

  useEffect(() => {
    if (!playing || !outcome) return;
    const t = setInterval(() => {
      setAnimTime((prev) => {
        const next = prev + 0.03;
        if (next >= outcome.impactTime) {
          setPlaying(false);
          return outcome.impactTime;
        }
        return next;
      });
    }, 30);
    return () => clearInterval(t);
  }, [playing, outcome]);

  const handleFire = () => {
    const sim = simulateMonkeyHunterOutcome({
      targetDistanceX: distanceX,
      targetHeightY: heightY,
      muzzleSpeed,
      aimAngleDeg: aimDeg,
      gravity,
    });
    setOutcome(sim);
    setAnimTime(0);
    setPlaying(true);

    onLogEvent({
      action: `Fire Dart (θ=${aimDeg.toFixed(1)}°, v₀=${muzzleSpeed} m/s)`,
      detail: sim.hit
        ? `DIRECT HIT at t=${sim.impactTime.toFixed(2)}s, y=${sim.impactHeight.toFixed(1)}m!`
        : 'Missed target — check aim angle relative to direct line of sight.',
      status: sim.hit ? 'valid' : 'suboptimal',
    });

    if (sim.hit) {
      onComplete({
        completed: true,
        score: 100,
        moves: 1,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Hit the falling target at t=${sim.impactTime.toFixed(2)}s, height=${sim.impactHeight.toFixed(1)}m by aiming along the line of sight (${directAngle.toFixed(1)}°).`,
      });
    }
  };

  const toPxX = (x: number) => 30 + (x / 48) * 310;
  const toPxY = (y: number) => 170 - (y / 32) * 145;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Standard assumptions: negligible air resistance, uniform gravity g = {gravity} m/s², and simultaneous release at t = 0.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Aim Angle θ: <strong className="font-mono text-cyan-400">{aimDeg.toFixed(1)}°</strong>
          </span>
          <input
            type="range"
            min={5}
            max={65}
            step={0.5}
            value={aimDeg}
            onChange={(e) => setAimDeg(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Muzzle Speed v₀: <strong className="font-mono text-amber-400">{muzzleSpeed} m/s</strong>
          </span>
          <input
            type="range"
            min={15}
            max={60}
            step={1}
            value={muzzleSpeed}
            onChange={(e) => setMuzzleSpeed(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>
        {customMode ? (
          <label className="space-y-1">
            <span className="text-lab-muted block">
              Gravity g: <strong className="font-mono text-emerald-400">{gravity.toFixed(2)} m/s²</strong>
            </span>
            <input
              type="range"
              min={1.6}
              max={20}
              step={0.2}
              value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>
        ) : (
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setAimDeg(Number(directAngle.toFixed(1)))}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 py-2 font-semibold text-cyan-300"
            >
              <Crosshair className="h-3.5 w-3.5" />
              Aim Directly at Target ({directAngle.toFixed(1)}°)
            </button>
          </div>
        )}
      </div>

      {/* Trajectory Canvas */}
      <div className="rounded-2xl border border-lab-border bg-gradient-to-b from-[#E3F1FD] to-[#E8F5DF] dark:from-[#16233F] dark:to-[#182936] p-4">
        <svg viewBox="0 0 370 190" className="w-full h-56" aria-label="Projectile monkey and hunter">
          {/* Ground & Jungle Tree */}
          <rect x="0" y="170" width="370" height="20" fill="#53CE17" opacity="0.28" />
          <line x1="16" y1="170" x2="355" y2="170" stroke="#3B5B2B" strokeWidth="2.5" />
          {/* Tree Trunk & Branch */}
          <rect x={toPxX(distanceX) + 12} y="16" width="12" height="154" rx="4" fill="#8B5A2B" stroke="#18223D" strokeWidth="1.8" />
          <line x1={toPxX(distanceX) - 18} y1="30" x2={toPxX(distanceX) + 16} y2="30" stroke="#8B5A2B" strokeWidth="6" strokeLinecap="round" />
          <circle cx={toPxX(distanceX) + 18} cy="18" r="18" fill="#53CE17" stroke="#18223D" strokeWidth="1.8" />

          {/* Physicist Launcher Rig at Origin */}
          <g transform={`translate(${toPxX(0)}, ${toPxY(0)})`}>
            <circle cx="0" cy="-4" r="7" fill="#1474E0" stroke="#18223D" strokeWidth="1.8" />
            <line
              x1="0"
              y1="-4"
              x2={Math.cos((aimDeg * Math.PI) / 180) * 20}
              y2={-4 - Math.sin((aimDeg * Math.PI) / 180) * 20}
              stroke="#FAC602"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="-4"
              x2={Math.cos((aimDeg * Math.PI) / 180) * 20}
              y2={-4 - Math.sin((aimDeg * Math.PI) / 180) * 20}
              stroke="#18223D"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>

          {/* Direct line of sight */}
          <line
            x1={toPxX(0)}
            y1={toPxY(0)}
            x2={toPxX(distanceX)}
            y2={toPxY(heightY)}
            stroke="#64748b"
            strokeDasharray="4 4"
            strokeWidth="1.4"
          />
          {/* Target initial position */}
          <circle cx={toPxX(distanceX)} cy={toPxY(heightY)} r="4" fill="none" stroke="#64748b" strokeDasharray="2 2" />

          {/* Falling Cartoon Monkey */}
          <g transform={`translate(${toPxX(snap.monkeyX) - 14}, ${Math.min(144, toPxY(snap.monkeyY) - 14)})`}>
            <path d="M22 18 C27 18, 27 10, 22 10" fill="none" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="7" cy="11" r="3.5" fill="#B45309" stroke="#18223D" strokeWidth="1.4" />
            <circle cx="21" cy="11" r="3.5" fill="#B45309" stroke="#18223D" strokeWidth="1.4" />
            <ellipse cx="14" cy="21" rx="6" ry="5.5" fill="#92400E" stroke="#18223D" strokeWidth="1.5" />
            <circle cx="14" cy="11" r="6.5" fill="#92400E" stroke="#18223D" strokeWidth="1.5" />
            <ellipse cx="14" cy="13" rx="4.5" ry="3.4" fill="#FDE68A" />
            <circle cx="12" cy="10.5" r="1.1" fill="#18223D" />
            <circle cx="16" cy="10.5" r="1.1" fill="#18223D" />
          </g>

          {/* Dart / Tennis Ball */}
          <circle
            cx={toPxX(snap.dartX)}
            cy={Math.min(168, toPxY(snap.dartY))}
            r="5.5"
            fill="#FAC602"
            stroke="#18223D"
            strokeWidth="1.6"
          />

          {/* X-Ray equal drop ½gt² arrows */}
          {xrayEnabled && (
            <g>
              <line
                x1={toPxX(snap.dartX)}
                y1={toPxY(snap.lineOfSightY)}
                x2={toPxX(snap.dartX)}
                y2={toPxY(snap.dartY)}
                stroke="#10b981"
                strokeWidth="1.5"
              />
              <line
                x1={toPxX(distanceX)}
                y1={toPxY(heightY)}
                x2={toPxX(distanceX)}
                y2={toPxY(snap.monkeyY)}
                stroke="#10b981"
                strokeWidth="1.5"
              />
            </g>
          )}
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs font-mono">
          <span>
            t = {animTime.toFixed(2)}s · Δy_drop = ½gt² = {(0.5 * gravity * animTime * animTime).toFixed(2)}m
          </span>
          {outcome && !playing && (
            <span className={outcome.hit ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
              {outcome.hit ? 'INTERCEPT CONFIRMED!' : 'MISSED TARGET'}
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleFire}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <Play className="h-4 w-4" />
          Fire &amp; Release Simultaneously
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setAnimTime(0);
            setOutcome(null);
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>
    </div>
  );
};

export default MonkeyAndHunterGame;
