import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  IPDMove,
  IPDStrategyId,
  chooseStrategyMove,
  runIPDTournament,
  scoreIPDRound,
} from '@/engines/artificial-intelligence/iteratedPrisonersDilemma';
import { ExplorerSprite, RobotSprite } from '@/components/shared/CartoonCharacters';
import { RotateCcw, Trophy } from 'lucide-react';

const STRATEGIES: { id: IPDStrategyId; label: string }[] = [
  { id: 'tit-for-tat', label: 'Tit-for-Tat' },
  { id: 'always-defect', label: 'Always Defect' },
  { id: 'always-cooperate', label: 'Always Cooperate' },
  { id: 'grudger', label: 'Grim Trigger (Grudger)' },
  { id: 'pavlov', label: 'Pavlov (WSLS)' },
  { id: 'random', label: 'Random (50/50)' },
];

export const IteratedPrisonersDilemmaGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [opponent, setOpponent] = useState<IPDStrategyId>('tit-for-tat');
  const [myHistory, setMyHistory] = useState<IPDMove[]>([]);
  const [oppHistory, setOppHistory] = useState<IPDMove[]>([]);
  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [tournament, setTournament] = useState<{ strategy: IPDStrategyId; totalScore: number }[]>([]);

  const handlePlayRound = (myMove: IPDMove) => {
    const oppMove = chooseStrategyMove(opponent, oppHistory, myHistory);
    const [pMe, pOpp] = scoreIPDRound(myMove, oppMove);
    setMyHistory((h) => [...h, myMove]);
    setOppHistory((h) => [...h, oppMove]);
    setMyScore((s) => s + pMe);
    setOppScore((s) => s + pOpp);

    onLogEvent({
      action: `Round ${myHistory.length + 1}: ${myMove} vs ${oppMove}`,
      detail: `Payoff: You +${pMe}, Opponent +${pOpp}`,
      status: myMove === 'C' && oppMove === 'C' ? 'valid' : 'info',
    });
  };

  const handleRunTournament = () => {
    const ranking = runIPDTournament(
      STRATEGIES.map((s) => s.id),
      25
    );
    setTournament(ranking);
    onLogEvent({
      action: 'Run 6-Strategy Round-Robin Tournament',
      detail: `Winner: ${ranking[0].strategy} (${ranking[0].totalScore} pts).`,
      status: 'valid',
    });
  };

  return (
    <div className="space-y-5">
      {/* Payoff Matrix & Opponent Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2 text-xs">
          <div className="font-semibold text-lab-text">Payoff Matrix (You / Opponent)</div>
          <div className="grid grid-cols-3 gap-1 font-mono text-center">
            <div className="p-1.5 text-lab-muted" />
            <div className="p-1.5 bg-lab-bg rounded text-emerald-300">Opp: Coop</div>
            <div className="p-1.5 bg-lab-bg rounded text-rose-300">Opp: Defect</div>
            <div className="p-1.5 bg-lab-bg rounded text-emerald-300">You: Coop</div>
            <div className="p-1.5 bg-emerald-500/10 rounded border border-emerald-500/30">3 / 3 (R)</div>
            <div className="p-1.5 bg-rose-500/10 rounded border border-rose-500/30">0 / 5 (S,T)</div>
            <div className="p-1.5 bg-lab-bg rounded text-rose-300">You: Defect</div>
            <div className="p-1.5 bg-amber-500/10 rounded border border-amber-500/30">5 / 0 (T,S)</div>
            <div className="p-1.5 bg-lab-bg rounded border border-lab-border">1 / 1 (P)</div>
          </div>
        </div>

        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-lab-text">Opponent Strategy:</span>
            <button
              type="button"
              onClick={() => {
                setMyHistory([]);
                setOppHistory([]);
                setMyScore(0);
                setOppScore(0);
              }}
              className="inline-flex items-center gap-1 text-lab-muted hover:text-lab-text"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Match
            </button>
          </div>
          <select
            aria-label="Select opponent strategy"
            value={opponent}
            onChange={(e) => {
              setOpponent(e.target.value as IPDStrategyId);
              setMyHistory([]);
              setOppHistory([]);
              setMyScore(0);
              setOppScore(0);
            }}
            className="w-full rounded-lg border border-lab-border bg-lab-bg px-3 py-2 font-mono text-xs text-lab-text"
          >
            {STRATEGIES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handlePlayRound('C')}
              className="flex-1 rounded-xl bg-emerald-500/20 border border-emerald-500/40 py-2 font-semibold text-emerald-300 hover:bg-emerald-500/30"
            >
              Cooperate (C)
            </button>
            <button
              type="button"
              onClick={() => handlePlayRound('D')}
              className="flex-1 rounded-xl bg-rose-500/20 border border-rose-500/40 py-2 font-semibold text-rose-300 hover:bg-rose-500/30"
            >
              Defect (D)
            </button>
          </div>
        </div>
      </div>

      {/* Match History */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3 text-xs font-mono">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ExplorerSprite className="w-8 h-8" />
            <span>
              You: <strong className="text-[#1474E0] text-sm">{myScore}</strong>
            </span>
            <span className="text-lab-muted font-bold px-1">vs</span>
            <RobotSprite className="w-8 h-8" mood={oppScore > myScore ? 'alert' : 'happy'} />
            <span>
              Bot: <strong className="text-amber-600 dark:text-amber-400 text-sm">{oppScore}</strong>
            </span>
          </div>
          <span className="text-lab-muted">Rounds: {myHistory.length}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {myHistory.map((m, idx) => (
            <span
              key={idx}
              className="rounded border border-lab-border bg-lab-bg px-2 py-0.5 text-[11px]"
            >
              {m}/{oppHistory[idx]}
            </span>
          ))}
        </div>
      </div>

      {/* Round-Robin Tournament */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Trophy className="h-4 w-4" />
            6-Strategy Round-Robin Tournament (25 rounds/match)
          </span>
          <button
            type="button"
            onClick={handleRunTournament}
            className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Run Tournament
          </button>
        </div>

        {tournament.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
            {tournament.map((entry, idx) => (
              <div
                key={entry.strategy}
                className={`rounded-lg border p-2.5 ${
                  idx === 0
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                    : 'border-lab-border bg-lab-bg text-lab-muted'
                }`}
              >
                <div>
                  #{idx + 1} {entry.strategy}
                </div>
                <div className="font-bold text-lab-text">{entry.totalScore} pts</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Folk Theorem Threshold: Cooperation via Tit-for-Tat is sustainable when discount
          factor δ ≥ (T−R)/(T−P) = (5−3)/(5−1) = 0.50.
        </div>
      )}

      <button
        type="button"
        disabled={myHistory.length < 5 || tournament.length === 0}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: myHistory.length,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Played ${myHistory.length} iterated rounds and ran a full 6-strategy round-robin tournament.`,
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Game Theory Lab (Play ≥ 5 rounds [{Math.min(5, myHistory.length)}/5] &amp; Run Tournament [{tournament.length > 0 ? '✓' : '·'}])
      </button>
    </div>
  );
};

export default IteratedPrisonersDilemmaGame;
