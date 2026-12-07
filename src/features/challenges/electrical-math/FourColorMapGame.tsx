import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  PLANAR_MAPS,
  findColoringConflicts,
  isMapProperlyColored,
  solveFourColorBacktracking,
} from '@/engines/electrical-math/fourColorMap';
import { Palette, RotateCcw } from 'lucide-react';

const PALETTE = [
  { id: 1, name: 'Cyan', hex: '#06b6d4' },
  { id: 2, name: 'Amber', hex: '#f59e0b' },
  { id: 3, name: 'Emerald', hex: '#10b981' },
  { id: 4, name: 'Violet', hex: '#a78bfa' },
];

export const FourColorMapGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [presetIdx, setPresetIdx] = useState(0);
  const [activeColor, setActiveColor] = useState(1);
  const [colors, setColors] = useState<Record<string, number>>({});

  const preset = PLANAR_MAPS[presetIdx];
  const conflicts = useMemo(
    () => findColoringConflicts(preset.regions, colors),
    [preset.regions, colors]
  );
  const validComplete = isMapProperlyColored(preset.regions, colors);

  const handlePaintRegion = (regionId: string) => {
    const next = { ...colors, [regionId]: activeColor };
    setColors(next);
    const nextConflicts = findColoringConflicts(preset.regions, next);
    const hasConflictForRegion = nextConflicts.some(
      ([a, b]) => a === regionId || b === regionId
    );
    onLogEvent({
      action: `Paint Region ${regionId} (${PALETTE[activeColor - 1].name})`,
      detail: hasConflictForRegion
        ? 'Adjacent border color conflict detected!'
        : 'Valid coloring step.',
      status: hasConflictForRegion ? 'invalid' : 'valid',
    });

    if (isMapProperlyColored(preset.regions, next)) {
      onComplete({
        completed: true,
        score: 100,
        moves: Object.keys(next).length,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Properly 4-colored "${preset.name}" (${preset.regions.length} regions) with zero adjacent border conflicts!`,
      });
    }
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="flex flex-wrap gap-2">
          {PLANAR_MAPS.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setPresetIdx(idx);
                setColors({});
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                presetIdx === idx
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-lab-border bg-lab-panel text-lab-muted'
              }`}
            >
              Map: {m.name}
            </button>
          ))}
        </div>
      )}

      {/* 4-Color Palette */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lab-border bg-lab-panel p-4">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-semibold text-lab-text">4-Color Brush:</span>
          {PALETTE.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveColor(c.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-transform ${
                activeColor === c.id ? 'scale-105 ring-2 ring-white border-white' : 'border-lab-border opacity-80'
              }`}
              style={{ backgroundColor: `${c.hex}33`, color: c.hex }}
            >
              {c.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setColors({})}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-bg px-3 py-1.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Map
        </button>
      </div>

      {/* Planar Map + Dual Adjacency Graph */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 360 220" className="w-full h-60" aria-label="Four color planar map">
          {preset.regions.map((r) => {
            const cId = colors[r.id];
            const fill = cId ? PALETTE[cId - 1].hex : '#1e293b';
            const inConflict = conflicts.some(([a, b]) => a === r.id || b === r.id);
            return (
              <g
                key={r.id}
                onClick={() => handlePaintRegion(r.id)}
                className="cursor-pointer"
                role="button"
                aria-label={`Region ${r.label}`}
              >
                <path
                  d={r.pathD}
                  fill={fill}
                  fillOpacity={cId ? 0.55 : 0.9}
                  stroke={inConflict ? '#f43f5e' : '#94a3b8'}
                  strokeWidth={inConflict ? 3 : 1.8}
                />
                <text
                  x={r.cx}
                  y={r.cy}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {r.label}
                </text>
              </g>
            );
          })}

          {/* Dual Adjacency Graph Overlay in Concept X-Ray */}
          {xrayEnabled &&
            preset.regions.flatMap((r) =>
              r.neighbors
                .filter((nb) => r.id < nb)
                .map((nb) => {
                  const nReg = preset.regions.find((x) => x.id === nb)!;
                  const clash = colors[r.id] && colors[r.id] === colors[nb];
                  return (
                    <line
                      key={`${r.id}-${nb}`}
                      x1={r.cx}
                      y1={r.cy}
                      x2={nReg.cx}
                      y2={nReg.cy}
                      stroke={clash ? '#f43f5e' : '#f8fafc'}
                      strokeWidth={clash ? 2.5 : 1}
                      strokeDasharray="3 2"
                      opacity={0.7}
                      pointerEvents="none"
                    />
                  );
                })
            )}
        </svg>

        <div className="flex items-center justify-between text-xs font-mono pt-2">
          <span>
            Colored: {Object.keys(colors).length}/{preset.regions.length} regions
          </span>
          <span className={conflicts.length > 0 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
            Conflicts: {conflicts.length}
          </span>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted flex items-center justify-between gap-2">
          <span>
            X-RAY Planar Dual Graph: Dashed lines connect regions sharing a boundary segment.
          </span>
          <button
            type="button"
            onClick={() => {
              const auto = solveFourColorBacktracking(preset.regions);
              if (auto) setColors(auto);
            }}
            className="shrink-0 rounded bg-cyan-500/20 border border-cyan-500/40 px-2.5 py-1 text-cyan-300"
          >
            Run Backtrack Coloring
          </button>
        </div>
      )}

      {validComplete && (
        <button
          type="button"
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: preset.regions.length,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText: `Valid 4-coloring verified on ${preset.name}.`,
            })
          }
          className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950"
        >
          Confirm Valid 4-Coloring
        </button>
      )}
    </div>
  );
};

export default FourColorMapGame;
