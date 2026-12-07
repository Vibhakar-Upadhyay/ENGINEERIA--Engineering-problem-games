import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  EggType,
  SpinningEggModel,
  createSpinningEgg,
  spinEggImpulse,
  stepSpinningEgg,
  tapStopEgg,
} from '@/engines/mechanical-physics/spinningEgg';
import { Hand, Play, RotateCcw } from 'lucide-react';

export const SpinningEggGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [rawFirst, setRawFirst] = useState(() => Math.random() < 0.5);
  const [eggs, setEggs] = useState<[SpinningEggModel, SpinningEggModel]>(() => [
    createSpinningEgg(rawFirst ? 'raw' : 'boiled'),
    createSpinningEgg(rawFirst ? 'boiled' : 'raw'),
  ]);
  const [guesses, setGuesses] = useState<[EggType | '', EggType | '']>(['', '']);
  const [feedback, setFeedback] = useState(
    'Spin both unlabeled eggs, apply a brief Tap & Release stop, and identify which is Raw vs Hard-Boiled.'
  );

  useEffect(() => {
    const t = setInterval(() => {
      setEggs(([a, b]) => [stepSpinningEgg(a, 0.04), stepSpinningEgg(b, 0.04)]);
    }, 40);
    return () => clearInterval(t);
  }, []);

  const handleSpinAll = () => {
    setEggs(([a, b]) => [spinEggImpulse(a, 18), spinEggImpulse(b, 18)]);
    onLogEvent({ action: 'Spin Both Eggs', detail: 'Applied equal ω₀ = 18 rad/s.', status: 'info' });
  };

  const handleTap = (idx: 0 | 1) => {
    setEggs((prev) =>
      idx === 0 ? [tapStopEgg(prev[0]), prev[1]] : [prev[0], tapStopEgg(prev[1])]
    );
    onLogEvent({
      action: `Tap & Release Egg #${idx + 1}`,
      detail: 'Briefly halted outer shell to zero angular velocity.',
      status: 'valid',
    });
  };

  const handleVerify = () => {
    if (guesses[0] === '' || guesses[1] === '' || guesses[0] === guesses[1]) {
      setFeedback('Classify one egg as Raw and the other as Hard-Boiled.');
      return;
    }
    const ok = guesses[0] === eggs[0].type && guesses[1] === eggs[1].type;
    if (ok) {
      onComplete({
        completed: true,
        score: 100,
        moves: 3,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Correctly diagnosed Egg #1 (${eggs[0].type}) and Egg #2 (${eggs[1].type}) via tap-release fluid angular momentum recovery!`,
      });
    } else {
      onLogEvent({
        action: 'Incorrect Egg Classification',
        detail: 'Watch which egg resumes rotating after Tap & Release!',
        status: 'invalid',
      });
      setFeedback('Incorrect! Spin both again and watch which shell restarts turning after a brief tap.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Simplified 2-body coaxial shell-core educational model (not measurement-grade rheology).
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleSpinAll}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <Play className="h-3.5 w-3.5" />
          Spin Both Eggs
        </button>
        <button
          type="button"
          onClick={() => {
            const rf = Math.random() < 0.5;
            setRawFirst(rf);
            setEggs([
              createSpinningEgg(rf ? 'raw' : 'boiled'),
              createSpinningEgg(rf ? 'boiled' : 'raw'),
            ]);
            setGuesses(['', '']);
            setFeedback('Fresh pair of unlabeled eggs ready.');
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Shuffle New Eggs
        </button>
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-text">
        {feedback}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {eggs.map((egg, idx) => {
          const deg = (egg.shellAngleRad * 180) / Math.PI;
          const wobble = Math.sin(egg.shellAngleRad * 2) * egg.wobbleAmplitude * 15;
          return (
            <div
              key={idx}
              className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3"
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-lab-text">Unlabeled Egg #{idx + 1}</span>
                <span className="font-mono text-cyan-400">
                  ω_shell = {egg.shellOmega.toFixed(1)} rad/s
                </span>
              </div>

              <div className="rounded-lg bg-lab-bg p-4 flex justify-center">
                <svg viewBox="0 0 120 90" className="w-32 h-24" aria-label={`Egg ${idx + 1}`}>
                  <g transform={`translate(60, 45) rotate(${deg + wobble})`}>
                    <ellipse cx="0" cy="0" rx="28" ry="20" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
                    <line x1="-22" y1="0" x2="22" y2="0" stroke="#06b6d4" strokeWidth="2.5" />
                    <circle cx="14" cy="0" r="3" fill="#f59e0b" />
                  </g>
                </svg>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleTap(idx as 0 | 1)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 py-2 text-xs font-semibold text-amber-300"
                >
                  <Hand className="h-3.5 w-3.5" />
                  Tap &amp; Release
                </button>
                <select
                  aria-label={`Classify Egg ${idx + 1}`}
                  value={guesses[idx]}
                  onChange={(e) => {
                    const val = e.target.value as EggType | '';
                    setGuesses((g) => (idx === 0 ? [val, g[1]] : [g[0], val]));
                  }}
                  className="rounded-lg border border-lab-border bg-lab-bg px-2.5 py-2 text-xs font-mono text-lab-text"
                >
                  <option value="">Classify...</option>
                  <option value="raw">Raw (Liquid)</option>
                  <option value="boiled">Hard-Boiled</option>
                </select>
              </div>

              {xrayEnabled && (
                <div className="text-[11px] font-mono text-cyan-300">
                  X-RAY Internal Core ω_core: {egg.fluidOmega.toFixed(1)} rad/s · Wobble:{' '}
                  {(egg.wobbleAmplitude * 100).toFixed(0)}%
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleVerify}
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
      >
        Submit Diagnosis
      </button>
    </div>
  );
};

export default SpinningEggGame;
