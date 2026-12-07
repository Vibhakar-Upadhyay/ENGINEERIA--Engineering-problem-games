import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  BridgeEdge,
  CLASSIC_BRIDGES,
  RegionId,
  analyzeEulerianWalk,
} from '@/engines/electrical-math/sevenBridges';
import { RotateCcw } from 'lucide-react';

const REGION_POS: Record<RegionId, { x: number; y: number; label: string }> = {
  N: { x: 180, y: 36, label: 'North Bank' },
  I: { x: 180, y: 110, label: 'Kneiphof Island' },
  S: { x: 180, y: 184, label: 'South Bank' },
  E: { x: 310, y: 110, label: 'East Bank' },
};

const BRIDGE_CURVE: Record<string, { mx: number; my: number }> = {
  b1: { mx: 135, my: 72 },
  b2: { mx: 225, my: 72 },
  b3: { mx: 135, my: 148 },
  b4: { mx: 225, my: 148 },
  b5: { mx: 245, my: 110 },
  b6: { mx: 265, my: 55 },
  b7: { mx: 265, my: 165 },
};

export const SevenBridgesGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [edges, setEdges] = useState<BridgeEdge[]>(() =>
    CLASSIC_BRIDGES.map((e) => ({ ...e }))
  );
  const [currentRegion, setCurrentRegion] = useState<RegionId | null>(null);
  const [usedEdgeIds, setUsedEdgeIds] = useState<string[]>([]);
  const [exploredClassicDeadEnd, setExploredClassicDeadEnd] = useState(false);

  const analysis = useMemo(() => analyzeEulerianWalk(edges), [edges]);
  const activeCount = edges.filter((e) => e.active).length;

  const availableBridges = currentRegion
    ? edges.filter(
        (e) =>
          e.active &&
          !usedEdgeIds.includes(e.id) &&
          (e.u === currentRegion || e.v === currentRegion)
      )
    : [];

  const isStuck = currentRegion !== null && usedEdgeIds.length < activeCount && availableBridges.length === 0;

  const handleCrossBridge = (edge: BridgeEdge) => {
    if (!currentRegion || usedEdgeIds.includes(edge.id)) return;
    if (edge.u !== currentRegion && edge.v !== currentRegion) return;
    const nextReg = edge.u === currentRegion ? edge.v : edge.u;
    const nextUsed = [...usedEdgeIds, edge.id];
    setCurrentRegion(nextReg);
    setUsedEdgeIds(nextUsed);

    const remainingFromNext = edges.filter(
      (e) =>
        e.active &&
        !nextUsed.includes(e.id) &&
        (e.u === nextReg || e.v === nextReg)
    );

    if (nextUsed.length === activeCount) {
      onLogEvent({
        action: `Completed Eulerian Walk (${activeCount} bridges)`,
        detail: `Modified graph has ${analysis.oddCount} odd-degree vertices.`,
        status: 'valid',
      });
      onComplete({
        completed: true,
        score: 100,
        moves: nextUsed.length,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Traversed all ${activeCount} bridges once on the Eulerian-valid variant (odd vertices: ${analysis.oddCount}).`,
      });
    } else if (remainingFromNext.length === 0) {
      if (activeCount === 7 && analysis.oddCount === 4) {
        setExploredClassicDeadEnd(true);
      }
      onLogEvent({
        action: `Trapped at ${REGION_POS[nextReg].label}`,
        detail: `Crossed ${nextUsed.length}/${activeCount} bridges with no unvisited exit!`,
        status: 'invalid',
      });
    } else {
      onLogEvent({
        action: `Cross ${edge.label} → ${REGION_POS[nextReg].label}`,
        detail: `${nextUsed.length}/${activeCount} bridges used.`,
        status: 'info',
      });
    }
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2 text-xs">
          <div className="font-semibold text-amber-200">
            Custom Topology Editor: Toggle Bridges to Repair Odd Degrees (Classic = all 7 active)
          </div>
          <div className="flex flex-wrap gap-2">
            {edges.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => {
                  setEdges((prev) =>
                    prev.map((x) => (x.id === e.id ? { ...x, active: !x.active } : x))
                  );
                  setCurrentRegion(null);
                  setUsedEdgeIds([]);
                }}
                className={`rounded border px-2 py-1 font-mono ${
                  e.active
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-lab-border bg-lab-panel text-lab-muted line-through'
                }`}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Crossed: <strong className="text-cyan-400">{usedEdgeIds.length}/{activeCount}</strong>
          </span>
          <span
            className={`rounded-lg border px-3 py-1.5 ${
              analysis.hasEulerPath
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            Odd-Degree Nodes: <strong>{analysis.oddCount}</strong> (
            {analysis.hasEulerPath ? 'Euler Path Exists' : 'IMPOSSIBLE > 2'})
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setCurrentRegion(null);
            setUsedEdgeIds([]);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-muted hover:text-lab-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart Walk
        </button>
      </div>

      {/* Interactive Map / Graph */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 380 220" className="w-full h-56" aria-label="Konigsberg bridges map">
          {edges
            .filter((e) => e.active)
            .map((e) => {
              const p1 = REGION_POS[e.u];
              const p2 = REGION_POS[e.v];
              const ctrl = BRIDGE_CURVE[e.id];
              const used = usedEdgeIds.includes(e.id);
              const usable =
                currentRegion !== null &&
                !used &&
                (e.u === currentRegion || e.v === currentRegion);
              return (
                <g
                  key={e.id}
                  onClick={() => usable && handleCrossBridge(e)}
                  className={usable ? 'cursor-pointer' : ''}
                >
                  <path
                    d={`M ${p1.x},${p1.y} Q ${ctrl.mx},${ctrl.my} ${p2.x},${p2.y}`}
                    fill="none"
                    stroke={used ? '#334155' : usable ? '#06b6d4' : '#64748b'}
                    strokeWidth={usable ? 5 : 3}
                    strokeDasharray={used ? '4 3' : undefined}
                  />
                  <circle cx={ctrl.mx} cy={ctrl.my} r="8" fill="#0f172a" stroke={usable ? '#22d3ee' : '#475569'} />
                  <text
                    x={ctrl.mx}
                    y={ctrl.my + 3}
                    textAnchor="middle"
                    fill={used ? '#64748b' : usable ? '#67e8f9' : '#cbd5e1'}
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {e.id}
                  </text>
                </g>
              );
            })}

          {(Object.keys(REGION_POS) as RegionId[]).map((rid) => {
            const pos = REGION_POS[rid];
            const isHere = currentRegion === rid;
            const deg = analysis.degrees[rid];
            return (
              <g
                key={rid}
                onClick={() => {
                  if (currentRegion === null) setCurrentRegion(rid);
                }}
                className={currentRegion === null ? 'cursor-pointer' : ''}
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="20"
                  fill={isHere ? '#06b6d4' : '#1e293b'}
                  stroke={isHere ? '#67e8f9' : deg % 2 === 1 ? '#f59e0b' : '#10b981'}
                  strokeWidth="2.5"
                />
                <text
                  x={pos.x}
                  y={pos.y - 2}
                  textAnchor="middle"
                  fill={isHere ? '#0f172a' : '#f8fafc'}
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {rid}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 10}
                  textAnchor="middle"
                  fill={isHere ? '#0f172a' : '#f59e0b'}
                  fontSize="7"
                  fontFamily="monospace"
                >
                  deg={deg}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="text-xs font-mono text-center text-lab-muted pt-1">
          {currentRegion === null
            ? 'Click any landmass node (N, S, I, or E) to start walking.'
            : isStuck
            ? `Dead end at ${REGION_POS[currentRegion].label} after ${usedEdgeIds.length}/${activeCount} bridges!`
            : `Currently on ${REGION_POS[currentRegion].label} — click a highlighted cyan bridge to cross.`}
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Degree Audit: N={analysis.degrees.N}, S={analysis.degrees.S}, I={analysis.degrees.I},
          E={analysis.degrees.E}. Euler’s Theorem requires ≤ 2 odd-degree vertices; Königsberg has{' '}
          {analysis.oddCount}.
        </div>
      )}

      {analysis.oddCount === 4 && (
        <button
          type="button"
          disabled={!exploredClassicDeadEnd}
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: usedEdgeIds.length,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText:
                'Confirmed empirically and via vertex-degree parity (degrees 5,3,3,3 → 4 odd nodes) why the classic 7-bridge walk has no single-use solution.',
            })
          }
          className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          Confirm Euler Impossibility Theorem (Walk until trapped at 6/7 bridges first)
        </button>
      )}
    </div>
  );
};

export default SevenBridgesGame;
