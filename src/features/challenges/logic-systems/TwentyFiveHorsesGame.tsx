import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  createTwentyFiveHorsesState,
  getTrueTopThree,
  runHorseRace,
  submitTopThreeHorses,
} from '@/engines/logic-systems/twentyFiveHorses';
import { HorseSprite } from '@/components/shared/CartoonCharacters';
import { Flag, RotateCcw, Trophy } from 'lucide-react';

const HORSE_COATS = ['#B45309', '#92400E', '#1474E0', '#F97316', '#53CE17'];

export const TwentyFiveHorsesGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [state, setState] = useState(() => createTwentyFiveHorsesState());
  const [selected, setSelected] = useState<number[]>([]);
  const [podium, setPodium] = useState<(number | null)[]>([null, null, null]);
  const [message, setMessage] = useState<string>(
    'Select up to 5 horses to run a heat, or assign your Top 3 podium.'
  );

  const toggleHorse = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 5 ? [...prev, id] : prev
    );
  };

  const handleRunRace = () => {
    const res = runHorseRace(state, selected);
    if (res.error || !res.race) {
      setMessage(res.error ?? 'Invalid race');
      return;
    }
    const orderLabels = res.race.order.map((id) => state.horses[id].name).join(' > ');
    onLogEvent({
      action: `Race #${res.race.raceNumber}`,
      detail: `Order (1st→last): ${orderLabels}`,
      status: res.race.raceNumber > 7 ? 'suboptimal' : 'valid',
      stateSnapshot: { raceNumber: res.race.raceNumber, order: res.race.order },
    });
    setState(res.state);
    setSelected([]);
    setMessage(`Race #${res.race.raceNumber} result: ${orderLabels}`);
  };

  const handleSubmitPodium = () => {
    if (podium.some((p) => p === null)) {
      setMessage('Assign 1st, 2nd, and 3rd place horses before submitting.');
      return;
    }
    const guess = podium as number[];
    const res = submitTopThreeHorses(state, guess);
    if (res.error) {
      setMessage(res.error);
      return;
    }
    setState(res.state);
    if (res.state.solved) {
      const racesUsed = res.state.races.length;
      const score = racesUsed <= 7 ? 100 : Math.max(55, 100 - (racesUsed - 7) * 8);
      onLogEvent({
        action: 'Top-3 Podium Verified',
        detail: `Correctly identified Top 3 in ${racesUsed} races.`,
        status: 'valid',
      });
      onComplete({
        completed: true,
        score,
        moves: racesUsed,
        optimalMoves: 7,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Identified exact 1st, 2nd, and 3rd fastest horses in ${racesUsed} races.`,
        optimalComparison: 'Tournament elimination optimal benchmark is 7 races.',
      });
    } else {
      const truth = getTrueTopThree(res.state)
        .map((id) => res.state.horses[id].name)
        .join(', ');
      onLogEvent({
        action: 'Incorrect Podium Submission',
        detail: `Submitted ${guess.map((id) => res.state.horses[id].name).join(', ')}.`,
        status: 'invalid',
      });
      setMessage(`Incorrect podium! Run additional races or inspect eliminated horses (true top 3 would differ; reset or keep racing). Hint: true #1–3 was ${truth} — reset for a fresh random heat!`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <div className="rounded-lg border border-lab-border bg-lab-panel px-3 py-2 text-xs font-mono">
            Races Run: <strong className="text-cyan-400">{state.races.length}</strong> (Optimal: 7)
          </div>
          <div className="rounded-lg border border-lab-border bg-lab-panel px-3 py-2 text-xs font-mono">
            Eliminated:{' '}
            <strong className="text-amber-400">
              {state.eliminated.filter(Boolean).length}/25
            </strong>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setState(createTwentyFiveHorsesState());
            setSelected([]);
            setPodium([null, null, null]);
            setMessage('Fresh 25-horse cohort shuffled.');
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-xs text-lab-muted hover:text-lab-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Cohort
        </button>
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-text">
        {message}
      </div>

      {/* 5x5 Horse Selection Grid */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {state.horses.map((h) => {
          const isSel = selected.includes(h.id);
          const isElim = state.eliminated[h.id];
          const coat = HORSE_COATS[h.id % HORSE_COATS.length];
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => toggleHorse(h.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border p-1.5 sm:p-2 text-center font-mono text-[11px] sm:text-xs transition-all ${
                isSel
                  ? 'border-[#1474E0] bg-blue-500/15 text-[#1474E0] font-bold ring-2 ring-[#FAC602] -translate-y-0.5'
                  : isElim && xrayEnabled
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-500/60 line-through opacity-60'
                  : 'border-lab-border bg-lab-surface text-lab-text hover:border-[#1474E0]'
              }`}
            >
              <HorseSprite className="w-7 h-7 sm:w-8 sm:h-8" coat={coat} />
              <span>{h.name}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={selected.length < 2}
          onClick={handleRunRace}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
        >
          <Flag className="h-4 w-4" />
          Run 5-Lane Race ({selected.length}/5 selected)
        </button>
        <button
          type="button"
          onClick={() => setSelected([])}
          className="rounded-lg border border-lab-border bg-lab-panel px-3 py-2 text-xs text-lab-muted"
        >
          Clear Selection
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Race History */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2 max-h-56 overflow-y-auto">
          <div className="text-xs font-mono uppercase text-lab-muted">Race Finishing Orders</div>
          {state.races.length === 0 ? (
            <p className="text-xs text-lab-muted">No races run yet. Try 5 initial heats of 5 horses.</p>
          ) : (
            state.races.map((r) => (
              <div key={r.raceNumber} className="rounded bg-lab-bg px-3 py-1.5 text-xs font-mono">
                <span className="text-cyan-400">R{r.raceNumber}:</span>{' '}
                {r.order.map((id) => state.horses[id].name).join(' > ')}
              </div>
            ))
          )}
        </div>

        {/* Podium Submission */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Trophy className="h-4 w-4" />
            Submit Top 3 Fastest Horses
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['1st', '2nd', '3rd'].map((rank, idx) => (
              <label key={rank} className="text-xs space-y-1">
                <span className="block font-mono text-lab-muted">{rank} Place</span>
                <select
                  value={podium[idx] ?? ''}
                  onChange={(e) => {
                    const v = e.target.value === '' ? null : Number(e.target.value);
                    setPodium((prev) => prev.map((x, i) => (i === idx ? v : x)));
                  }}
                  className="w-full rounded-lg border border-lab-border bg-lab-bg px-2 py-1.5 font-mono text-xs text-lab-text"
                >
                  <option value="">Pick...</option>
                  {state.horses.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={handleSubmitPodium}
            className="w-full rounded-lg bg-amber-500 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            Verify Top 3 Podium
          </button>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs text-lab-muted">
          <span className="text-cyan-300 font-semibold font-mono">X-RAY Dominance Closure:</span>{' '}
          Struck-through horses already have ≥ 3 proven faster predecessors in the transitive race
          DAG, so they cannot possibly be in the Top 3!
        </div>
      )}
    </div>
  );
};

export default TwentyFiveHorsesGame;
