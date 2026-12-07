import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import { solveResistorGrid } from '@/engines/electrical-math/infiniteResistorGrid';
import { Zap } from 'lucide-react';

export const InfiniteResistorGridGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [gridSize, setGridSize] = useState(5);
  const [resistorOhms, setResistorOhms] = useState(1);
  const [nodeA, setNodeA] = useState<number | undefined>(undefined);
  const [nodeB, setNodeB] = useState<number | undefined>(undefined);
  const [testedSizes, setTestedSizes] = useState<Set<number>>(new Set([5]));

  const solution = useMemo(
    () => solveResistorGrid(gridSize, resistorOhms, nodeA, nodeB),
    [gridSize, resistorOhms, nodeA, nodeB]
  );

  const handleSizeChange = (n: number) => {
    setGridSize(n);
    setNodeA(undefined);
    setNodeB(undefined);
    setTestedSizes((prev) => new Set(prev).add(n));
    onLogEvent({
      action: `Solve ${n}×${n} Resistor Grid`,
      detail: `Finite approximation updated.`,
      status: 'info',
    });
  };

  const handleSelectNode = (idx: number) => {
    if (idx === solution.nodeB) return;
    if (idx === solution.nodeA) return;
    // Alternate moving A or B cleanly: click sets A, shift-click sets B (or toggle button)
    setNodeA(idx);
    onLogEvent({
      action: `Move +1A Probe to Node (${Math.floor(idx / gridSize)},${idx % gridSize})`,
      detail: `Updated KCL nodal solve.`,
      status: 'valid',
    });
  };

  const maxV = Math.max(0.001, ...solution.voltages);

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Exact KCL nodal analysis on finite N×N grids (approximations converging toward the infinite-lattice adjacent limit R/2 = {(resistorOhms / 2).toFixed(3)} Ω).
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Grid Size N×N: <strong className="font-mono text-cyan-400">{gridSize}×{gridSize}</strong>
          </span>
          <input
            type="range"
            min={2}
            max={customMode ? 11 : 9}
            value={gridSize}
            onChange={(e) => handleSizeChange(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Edge Resistance R: <strong className="font-mono text-amber-400">{resistorOhms} Ω</strong>
          </span>
          <input
            type="range"
            min={1}
            max={10}
            value={resistorOhms}
            onChange={(e) => setResistorOhms(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">FINITE R_eq</div>
          <div className="text-xl font-bold text-cyan-400">
            {solution.equivalentResistance.toFixed(4)} Ω
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">INFINITE LIMIT (ADJ)</div>
          <div className="text-xl font-bold text-emerald-400">
            {solution.infiniteAdjacentLimit.toFixed(4)} Ω
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">BOUNDARY GAP</div>
          <div className="text-xl font-bold text-amber-300">
            +{(solution.equivalentResistance - solution.infiniteAdjacentLimit).toFixed(4)} Ω
          </div>
        </div>
      </div>

      {/* Interactive Grid SVG */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4 flex justify-center">
        <svg viewBox="0 0 300 300" className="w-full max-w-sm h-72" aria-label="Resistor grid network">
          {solution.edges.map((e, i) => {
            const r1 = Math.floor(e.u / gridSize);
            const c1 = e.u % gridSize;
            const r2 = Math.floor(e.v / gridSize);
            const c2 = e.v % gridSize;
            const pad = 28;
            const step = (300 - 2 * pad) / (gridSize - 1);
            const x1 = pad + c1 * step;
            const y1 = pad + r1 * step;
            const x2 = pad + c2 * step;
            const y2 = pad + r2 * step;
            const mag = Math.min(1, Math.abs(e.currentAmps) * 2.2);
            return (
              <g key={i}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={mag > 0.35 ? '#06b6d4' : '#334155'}
                  strokeWidth={1.5 + mag * 3.5}
                  opacity={0.4 + mag * 0.6}
                />
                {xrayEnabled && Math.abs(e.currentAmps) > 0.08 && (
                  <text
                    x={(x1 + x2) / 2}
                    y={(y1 + y2) / 2 - 2}
                    textAnchor="middle"
                    fill="#38bdf8"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {Math.abs(e.currentAmps).toFixed(2)}A
                  </text>
                )}
              </g>
            );
          })}

          {solution.voltages.map((v, idx) => {
            const r = Math.floor(idx / gridSize);
            const c = idx % gridSize;
            const pad = 28;
            const step = (300 - 2 * pad) / (gridSize - 1);
            const x = pad + c * step;
            const y = pad + r * step;
            const isA = idx === solution.nodeA;
            const isB = idx === solution.nodeB;
            return (
              <g key={idx} onClick={() => handleSelectNode(idx)} className="cursor-pointer">
                <circle
                  cx={x}
                  cy={y}
                  r={isA || isB ? 8 : 5.5}
                  fill={isA ? '#f59e0b' : isB ? '#10b981' : '#1e293b'}
                  stroke={isA ? '#fde68a' : isB ? '#6ee7b7' : '#64748b'}
                  strokeWidth="1.5"
                />
                {xrayEnabled && (
                  <text
                    x={x}
                    y={y - 9}
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {(v / maxV).toFixed(2)}V
                  </text>
                )}
                {(isA || isB) && (
                  <text
                    x={x}
                    y={y + 3}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="7"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {isA ? '+' : '-'}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <button
        type="button"
        disabled={testedSizes.size < 2}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: testedSizes.size,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Solved KCL nodal grids across ${testedSizes.size} sizes, observing finite R_eq converge toward R/2 = ${solution.infiniteAdjacentLimit.toFixed(3)} Ω.`,
          })
        }
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        <Zap className="h-4 w-4" />
        Verify Asymptotic Convergence (Test ≥ 2 grid sizes: {testedSizes.size}/2)
      </button>
    </div>
  );
};

export default InfiniteResistorGridGame;
