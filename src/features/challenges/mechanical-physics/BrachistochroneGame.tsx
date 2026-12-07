import React, { useEffect, useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  TrackCurveId,
  compareAllBrachistochroneTracks,
} from '@/engines/mechanical-physics/brachistochrone';
import { Play, RotateCcw } from 'lucide-react';

const TRACK_COLORS: Record<TrackCurveId, string> = {
  straight: '#94a3b8',
  parabola: '#f59e0b',
  circular: '#a78bfa',
  cycloid: '#06b6d4',
};

export const BrachistochroneGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [widthX, setWidthX] = useState(10);
  const [heightH, setHeightH] = useState(5);
  const [selectedId, setSelectedId] = useState<TrackCurveId>('cycloid');
  const [raceTime, setRaceTime] = useState(0);
  const [racing, setRacing] = useState(false);

  const tracks = useMemo(
    () => compareAllBrachistochroneTracks(widthX, heightH),
    [widthX, heightH]
  );

  const maxTime = Math.max(...tracks.map((t) => t.descentTimeSeconds));
  const fastest = tracks.reduce((a, b) =>
    a.descentTimeSeconds < b.descentTimeSeconds ? a : b
  );

  useEffect(() => {
    if (!racing) return;
    const t = setInterval(() => {
      setRaceTime((prev) => {
        const next = prev + 0.03;
        if (next >= maxTime) {
          setRacing(false);
          return maxTime;
        }
        return next;
      });
    }, 30);
    return () => clearInterval(t);
  }, [racing, maxTime]);

  const toPxX = (x: number) => 28 + (x / widthX) * 304;
  const toPxY = (y: number) => 155 - (y / heightH) * 125;

  const handleStartRace = () => {
    setRaceTime(0);
    setRacing(true);
    const picked = tracks.find((t) => t.id === selectedId)!;
    onLogEvent({
      action: `Race Tracks (Picked: ${picked.name})`,
      detail: `Selected=${picked.descentTimeSeconds.toFixed(3)}s, Fastest=${fastest.name} (${fastest.descentTimeSeconds.toFixed(3)}s).`,
      status: picked.id === fastest.id ? 'valid' : 'suboptimal',
    });
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-amber-200 block">
              Horizontal Span X: <strong className="font-mono">{widthX} m</strong>
            </span>
            <input
              type="range"
              min={5}
              max={16}
              value={widthX}
              onChange={(e) => {
                setWidthX(Number(e.target.value));
                setRaceTime(0);
                setRacing(false);
              }}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-amber-200 block">
              Drop Height H: <strong className="font-mono">{heightH} m</strong>
            </span>
            <input
              type="range"
              min={2}
              max={9}
              value={heightH}
              onChange={(e) => {
                setHeightH(Number(e.target.value));
                setRaceTime(0);
                setRacing(false);
              }}
              className="w-full accent-amber-400"
            />
          </label>
        </div>
      )}

      {/* Track Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {tracks.map((tr) => (
          <button
            key={tr.id}
            type="button"
            onClick={() => setSelectedId(tr.id)}
            className={`rounded-xl border p-3 text-left text-xs transition-colors ${
              selectedId === tr.id
                ? 'border-cyan-400 bg-cyan-500/15'
                : 'border-lab-border bg-lab-panel hover:border-cyan-500/40'
            }`}
          >
            <div className="font-semibold text-lab-text" style={{ color: TRACK_COLORS[tr.id] }}>
              {tr.name}
            </div>
            <div className="mt-1 font-mono text-[11px] text-lab-muted">
              Len: {tr.lengthMeters.toFixed(2)}m · t: {tr.descentTimeSeconds.toFixed(3)}s
            </div>
          </button>
        ))}
      </div>

      {/* Race SVG */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 360 180" className="w-full h-52" aria-label="Brachistochrone curves race">
          {tracks.map((tr) => {
            const d = tr.points
              .filter((_, idx) => idx % 4 === 0 || idx === tr.points.length - 1)
              .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toPxX(p.x)} ${toPxY(p.y)}`)
              .join(' ');
            const progress = Math.min(1, raceTime / tr.descentTimeSeconds);
            const ptIdx = Math.min(
              tr.points.length - 1,
              Math.floor(progress * (tr.points.length - 1))
            );
            const bead = tr.points[ptIdx];
            return (
              <g key={tr.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={TRACK_COLORS[tr.id]}
                  strokeWidth={tr.id === selectedId ? 2.5 : 1.5}
                  opacity={tr.id === selectedId ? 1 : 0.6}
                />
                <circle cx={toPxX(bead.x)} cy={toPxY(bead.y)} r="5" fill={TRACK_COLORS[tr.id]} />
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs font-mono">
          <span>
            Clock: {raceTime.toFixed(2)}s / {maxTime.toFixed(2)}s
          </span>
          <span className="text-cyan-300">
            Fastest: {fastest.name} ({fastest.descentTimeSeconds.toFixed(3)}s)
          </span>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Numerical Integration: Straight line is shortest ({tracks[0].lengthMeters.toFixed(2)}m),
          yet Cycloid is faster ({fastest.descentTimeSeconds.toFixed(3)}s vs {tracks[0].descentTimeSeconds.toFixed(3)}s)
          because early gravitational drop boosts v = √(2gΔy) immediately.
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleStartRace}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <Play className="h-4 w-4" />
          Synchronized Bead Race
        </button>
        <button
          type="button"
          onClick={() => {
            setRacing(false);
            setRaceTime(0);
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-lab-border bg-lab-panel px-3 py-2.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <button
          type="button"
          disabled={selectedId !== fastest.id || raceTime === 0}
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: 1,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText: `Verified Cycloid Brachistochrone wins in ${fastest.descentTimeSeconds.toFixed(3)}s (beating straight line ${tracks[0].descentTimeSeconds.toFixed(3)}s).`,
            })
          }
          className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          Confirm Optimal Track (Select &amp; Race Cycloid)
        </button>
      </div>
    </div>
  );
};

export default BrachistochroneGame;
