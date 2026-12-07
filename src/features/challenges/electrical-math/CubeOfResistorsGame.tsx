import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  CUBE_EDGES,
  CUBE_VERTICES,
  CubeTerminalConfig,
  solveResistorCube,
} from '@/engines/electrical-math/cubeOfResistors';

// Simple oblique 3D->2D projection for the 8 cube vertices
function projectVertex([x, y, z]: [number, number, number]): { px: number; py: number } {
  const px = 95 + x * 115 + z * 55;
  const py = 165 - y * 105 - z * 45;
  return { px, py };
}

export const CubeOfResistorsGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [config, setConfig] = useState<CubeTerminalConfig>('body-diagonal');
  const [resistorOhms, setResistorOhms] = useState(6); // 6 Ω makes 5R/6 = 5 Ω cleanly!
  const [testedConfigs, setTestedConfigs] = useState<Set<CubeTerminalConfig>>(
    new Set(['body-diagonal'])
  );

  const solved = useMemo(
    () => solveResistorCube(config, resistorOhms),
    [config, resistorOhms]
  );

  const selectConfig = (c: CubeTerminalConfig) => {
    setConfig(c);
    setTestedConfigs((prev) => new Set(prev).add(c));
    const res = solveResistorCube(c, resistorOhms);
    onLogEvent({
      action: `Select Terminals: ${c}`,
      detail: `R_eq = ${res.exactFractionLabel} = ${res.equivalentResistance.toFixed(3)} Ω (at R=${resistorOhms}Ω).`,
      status: 'valid',
    });
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3 text-xs">
          <label className="text-amber-200 flex items-center gap-3">
            Edge Resistor R: <strong className="font-mono">{resistorOhms} Ω</strong>
            <input
              type="range"
              min={1}
              max={24}
              value={resistorOhms}
              onChange={(e) => setResistorOhms(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {(
          [
            { id: 'body-diagonal', label: 'Opposite Corners (5R/6)' },
            { id: 'face-diagonal', label: 'Face Diagonal (3R/4)' },
            { id: 'adjacent-edge', label: 'Adjacent Edge (7R/12)' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => selectConfig(item.id)}
            className={`rounded-xl border p-3 text-xs font-semibold transition-colors ${
              config === item.id
                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                : 'border-lab-border bg-lab-panel text-lab-muted hover:text-lab-text'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 3D Wireframe Cube */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4 flex flex-col items-center gap-3">
        <svg viewBox="0 0 340 200" className="w-full max-w-md h-56" aria-label="3D resistor cube">
          {solved.edgeCurrents.map((e, idx) => {
            const p1 = projectVertex(CUBE_VERTICES[e.u]);
            const p2 = projectVertex(CUBE_VERTICES[e.v]);
            const mag = Math.abs(e.currentAmps);
            return (
              <g key={idx}>
                <line
                  x1={p1.px}
                  y1={p1.py}
                  x2={p2.px}
                  y2={p2.py}
                  stroke={mag > 0.2 ? '#06b6d4' : mag > 0.01 ? '#38bdf8' : '#475569'}
                  strokeWidth={1.5 + mag * 7}
                  opacity={mag > 0.01 ? 0.95 : 0.45}
                />
                {xrayEnabled && mag > 0.01 && (
                  <text
                    x={(p1.px + p2.px) / 2}
                    y={(p1.py + p2.py) / 2 - 3}
                    textAnchor="middle"
                    fill="#fbbf24"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    {mag.toFixed(2)}A
                  </text>
                )}
              </g>
            );
          })}

          {CUBE_VERTICES.map((v, idx) => {
            const p = projectVertex(v);
            const isA = idx === solved.terminalA;
            const isB = idx === solved.terminalB;
            return (
              <g key={idx}>
                <circle
                  cx={p.px}
                  cy={p.py}
                  r={isA || isB ? 8 : 5.5}
                  fill={isA ? '#f59e0b' : isB ? '#10b981' : '#1e293b'}
                  stroke={isA || isB ? '#ffffff' : '#94a3b8'}
                  strokeWidth="1.5"
                />
                <text
                  x={p.px + 10}
                  y={p.py + 3}
                  fill="#cbd5e1"
                  fontSize="8"
                  fontFamily="monospace"
                >
                  {isA ? 'A(+1A)' : isB ? 'B(0V)' : xrayEnabled ? `${solved.voltages[idx].toFixed(2)}V` : `N${idx}`}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="grid grid-cols-3 gap-3 w-full text-xs font-mono text-center">
          <div className="rounded bg-lab-panel p-2.5">
            Edge R: <strong>{resistorOhms} Ω</strong>
          </div>
          <div className="rounded bg-lab-panel p-2.5">
            Exact Formula: <strong className="text-amber-300">{solved.exactFractionLabel}</strong>
          </div>
          <div className="rounded bg-lab-panel p-2.5">
            KCL R_eq: <strong className="text-cyan-400">{solved.equivalentResistance.toFixed(4)} Ω</strong>
          </div>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Equipotential Symmetry: Nodes sharing identical distance/symmetry from A and B
          hold identical KCL voltage and carry zero current on edges between them!
        </div>
      )}

      <button
        type="button"
        disabled={testedConfigs.size < 3}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: testedConfigs.size,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Verified exact KCL equivalent resistances across all 3 cube symmetries (5R/6, 3R/4, and 7R/12) across ${CUBE_EDGES.length} resistors.`,
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Verify All 3 Symmetry Cases (Tested {testedConfigs.size}/3 configurations)
      </button>
    </div>
  );
};

export default CubeOfResistorsGame;
