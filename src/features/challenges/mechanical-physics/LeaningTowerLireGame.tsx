import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  LireBlock,
  buildOptimalHarmonicStack,
  evaluateLireStability,
  harmonicMaxOverhang,
} from '@/engines/mechanical-physics/leaningTowerLire';
import { Layers, RotateCcw, Sparkles } from 'lucide-react';

export const LeaningTowerLireGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [blockCount, setBlockCount] = useState(4);
  const [blocks, setBlocks] = useState<LireBlock[]>(() => [
    { id: 1, leftX: 0.05 },
    { id: 2, leftX: 0.2 },
    { id: 3, leftX: 0.4 },
    { id: 4, leftX: 0.7 },
  ]);

  const report = useMemo(() => evaluateLireStability(blocks), [blocks]);

  const updateBlockCount = (n: number) => {
    setBlockCount(n);
    setBlocks(
      Array.from({ length: n }, (_, i) => ({
        id: i + 1,
        leftX: Number((i * 0.15).toFixed(2)),
      }))
    );
  };

  const nudgeBlock = (index: number, leftX: number) => {
    setBlocks((prev) =>
      prev.map((b, i) => (i === index ? { ...b, leftX } : b))
    );
  };

  const targetOverhang = 1.0; // Exceed 1 full block length past table edge!
  const solved = report.stable && report.maxOverhangL > targetOverhang;

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3 text-xs">
          <label className="text-amber-200 flex items-center gap-3">
            Block Count N: <strong className="font-mono">{blockCount}</strong>
            <input
              type="range"
              min={4}
              max={8}
              value={blockCount}
              onChange={(e) => updateBlockCount(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-amber-300">
            Harmonic Limit H_{blockCount}/2 = {harmonicMaxOverhang(blockCount).toFixed(3)} L
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex gap-3">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Overhang:{' '}
            <strong className={report.maxOverhangL > 1 ? 'text-emerald-400' : 'text-cyan-400'}>
              {report.maxOverhangL.toFixed(3)} L
            </strong>{' '}
            (Goal &gt; 1.000 L)
          </span>
          <span
            className={`rounded-lg border px-3 py-1.5 ${
              report.stable
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            {report.stable ? 'EQUILIBRIUM STABLE' : `TIPPING AT BLOCK #${(report.firstFailingBlockIndex ?? 0) + 1}`}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setBlocks(buildOptimalHarmonicStack(blockCount))}
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-cyan-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Harmonic Optimum
          </button>
          <button
            type="button"
            onClick={() => updateBlockCount(blockCount)}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Block Stack SVG */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 380 185" className="w-full h-48" aria-label="Leaning tower of Lire">
          {/* Table occupying x <= 1.0 (maps x=0..2.5 to px 40..340) */}
          <rect x="20" y="150" width="140" height="25" fill="#334155" />
          <line x1="160" y1="20" x2="160" y2="175" stroke="#f59e0b" strokeDasharray="3 3" strokeWidth="1" />
          <text x="164" y="170" fill="#f59e0b" fontSize="9" fontFamily="monospace">
            Table Edge (x=1.0L)
          </text>

          {blocks.map((b, idx) => {
            const pxX = 40 + b.leftX * 120;
            const pxW = 120; // 1.0 L = 120 px
            const pxY = 132 - idx * 18;
            const comInfo = report.cumulativeComs[idx];
            const ok = comInfo?.ok ?? true;
            return (
              <g key={b.id}>
                <rect
                  x={pxX}
                  y={pxY}
                  width={pxW}
                  height="16"
                  rx="2"
                  fill={ok ? '#06b6d4' : '#f43f5e'}
                  fillOpacity="0.3"
                  stroke={ok ? '#22d3ee' : '#fb7185'}
                  strokeWidth="1.5"
                />
                <text x={pxX + 8} y={pxY + 11} fill="#e2e8f0" fontSize="8" fontFamily="monospace">
                  B{idx + 1}
                </text>
                {xrayEnabled && comInfo && (
                  <circle cx={40 + comInfo.comX * 120} cy={pxY + 8} r="3" fill="#f59e0b" />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Individual Block Offset Sliders */}
      <div className="space-y-2 rounded-xl border border-lab-border bg-lab-panel p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-lab-text mb-1">
          <Layers className="h-4 w-4 text-cyan-400" />
          Adjust Horizontal Position (Bottom → Top)
        </div>
        {[...blocks].reverse().map((b, revIdx) => {
          const idx = blocks.length - 1 - revIdx;
          return (
            <label key={b.id} className="flex items-center gap-3 text-xs font-mono">
              <span className="w-20 text-lab-muted">Block #{idx + 1}:</span>
              <input
                type="range"
                min={0}
                max={1.6}
                step={0.01}
                value={b.leftX}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  nudgeBlock(idx, val);
                  onLogEvent({
                    action: `Slide Block #${idx + 1} to x=${val.toFixed(2)}L`,
                    detail: `Overhang: ${report.maxOverhangL.toFixed(3)}L`,
                    status: report.stable ? 'valid' : 'invalid',
                  });
                }}
                className="flex-1 accent-cyan-400"
              />
              <span className="w-20 text-right text-cyan-300">
                tip {(b.leftX + 1).toFixed(2)}L
              </span>
            </label>
          );
        })}
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY: Amber dots mark the cumulative center of mass of each block + all blocks above it.
          Stability holds iff every amber dot stays inside the block immediately below it!
        </div>
      )}

      <button
        type="button"
        disabled={!solved}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: blocks.length,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Built a stable ${blocks.length}-block cantilever overhanging by ${report.maxOverhangL.toFixed(3)} L (> 1.0 L)!`,
            optimalComparison: `Theoretical harmonic limit for ${blocks.length} blocks is ${report.harmonicLimitL.toFixed(3)} L.`,
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Verify Stable &gt; 1.0 L Overhang (Current: {report.maxOverhangL.toFixed(3)} L, {report.stable ? 'Stable' : 'Unstable'})
      </button>
    </div>
  );
};

export default LeaningTowerLireGame;
