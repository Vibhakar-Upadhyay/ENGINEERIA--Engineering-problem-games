import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  MontyHallStats,
  selectHostDoor,
  simulateMontyHallBatch,
  theoreticalStayWinProb,
  theoreticalSwitchWinProb,
} from '@/engines/logic-systems/montyHall';
import { GoatSprite, PrizeCarSprite } from '@/components/shared/CartoonCharacters';
import { BarChart3, DoorClosed, Play, RotateCcw } from 'lucide-react';

export const MontyHallGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [doorCount, setDoorCount] = useState(3);
  const [prizeDoor, setPrizeDoor] = useState(() => Math.floor(Math.random() * 3));
  const [pickedDoor, setPickedDoor] = useState<number | null>(null);
  const [hostOpenedDoors, setHostOpenedDoors] = useState<number[]>([]);
  const [roundDone, setRoundDone] = useState(false);
  const [lastWon, setLastWon] = useState<boolean | null>(null);
  const [stats, setStats] = useState<MontyHallStats>({
    stayPlayed: 0,
    stayWins: 0,
    switchPlayed: 0,
    switchWins: 0,
  });

  const resetRound = (n = doorCount) => {
    setPrizeDoor(Math.floor(Math.random() * n));
    setPickedDoor(null);
    setHostOpenedDoors([]);
    setRoundDone(false);
    setLastWon(null);
  };

  const handlePickDoor = (door: number) => {
    if (pickedDoor !== null) return;
    setPickedDoor(door);
    // Host opens N-2 goat doors, NEVER opening prizeDoor or player's door
    const opened: number[] = [];
    if (doorCount === 3) {
      opened.push(selectHostDoor(3, prizeDoor, door));
    } else {
      // Keep 1 alternate door: prizeDoor if player missed, or random other if player hit prize
      const keepDoor =
        door !== prizeDoor
          ? prizeDoor
          : Array.from({ length: doorCount }, (_, d) => d).filter((d) => d !== door)[0];
      for (let d = 0; d < doorCount; d++) {
        if (d !== door && d !== keepDoor) opened.push(d);
      }
    }
    setHostOpenedDoors(opened);
    onLogEvent({
      action: `Picked Door #${door + 1}`,
      detail: `Host opened goat door(s): ${opened.map((d) => `#${d + 1}`).join(', ')}.`,
      status: 'info',
    });
  };

  const handleDecide = (doSwitch: boolean) => {
    if (pickedDoor === null || roundDone) return;
    const closedOther = Array.from({ length: doorCount }, (_, d) => d).find(
      (d) => d !== pickedDoor && !hostOpenedDoors.includes(d)
    )!;
    const finalDoor = doSwitch ? closedOther : pickedDoor;
    const won = finalDoor === prizeDoor;

    setRoundDone(true);
    setLastWon(won);
    setStats((prev) => ({
      stayPlayed: prev.stayPlayed + (doSwitch ? 0 : 1),
      stayWins: prev.stayWins + (!doSwitch && won ? 1 : 0),
      switchPlayed: prev.switchPlayed + (doSwitch ? 1 : 0),
      switchWins: prev.switchWins + (doSwitch && won ? 1 : 0),
    }));

    onLogEvent({
      action: doSwitch ? `Switched to Door #${finalDoor + 1}` : `Stayed on Door #${finalDoor + 1}`,
      detail: won ? 'WON the prize!' : 'Revealed a goat.',
      status: doSwitch ? 'valid' : 'suboptimal',
    });
  };

  const handleBatch = (trials: number) => {
    const batch = simulateMontyHallBatch(trials, doorCount);
    setStats((prev) => ({
      stayPlayed: prev.stayPlayed + batch.stayPlayed,
      stayWins: prev.stayWins + batch.stayWins,
      switchPlayed: prev.switchPlayed + batch.switchPlayed,
      switchWins: prev.switchWins + batch.switchWins,
    }));
    onLogEvent({
      action: `Simulated ${trials} Trials (${doorCount} doors)`,
      detail: `Switch won ${batch.switchWins}/${batch.switchPlayed}; Stay won ${batch.stayWins}/${batch.stayPlayed}.`,
      status: 'valid',
    });
  };

  const totalSamples = stats.stayPlayed + stats.switchPlayed;
  const switchRate = stats.switchPlayed ? (stats.switchWins / stats.switchPlayed) * 100 : 0;
  const stayRate = stats.stayPlayed ? (stats.stayWins / stats.stayPlayed) * 100 : 0;

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3">
          <label className="text-xs text-amber-200 flex items-center gap-3">
            Number of Doors: <strong className="font-mono">{doorCount}</strong>
            <input
              type="range"
              min={3}
              max={10}
              value={doorCount}
              onChange={(e) => {
                const n = Number(e.target.value);
                setDoorCount(n);
                resetRound(n);
              }}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-xs text-amber-300">
            Theory Switch Win: {(theoreticalSwitchWinProb(doorCount) * 100).toFixed(1)}%
          </span>
        </div>
      )}

      {/* Doors */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {Array.from({ length: doorCount }, (_, d) => {
          const isPicked = pickedDoor === d;
          const isHostOpened = hostOpenedDoors.includes(d);
          const isRevealed = roundDone || isHostOpened;
          const isPrize = d === prizeDoor;

          return (
            <button
              key={d}
              type="button"
              disabled={pickedDoor !== null}
              onClick={() => handlePickDoor(d)}
              className={`rounded-2xl border-2 p-3 sm:p-4 text-center space-y-2 transition-all min-h-[132px] flex flex-col items-center justify-center ${
                isPicked
                  ? 'border-[#1474E0] bg-blue-500/10 ring-2 ring-[#FAC602]'
                  : isHostOpened
                  ? 'border-amber-400/50 bg-[#FFF8E1] dark:bg-amber-950/20'
                  : 'border-lab-border bg-lab-panel hover:border-[#1474E0] hover:-translate-y-0.5'
              }`}
            >
              {isRevealed ? (
                isPrize ? (
                  <PrizeCarSprite className="w-14 h-12 mx-auto animate-bounce" />
                ) : (
                  <GoatSprite className="w-12 h-12 mx-auto" />
                )
              ) : (
                <DoorClosed
                  className={`h-9 w-9 mx-auto ${
                    isPicked ? 'text-[#1474E0]' : 'text-[#FAC602]'
                  }`}
                />
              )}
              <div className="font-mono text-xs font-extrabold text-lab-text">Door #{d + 1}</div>
              <div className="font-mono text-[11px]">
                {isRevealed ? (
                  isPrize ? (
                    <span className="rounded-full bg-[#53CE17]/20 px-2 py-0.5 text-[#389E07] dark:text-[#53CE17] font-bold">
                      PRIZE CAR!
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-amber-700 dark:text-amber-300 font-bold">
                      GOAT!
                    </span>
                  )
                ) : isPicked ? (
                  <span className="text-[#1474E0] font-bold">YOUR PICK</span>
                ) : (
                  <span className="text-lab-muted">TAP TO OPEN</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {pickedDoor !== null && !roundDone && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleDecide(false)}
            className="rounded-xl border border-lab-border bg-lab-panel px-5 py-2.5 text-xs font-semibold text-lab-text hover:border-amber-400"
          >
            Stay with Door #{pickedDoor + 1}
          </button>
          <button
            type="button"
            onClick={() => handleDecide(true)}
            className="rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Switch to Remaining Door
          </button>
        </div>
      )}

      {roundDone && (
        <div className="flex items-center justify-between rounded-xl border border-lab-border bg-lab-panel px-4 py-3 text-xs">
          <span className={lastWon ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
            {lastWon
              ? `You won! Prize was behind Door #${prizeDoor + 1}.`
              : `Goat! Prize was behind Door #${prizeDoor + 1}.`}
          </span>
          <button
            type="button"
            onClick={() => resetRound()}
            className="inline-flex items-center gap-1 rounded-lg bg-lab-surface border border-lab-border px-3 py-1.5 text-xs text-lab-text"
          >
            <RotateCcw className="h-3 w-3" />
            Next Round
          </button>
        </div>
      )}

      {/* Monte Carlo & Theory */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-lab-text">
            <BarChart3 className="h-4 w-4 text-cyan-400" />
            Empirical vs Theoretical Win Probability ({totalSamples} rounds)
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleBatch(100)}
              className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-bg px-3 py-1.5 text-xs text-lab-text hover:border-cyan-400"
            >
              <Play className="h-3 w-3" />
              +100 Trials
            </button>
            <button
              type="button"
              onClick={() => handleBatch(1000)}
              className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 px-3 py-1.5 text-xs font-semibold text-cyan-300"
            >
              <Play className="h-3 w-3" />
              +1,000 Trials
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="rounded-lg bg-lab-bg p-3 border border-lab-border space-y-1.5">
            <div className="flex justify-between">
              <span className="text-amber-300">STAY Strategy</span>
              <span>
                {stats.stayWins}/{stats.stayPlayed} ({stayRate.toFixed(1)}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-lab-panel overflow-hidden">
              <div className="h-full bg-amber-400" style={{ width: `${stayRate}%` }} />
            </div>
            <div className="text-[11px] text-lab-muted">
              Theory: {(theoreticalStayWinProb(doorCount) * 100).toFixed(1)}% (1/{doorCount})
            </div>
          </div>

          <div className="rounded-lg bg-lab-bg p-3 border border-lab-border space-y-1.5">
            <div className="flex justify-between">
              <span className="text-emerald-300">SWITCH Strategy</span>
              <span>
                {stats.switchWins}/{stats.switchPlayed} ({switchRate.toFixed(1)}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-lab-panel overflow-hidden">
              <div className="h-full bg-emerald-400" style={{ width: `${switchRate}%` }} />
            </div>
            <div className="text-[11px] text-lab-muted">
              Theory: {(theoreticalSwitchWinProb(doorCount) * 100).toFixed(1)}% ({doorCount - 1}/
              {doorCount})
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={totalSamples < 10}
          onClick={() =>
            onComplete({
              completed: true,
              score: 100,
              moves: totalSamples,
              elapsedSeconds: 0,
              hintsUsed: 0,
              summaryText: `Simulated ${totalSamples} Monty Hall rounds: Switch achieved ${switchRate.toFixed(1)}% vs Stay ${stayRate.toFixed(1)}%.`,
            })
          }
          className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          Complete Experiment (Run ≥ 10 rounds/trials first — {totalSamples}/10)
        </button>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          <span className="text-cyan-300 font-semibold">X-RAY Host Constraint:</span> Host selects
          strictly from &#123;doors ≠ pick AND ≠ prize&#125;. The {doorCount - 1}/{doorCount} mass
          outside your initial pick concentrates onto the single remaining door.
        </div>
      )}
    </div>
  );
};

export default MontyHallGame;
