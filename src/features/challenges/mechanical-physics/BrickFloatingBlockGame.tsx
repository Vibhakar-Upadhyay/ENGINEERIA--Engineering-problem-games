import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  BrickPlacement,
  computeBrickBlockEquilibrium,
} from '@/engines/mechanical-physics/brickFloatingBlock';

export const BrickFloatingBlockGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [placement, setPlacement] = useState<BrickPlacement>('on-block');
  const [brickMass, setBrickMass] = useState(5);
  const [visited, setVisited] = useState<Set<BrickPlacement>>(new Set(['on-block']));

  const state = computeBrickBlockEquilibrium(
    {
      blockMassKg: 10,
      blockVolumeL: 20,
      brickMassKg: brickMass,
      brickDensityKgM3: 2400,
      tankAreaM2: 0.5,
    },
    placement
  );

  const selectPlacement = (next: BrickPlacement) => {
    setPlacement(next);
    setVisited((prev) => new Set(prev).add(next));
    const nextState = computeBrickBlockEquilibrium(
      { blockMassKg: 10, blockVolumeL: 20, brickMassKg: brickMass, brickDensityKgM3: 2400, tankAreaM2: 0.5 },
      next
    );
    onLogEvent({
      action: `Place Brick → ${next}`,
      detail: `Block submerged ${(nextState.blockSubmergedFraction * 100).toFixed(0)}%, ΔWaterline = ${nextState.deltaFromOnBlockMm.toFixed(1)} mm.`,
      status: 'valid',
    });
  };

  const waterY = 85 - state.deltaFromOnBlockMm * 1.6;
  const blockH = 48;
  const blockY = state.blockSunk ? 132 : waterY - blockH * (1 - state.blockSubmergedFraction);

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3 text-xs">
          <label className="text-amber-200 flex items-center gap-3">
            Brick Mass: <strong className="font-mono">{brickMass} kg</strong> (Block floats up to 10 kg cargo)
            <input
              type="range"
              min={1}
              max={12}
              value={brickMass}
              onChange={(e) => setBrickMass(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'on-block', label: '1. Brick ON Floating Block' },
            { id: 'in-water', label: '2. Brick IN Water (Submerged)' },
            { id: 'removed', label: '3. Brick Removed from Tank' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => selectPlacement(opt.id)}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
              placement === opt.id
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-lab-border bg-lab-panel text-lab-muted hover:text-lab-text'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 360 190" className="w-full h-48" aria-label="Floating block and brick tank">
          <line x1="20" y1="85" x2="340" y2="85" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth="1" />
          <rect x="20" y={waterY} width="320" height={175 - waterY} fill="#06b6d4" opacity="0.22" />
          <line x1="20" y1={waterY} x2="340" y2={waterY} stroke="#22d3ee" strokeWidth="2" />

          {/* Floating Wood Block */}
          <rect x="115" y={blockY} width="90" height={blockH} rx="4" fill="#92400e" stroke="#f59e0b" strokeWidth="1.5" />
          <text x="160" y={blockY + 28} textAnchor="middle" fill="#fef3c7" fontSize="9" fontFamily="monospace">
            Wood (10kg)
          </text>

          {/* Brick */}
          {placement === 'on-block' && (
            <rect x="142" y={blockY - 18} width="36" height="18" rx="2" fill="#e11d48" stroke="#fda4af" />
          )}
          {placement === 'in-water' && (
            <rect x="255" y="156" width="36" height="18" rx="2" fill="#e11d48" stroke="#fda4af" />
          )}

          <polyline points="20,25 20,175 340,175 340,25" fill="none" stroke="#64748b" strokeWidth="3" />
        </svg>

        <div className="grid grid-cols-3 gap-2 text-xs font-mono pt-2">
          <div className="rounded bg-lab-panel p-2">
            Block Draft: <strong className="text-amber-300">{(state.blockSubmergedFraction * 100).toFixed(0)}%</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            Total Displaced: <strong className="text-cyan-400">{state.displacedLiters.toFixed(2)} L</strong>
          </div>
          <div className="rounded bg-lab-panel p-2">
            Δ Waterline: <strong>{state.deltaFromOnBlockMm.toFixed(1)} mm</strong>
          </div>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY: Floating draft satisfies ρ_w·V_sub = (M_block + M_cargo). Moving brick off block
          reduces block draft AND drops global tank level by m_brick·(1/ρ_w - 1/ρ_brick).
        </div>
      )}

      <button
        type="button"
        disabled={visited.size < 3}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: visited.size,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Tested all 3 brick-block equilibrium states and verified draft vs global waterline shifts.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Buoyancy Lab (Inspect all 3 states: {visited.size}/3)
      </button>
    </div>
  );
};

export default BrickFloatingBlockGame;
