import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import { calculateBoatAnchorEquilibrium } from '@/engines/mechanical-physics/boatAndAnchor';
import { Anchor } from 'lucide-react';

export const BoatAndAnchorGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [anchorInBoat, setAnchorInBoat] = useState(true);
  const [anchorMass, setAnchorMass] = useState(120);
  const [anchorDensity, setAnchorDensity] = useState(7800); // Iron
  const [testedOverboard, setTestedOverboard] = useState(false);

  const result = calculateBoatAnchorEquilibrium(
    {
      boatMassKg: 400,
      anchorMassKg: anchorMass,
      anchorDensityKgM3: anchorDensity,
      tankAreaM2: 10,
    },
    anchorInBoat
  );

  const toggleAnchor = () => {
    const next = !anchorInBoat;
    setAnchorInBoat(next);
    if (!next) setTestedOverboard(true);
    const nextRes = calculateBoatAnchorEquilibrium(
      { boatMassKg: 400, anchorMassKg: anchorMass, anchorDensityKgM3: anchorDensity, tankAreaM2: 10 },
      next
    );
    onLogEvent({
      action: next ? 'Haul Anchor into Boat' : 'Drop Anchor Overboard',
      detail: `Waterline Δh = ${nextRes.deltaWaterlineCm.toFixed(2)} cm (V_disp = ${nextRes.displacedVolumeM3.toFixed(4)} m³).`,
      status: 'valid',
    });
  };

  const waterSurfaceY = 85 - result.deltaWaterlineCm * 3.5;

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-amber-200 block">
              Anchor Mass: <strong className="font-mono">{anchorMass} kg</strong>
            </span>
            <input
              type="range"
              min={20}
              max={250}
              step={10}
              value={anchorMass}
              onChange={(e) => setAnchorMass(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-amber-200 block">
              Anchor Density: <strong className="font-mono">{anchorDensity} kg/m³</strong>
            </span>
            <input
              type="range"
              min={500}
              max={11300}
              step={100}
              value={anchorDensity}
              onChange={(e) => setAnchorDensity(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
        </div>
      )}

      {/* Tank SVG */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 360 190" className="w-full h-52" aria-label="Boat and anchor water tank">
          {/* Baseline marker */}
          <line x1="20" y1="85" x2="340" y2="85" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth="1.2" />
          <text x="26" y="80" fill="#f59e0b" fontSize="9" fontFamily="monospace">
            Baseline (Aboard)
          </text>

          {/* Water fill */}
          <rect
            x="20"
            y={waterSurfaceY}
            width="320"
            height={175 - waterSurfaceY}
            fill="#06b6d4"
            opacity="0.22"
          />
          <line x1="20" y1={waterSurfaceY} x2="340" y2={waterSurfaceY} stroke="#22d3ee" strokeWidth="2" />

          {/* Cartoon Wooden Boat & Skipper */}
          <g transform={`translate(180, ${anchorInBoat ? waterSurfaceY + 6 : waterSurfaceY - 4})`}>
            {/* Skipper character */}
            <circle cx="-22" cy="-28" r="8" fill="#FDBA74" stroke="#18223D" strokeWidth="1.8" />
            <path d="M-30 -32 C-30 -39, -14 -39, -14 -32 Z" fill="#1474E0" stroke="#18223D" strokeWidth="1.6" />
            <circle cx="-24.5" cy="-28" r="1.2" fill="#18223D" />
            <circle cx="-19.5" cy="-28" r="1.2" fill="#18223D" />
            <path d="M-24 -25 Q-22 -23 -20 -25" fill="none" stroke="#18223D" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M-31 -17 C-31 -22, -13 -22, -13 -17 Z" fill="#1474E0" stroke="#18223D" strokeWidth="1.6" />
            {/* Wooden Boat Hull */}
            <polygon points="-58,-18 58,-18 42,14 -42,14" fill="#8B5A2B" stroke="#18223D" strokeWidth="2.2" />
            <rect x="-60" y="-20" width="120" height="5" rx="2.5" fill="#B4763E" stroke="#18223D" strokeWidth="1.8" />
            {anchorInBoat && (
              <g>
                <circle cx="14" cy="-9" r="9" fill="#FAC602" stroke="#18223D" strokeWidth="1.8" />
                <text x="14" y="-6" textAnchor="middle" fill="#18223D" fontSize="8" fontWeight="bold">⚓</text>
              </g>
            )}
          </g>

          {/* Submerged / Floating Anchor if overboard */}
          {!anchorInBoat && (
            <g>
              <circle
                cx="260"
                cy={result.anchorFloats ? waterSurfaceY + 4 : 164}
                r="9.5"
                fill="#FAC602"
                stroke="#18223D"
                strokeWidth="1.8"
              />
              <text
                x="260"
                y={(result.anchorFloats ? waterSurfaceY + 4 : 164) + 3}
                textAnchor="middle"
                fill="#18223D"
                fontSize="9"
                fontWeight="bold"
              >
                ⚓
              </text>
            </g>
          )}

          {/* Tank Walls */}
          <polyline points="20,30 20,175 340,175 340,30" fill="none" stroke="#64748b" strokeWidth="3" />
        </svg>

        <div className="grid grid-cols-3 gap-2 text-xs font-mono pt-2">
          <div className="rounded bg-lab-panel p-2">
            Displaced V: <strong className="text-cyan-400">{result.displacedVolumeM3.toFixed(4)} m³</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            Waterline: <strong>{result.waterlineCm.toFixed(2)} cm</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            Δh vs Aboard:{' '}
            <strong className={result.deltaWaterlineCm < 0 ? 'text-amber-300' : 'text-emerald-400'}>
              {result.deltaWaterlineCm >= 0 ? `+${result.deltaWaterlineCm.toFixed(2)}` : result.deltaWaterlineCm.toFixed(2)} cm
            </strong>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={toggleAnchor}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <Anchor className="h-4 w-4" />
          {anchorInBoat ? 'Drop Anchor Overboard' : 'Haul Anchor Back Into Boat'}
        </button>

        <button
          type="button"
          disabled={!testedOverboard}
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: 2,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText: `Verified Archimedes displacement drop (Δh = ${result.deltaWaterlineCm.toFixed(2)} cm when dense anchor rests on bottom).`,
            })
          }
          className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          Confirm Archimedes Result (Drop Anchor Overboard First)
        </button>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY: Aboard → anchor displaces m/ρ_w = {(anchorMass / 1000).toFixed(4)} m³. Submerged →
          displaces m/ρ_anchor = {(anchorMass / anchorDensity).toFixed(4)} m³.
        </div>
      )}
    </div>
  );
};

export default BoatAndAnchorGame;
