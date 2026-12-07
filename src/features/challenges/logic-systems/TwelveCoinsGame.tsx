import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  CoinPolarity,
  createTwelveCoinsState,
  submitTwelveCoinsGuess,
  weighTwelveCoins,
} from '@/engines/logic-systems/twelveCoins';
import { RotateCcw, Scale } from 'lucide-react';

export const TwelveCoinsGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [state, setState] = useState(() => createTwelveCoinsState());
  const [leftPan, setLeftPan] = useState<number[]>([]);
  const [rightPan, setRightPan] = useState<number[]>([]);
  const [guessCoin, setGuessCoin] = useState<number>(0);
  const [guessPolarity, setGuessPolarity] = useState<CoinPolarity>('heavy');
  const [message, setMessage] = useState(
    'Assign coins to Left and Right pans (max 3 weighings) to isolate the counterfeit and its weight polarity.'
  );

  const assignCoin = (coin: number, target: 'left' | 'right' | 'bench') => {
    setLeftPan((prev) => prev.filter((c) => c !== coin));
    setRightPan((prev) => prev.filter((c) => c !== coin));
    if (target === 'left') setLeftPan((prev) => [...prev, coin]);
    if (target === 'right') setRightPan((prev) => [...prev, coin]);
  };

  const handleWeigh = () => {
    const res = weighTwelveCoins(state, leftPan, rightPan);
    if (res.error || !res.outcome) {
      setMessage(res.error ?? 'Invalid weighing');
      return;
    }

    const label =
      res.outcome === 'left-heavy'
        ? 'LEFT PAN HEAVIER'
        : res.outcome === 'right-heavy'
        ? 'RIGHT PAN HEAVIER'
        : 'BALANCED (EQUAL)';

    const suboptimalFirst =
      state.weighings.length === 0 && (leftPan.length !== 4 || rightPan.length !== 4);

    onLogEvent({
      action: `Weighing #${res.state.weighings.length}: [${leftPan.map((c) => c + 1).join(',')}] vs [${rightPan.map((c) => c + 1).join(',')}]`,
      detail: `${label} — ${res.state.candidates.length} of 24 hypotheses remain.`,
      status: suboptimalFirst || res.state.candidates.length > Math.pow(3, 3 - res.state.weighings.length)
        ? 'suboptimal'
        : 'valid',
      stateSnapshot: { outcome: res.outcome, survivors: res.state.candidates.length },
    });

    setState(res.state);
    setLeftPan([]);
    setRightPan([]);
    setMessage(
      `Result: ${label}. Remaining possibilities: ${res.state.candidates.length}.`
    );
  };

  const handleGuess = () => {
    const next = submitTwelveCoinsGuess(state, { coin: guessCoin, polarity: guessPolarity });
    setState(next);
    if (next.solved) {
      onLogEvent({
        action: `Identified Coin #${guessCoin + 1} (${guessPolarity})`,
        detail: `Solved in ${next.weighings.length}/3 weighings.`,
        status: 'valid',
      });
      onComplete({
        completed: true,
        score: next.weighings.length <= 3 ? 100 : 80,
        moves: next.weighings.length,
        optimalMoves: 3,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Isolated counterfeit Coin #${guessCoin + 1} (${guessPolarity}) in ${next.weighings.length} weighings.`,
      });
    } else {
      onLogEvent({
        action: `Incorrect Verdict: Coin #${guessCoin + 1} (${guessPolarity})`,
        detail: `True counterfeit was Coin #${next.secretCoin + 1} (${next.secretPolarity}).`,
        status: 'invalid',
      });
      setMessage(
        `Incorrect! True counterfeit was Coin #${next.secretCoin + 1} (${next.secretPolarity}). Click Reset to test a new random coin.`
      );
    }
  };

  const lastOutcome = state.weighings[state.weighings.length - 1]?.outcome ?? 'balanced';
  const tiltDeg = lastOutcome === 'left-heavy' ? -8 : lastOutcome === 'right-heavy' ? 8 : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3 text-xs font-mono">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Weighings: <strong className="text-cyan-400">{state.weighings.length}/3</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Remaining Hypotheses:{' '}
            <strong className="text-amber-400">{state.candidates.length}/24</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setState(createTwelveCoinsState());
            setLeftPan([]);
            setRightPan([]);
            setMessage('Fresh set of 12 coins initialized.');
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-xs text-lab-muted hover:text-lab-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Coins
        </button>
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-text">
        {message}
      </div>

      {/* Balance Beam Visual */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-5 flex flex-col items-center gap-4">
        <svg viewBox="0 0 360 110" className="w-full max-w-md h-28" aria-label="Balance scale">
          <polygon points="180,36 168,100 192,100" fill="#334155" />
          <g transform={`rotate(${tiltDeg} 180 36)`}>
            <rect x="40" y="32" width="280" height="6" rx="3" fill="#06b6d4" />
            <line x1="65" y1="38" x2="55" y2="75" stroke="#94a3b8" strokeWidth="2" />
            <line x1="65" y1="38" x2="75" y2="75" stroke="#94a3b8" strokeWidth="2" />
            <rect x="35" y="75" width="60" height="8" rx="3" fill="#475569" />
            <text x="65" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
              L ({leftPan.length})
            </text>

            <line x1="295" y1="38" x2="285" y2="75" stroke="#94a3b8" strokeWidth="2" />
            <line x1="295" y1="38" x2="305" y2="75" stroke="#94a3b8" strokeWidth="2" />
            <rect x="265" y="75" width="60" height="8" rx="3" fill="#475569" />
            <text x="295" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
              R ({rightPan.length})
            </text>
          </g>
        </svg>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={state.weighings.length >= 3 || state.solved !== null}
            onClick={handleWeigh}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
          >
            <Scale className="h-4 w-4" />
            Weigh Pans ({leftPan.length} vs {rightPan.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setLeftPan([]);
              setRightPan([]);
            }}
            className="rounded-lg border border-lab-border bg-lab-panel px-3 py-2 text-xs text-lab-muted"
          >
            Clear Pans
          </button>
        </div>
      </div>

      {/* 12 Distinct Coins Selector */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        {Array.from({ length: 12 }, (_, c) => {
          const onLeft = leftPan.includes(c);
          const onRight = rightPan.includes(c);
          return (
            <div
              key={c}
              className={`rounded-xl border p-2.5 text-center space-y-2 ${
                onLeft
                  ? 'border-cyan-400 bg-cyan-500/15'
                  : onRight
                  ? 'border-amber-400 bg-amber-500/15'
                  : 'border-lab-border bg-lab-panel'
              }`}
            >
              <div className="font-mono text-xs font-bold text-lab-text">Coin #{c + 1}</div>
              <div className="flex justify-center gap-1.5 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => assignCoin(c, onLeft ? 'bench' : 'left')}
                  className={`flex-1 min-h-[36px] rounded-lg px-2 py-1 border ${
                    onLeft
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                      : 'bg-lab-bg text-lab-muted border-lab-border'
                  }`}
                >
                  L
                </button>
                <button
                  type="button"
                  onClick={() => assignCoin(c, onRight ? 'bench' : 'right')}
                  className={`flex-1 min-h-[36px] rounded-lg px-2 py-1 border ${
                    onRight
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                      : 'bg-lab-bg text-lab-muted border-lab-border'
                  }`}
                >
                  R
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* History + Final Verdict */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2">
          <div className="text-xs font-mono uppercase text-lab-muted">Weighing Log</div>
          {state.weighings.length === 0 ? (
            <p className="text-xs text-lab-muted">No weighings recorded yet.</p>
          ) : (
            state.weighings.map((w) => (
              <div key={w.round} className="rounded bg-lab-bg px-3 py-2 text-xs font-mono">
                #{w.round}: [{w.left.map((x) => x + 1).join(',')}] vs [
                {w.right.map((x) => x + 1).join(',')}] →{' '}
                <span className="text-cyan-300">{w.outcome}</span> ({w.remainingHypothesesCount} left)
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
          <div className="text-xs font-semibold text-amber-300">Submit Counterfeit Verdict</div>
          <div className="flex gap-2">
            <select
              aria-label="Select counterfeit coin"
              value={guessCoin}
              onChange={(e) => setGuessCoin(Number(e.target.value))}
              className="flex-1 rounded-lg border border-lab-border bg-lab-bg px-2.5 py-2 font-mono text-xs text-lab-text"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>
                  Coin #{i + 1}
                </option>
              ))}
            </select>
            <select
              aria-label="Select counterfeit polarity"
              value={guessPolarity}
              onChange={(e) => setGuessPolarity(e.target.value as CoinPolarity)}
              className="flex-1 rounded-lg border border-lab-border bg-lab-bg px-2.5 py-2 font-mono text-xs text-lab-text"
            >
              <option value="heavy">Heavier (+δ)</option>
              <option value="light">Lighter (-δ)</option>
            </select>
          </div>
          <button
            type="button"
            disabled={state.solved !== null}
            onClick={handleGuess}
            className="w-full rounded-lg bg-amber-500 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
          >
            Declare Counterfeit Coin
          </button>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs space-y-2">
          <div className="font-mono font-semibold text-cyan-300">
            X-RAY: Surviving Ternary Hypotheses ({state.candidates.length}/24)
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono">
            {state.candidates.map((h) => (
              <span
                key={`${h.coin}-${h.polarity}`}
                className="rounded border border-cyan-500/30 bg-lab-panel px-2 py-0.5 text-[11px] text-lab-text"
              >
                #{h.coin + 1} {h.polarity === 'heavy' ? '▲H' : '▼L'}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TwelveCoinsGame;
