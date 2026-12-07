import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  computeTourLength,
  generateCities,
  nearestNeighborTour,
  solveExactTSP,
  twoOptImprove,
} from '@/engines/computer-science/travellingSalesman';
import { MapPin, RotateCcw, Sparkles } from 'lucide-react';

export const TravellingSalesmanGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [cityCount, setCityCount] = useState(7);
  const [seed, setSeed] = useState(1);
  const cities = useMemo(() => generateCities(cityCount, seed), [cityCount, seed]);
  const [route, setRoute] = useState<number[]>([0]);
  const [showOverlay, setShowOverlay] = useState<'none' | 'greedy' | 'optimal'>('none');

  const greedyTour = useMemo(() => nearestNeighborTour(cities, 0), [cities]);
  const heuristic2Opt = useMemo(() => twoOptImprove(cities, greedyTour), [cities, greedyTour]);
  const exactResult = useMemo(() => solveExactTSP(cities), [cities]);

  const greedyLen = computeTourLength(cities, greedyTour);
  const twoOptLen = computeTourLength(cities, heuristic2Opt);
  const benchmarkLen = exactResult ? exactResult.length : twoOptLen;

  const isClosedComplete = route.length === cities.length;
  const userLen = isClosedComplete ? computeTourLength(cities, route) : 0;

  const handleCityClick = (id: number) => {
    if (route.includes(id)) {
      if (route[route.length - 1] === id && route.length > 1) {
        setRoute((prev) => prev.slice(0, -1));
      }
      return;
    }
    const next = [...route, id];
    setRoute(next);
    onLogEvent({
      action: `Visit City ${cities[id].label}`,
      detail: `Stop ${next.length}/${cities.length}`,
      status: 'info',
    });

    if (next.length === cities.length) {
      const len = computeTourLength(cities, next);
      const ratio = benchmarkLen / len;
      const score = Math.max(55, Math.min(100, Math.round(ratio * 100)));
      onLogEvent({
        action: 'Closed TSP Tour Completed',
        detail: `Tour length: ${len.toFixed(1)} vs benchmark ${benchmarkLen.toFixed(1)}.`,
        status: len <= benchmarkLen * 1.03 ? 'valid' : 'suboptimal',
      });
      onComplete({
        completed: true,
        score,
        moves: next.length,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Completed ${cities.length}-city closed tour of distance ${len.toFixed(1)} units.`,
        optimalComparison: exactResult
          ? `Exact brute-force optimum is ${exactResult.length.toFixed(1)} (Greedy NN: ${greedyLen.toFixed(1)}).`
          : `2-opt heuristic reference is ${twoOptLen.toFixed(1)} (Greedy NN: ${greedyLen.toFixed(1)}).`,
      });
    }
  };

  const resetMap = (newSeed = seed, newCount = cityCount) => {
    setSeed(newSeed);
    setCityCount(newCount);
    setRoute([0]);
  };

  const overlayTour =
    showOverlay === 'greedy'
      ? greedyTour
      : showOverlay === 'optimal'
      ? exactResult?.tour ?? heuristic2Opt
      : null;

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <label className="text-xs text-amber-200 flex items-center gap-3">
            City Count: <strong className="font-mono">{cityCount}</strong>
            <input
              type="range"
              min={5}
              max={13}
              value={cityCount}
              onChange={(e) => resetMap(seed, Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-xs text-amber-300">
            {cityCount <= 9 ? 'Exact Brute Force Active' : 'Heuristic 2-Opt Mode (N > 9)'}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Visited: <strong className="text-cyan-400">{route.length}/{cities.length}</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Your Tour:{' '}
            <strong className="text-lab-text">
              {isClosedComplete ? userLen.toFixed(1) : 'Incomplete'}
            </strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Greedy NN: <strong className="text-amber-300">{greedyLen.toFixed(1)}</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            {exactResult ? 'Exact Opt:' : '2-Opt:'}{' '}
            <strong className="text-emerald-400">{benchmarkLen.toFixed(1)}</strong>
          </span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRoute([0])}
            className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-muted hover:text-lab-text"
          >
            Clear Route
          </button>
          <button
            type="button"
            onClick={() => resetMap(seed + 1, cityCount)}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-muted hover:text-lab-text"
          >
            <RotateCcw className="h-3 w-3" />
            New Map
          </button>
        </div>
      </div>

      {/* Interactive SVG Map */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-3">
        <svg viewBox="0 0 100 100" className="w-full h-72 sm:h-80" aria-label="TSP city network">
          {/* Reference Overlay Tour */}
          {overlayTour && (
            <polygon
              points={overlayTour.map((id) => `${cities[id].x},${cities[id].y}`).join(' ')}
              fill="none"
              stroke={showOverlay === 'greedy' ? '#f59e0b' : '#10b981'}
              strokeWidth="0.9"
              strokeDasharray="2 1.5"
            />
          )}

          {/* User edges */}
          {route.length > 1 && (
            <polyline
              points={route.map((id) => `${cities[id].x},${cities[id].y}`).join(' ')}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="1.2"
            />
          )}
          {isClosedComplete && (
            <line
              x1={cities[route[route.length - 1]].x}
              y1={cities[route[route.length - 1]].y}
              x2={cities[route[0]].x}
              y2={cities[route[0]].y}
              stroke="#06b6d4"
              strokeWidth="1.2"
              strokeDasharray="1.5 1"
            />
          )}

          {/* City Nodes */}
          {cities.map((c) => {
            const idx = route.indexOf(c.id);
            const isVisited = idx !== -1;
            const isStart = idx === 0;
            return (
              <g
                key={c.id}
                onClick={() => handleCityClick(c.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`City ${c.label}`}
              >
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isStart ? 3.5 : 2.8}
                  fill={isStart ? '#f59e0b' : isVisited ? '#06b6d4' : '#1e293b'}
                  stroke={isVisited ? '#67e8f9' : '#64748b'}
                  strokeWidth="0.7"
                />
                <text
                  x={c.x}
                  y={c.y - 4}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="3.4"
                  fontFamily="monospace"
                >
                  {c.label}
                  {isVisited ? `(${idx + 1})` : ''}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-lab-muted flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-cyan-400" />
          Click unvisited cities from A to close loop. Compare overlays:
        </span>
        <button
          type="button"
          onClick={() => setShowOverlay((v) => (v === 'greedy' ? 'none' : 'greedy'))}
          className={`rounded-lg border px-2.5 py-1 ${
            showOverlay === 'greedy'
              ? 'border-amber-400 bg-amber-500/20 text-amber-300'
              : 'border-lab-border bg-lab-panel text-lab-muted'
          }`}
        >
          Overlay Greedy NN
        </button>
        <button
          type="button"
          onClick={() => setShowOverlay((v) => (v === 'optimal' ? 'none' : 'optimal'))}
          className={`rounded-lg border px-2.5 py-1 ${
            showOverlay === 'optimal'
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
              : 'border-lab-border bg-lab-panel text-lab-muted'
          }`}
        >
          Overlay {exactResult ? 'Exact Optimal' : '2-Opt Heuristic'}
        </button>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted space-y-1">
          <div className="flex items-center gap-1.5 text-cyan-300 font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            X-RAY Combinatorial Search Space
          </div>
          <div>
            Undirected Hamiltonian cycles = ({cities.length}-1)!/2 ={' '}
            {cities.length <= 11
              ? Array.from({ length: cities.length - 1 }, (_, i) => i + 1)
                  .reduce((a, b) => a * b, 1) / 2
              : '> 19,958,400'}{' '}
            distinct tours.
          </div>
        </div>
      )}
    </div>
  );
};

export default TravellingSalesmanGame;
