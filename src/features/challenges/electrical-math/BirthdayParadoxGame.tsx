import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  formatDayOfYear,
  generateBirthdayRoom,
  simulateBirthdayTrials,
  theoreticalBirthdayCollisionProb,
} from '@/engines/electrical-math/birthdayParadox';
import { Play, Users } from 'lucide-react';

export const BirthdayParadoxGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [nPeople, setNPeople] = useState(23);
  const [room, setRoom] = useState(() => generateBirthdayRoom(23));
  const [simTotals, setSimTotals] = useState({ trials: 0, collisions: 0 });

  const theoryProb = useMemo(() => theoreticalBirthdayCollisionProb(nPeople), [nPeople]);
  const empiricalProb = simTotals.trials > 0 ? simTotals.collisions / simTotals.trials : 0;

  const handleSampleOne = () => {
    const next = generateBirthdayRoom(nPeople);
    setRoom(next);
    onLogEvent({
      action: `Sample Room (N=${nPeople})`,
      detail: next.hasCollision
        ? `Collision on ${next.sharedDays.map(formatDayOfYear).join(', ')}!`
        : 'All birthdays distinct.',
      status: next.hasCollision ? 'valid' : 'info',
    });
  };

  const handleBatch = (count: number) => {
    const res = simulateBirthdayTrials(nPeople, count);
    setSimTotals((prev) => ({
      trials: prev.trials + res.trials,
      collisions: prev.collisions + res.collisions,
    }));
    onLogEvent({
      action: `Simulate ${count} Rooms (N=${nPeople})`,
      detail: `${res.collisions}/${res.trials} collisions (${(res.empiricalProb * 100).toFixed(1)}%).`,
      status: 'valid',
    });
  };

  const changeN = (nextN: number) => {
    setNPeople(nextN);
    setRoom(generateBirthdayRoom(nextN));
    setSimTotals({ trials: 0, collisions: 0 });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-semibold text-lab-text">
            <Users className="h-4 w-4 text-cyan-400" />
            Room Occupancy N: <strong className="font-mono text-cyan-400">{nPeople} people</strong>
          </span>
          <span className="font-mono text-amber-300">
            Distinct Pairs: C({nPeople}, 2) = {(nPeople * (nPeople - 1)) / 2}
          </span>
        </div>
        <input
          type="range"
          min={2}
          max={customMode ? 80 : 60}
          value={nPeople}
          onChange={(e) => changeN(Number(e.target.value))}
          className="w-full accent-cyan-400"
        />
      </div>

      {/* Theory vs Empirical */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-1.5">
          <div className="text-lab-muted">THEORETICAL P(COLLISION)</div>
          <div className="text-2xl font-bold text-cyan-400">{(theoryProb * 100).toFixed(2)}%</div>
          <div className="h-2 rounded-full bg-lab-bg overflow-hidden">
            <div className="h-full bg-cyan-400" style={{ width: `${theoryProb * 100}%` }} />
          </div>
        </div>
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-1.5">
          <div className="text-lab-muted">
            EMPIRICAL RATE ({simTotals.trials} trials)
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            {simTotals.trials > 0 ? `${(empiricalProb * 100).toFixed(2)}%` : '—'}
          </div>
          <div className="h-2 rounded-full bg-lab-bg overflow-hidden">
            <div className="h-full bg-emerald-400" style={{ width: `${empiricalProb * 100}%` }} />
          </div>
        </div>
      </div>

      {/* Live Room Badges */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-lab-text">
            Current Room Sample:{' '}
            {room.hasCollision ? (
              <span className="text-amber-400">
                Collision on {room.sharedDays.map(formatDayOfYear).join(', ')}!
              </span>
            ) : (
              <span className="text-lab-muted">No collision in this sample</span>
            )}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSampleOne}
              className="rounded-lg border border-lab-border bg-lab-bg px-3 py-1.5 text-xs text-lab-text hover:border-cyan-400"
            >
              Sample 1 Room
            </button>
            <button
              type="button"
              onClick={() => handleBatch(1000)}
              className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950"
            >
              <Play className="h-3 w-3" />
              Run 1,000 Rooms
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {room.birthdays.map((b, i) => {
            const isShared = room.sharedDays.includes(b);
            return (
              <span
                key={i}
                className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                  isShared
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-bold'
                    : 'border-lab-border bg-lab-bg text-lab-muted'
                }`}
              >
                {formatDayOfYear(b)}
              </span>
            );
          })}
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Formula: P(match) = 1 − ∏_&#123;k=0&#125;^&#123;{nPeople}-1&#125; (365−k)/365 ≈ 1 − exp(−{(nPeople * (nPeople - 1)) / 730}) = {(theoryProb * 100).toFixed(2)}%.
        </div>
      )}

      <button
        type="button"
        disabled={simTotals.trials < 500}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: simTotals.trials,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Verified Birthday Paradox at N=${nPeople}: empirical ${(empiricalProb * 100).toFixed(1)}% vs theoretical ${(theoryProb * 100).toFixed(1)}%.`,
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Statistical Lab (Run ≥ 500 simulated rooms: {simTotals.trials}/500)
      </button>
    </div>
  );
};

export default BirthdayParadoxGame;
