import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  countAmbiguousSignatures,
  createPoisonedWineState,
  decodeStripMask,
  generateBinaryAssignments,
  runWinePoolTest,
  submitWineGuess,
} from '@/engines/logic-systems/poisonedWine';
import { FlaskConical, RotateCcw, TestTube2 } from 'lucide-react';

export const PoisonedWineGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [bottleCount, setBottleCount] = useState(1000);
  const [state, setState] = useState(() => createPoisonedWineState(1000, 10));
  const [guessInput, setGuessInput] = useState('');
  const [inspectBottle, setInspectBottle] = useState(42);
  const [feedback, setFeedback] = useState(
    'Design/verify your 10-bit binary pooling matrix, run the single parallel assay, then decode the poisoned bottle ID.'
  );

  const ambiguous = countAmbiguousSignatures(state.bottleAssignments);

  const handleApplyDisjointNaive = () => {
    // Naive 100-bottles-per-strip grouping to let students see ambiguity!
    const naive = Array.from({ length: state.bottleCount }, (_, b) => {
      const group = Math.min(9, Math.floor(b / Math.ceil(state.bottleCount / 10)));
      return 1 << group;
    });
    setState((prev) => ({
      ...prev,
      bottleAssignments: naive,
      stripsTested: false,
      stripResults: Array(10).fill(false),
    }));
    setFeedback(
      'Switched to naive 1-strip-per-100-bottles pooling. Notice Concept X-Ray: 1,000 bottles share only 10 signatures!'
    );
    onLogEvent({
      action: 'Select Naive Disjoint Pooling',
      detail: 'Only 10 distinct syndromes for 1,000 bottles (ambiguous!).',
      status: 'suboptimal',
    });
  };

  const handleApplyBinary = () => {
    setState((prev) => ({
      ...prev,
      bottleAssignments: generateBinaryAssignments(prev.bottleCount),
      stripsTested: false,
      stripResults: Array(10).fill(false),
    }));
    setFeedback('Binary Bitmask pooling active: every bottle has a unique 10-bit signature.');
    onLogEvent({
      action: 'Select Binary Bitmask Pooling',
      detail: '0-indexed bottle IDs mapped to 10-bit masks (0..999).',
      status: 'valid',
    });
  };

  const handleRunTest = () => {
    const next = runWinePoolTest(state);
    setState(next);
    const decoded = decodeStripMask(next.stripResults);
    onLogEvent({
      action: 'Run Parallel 10-Strip Assay',
      detail: `Strip pattern (bit9..0): ${[...next.stripResults]
        .reverse()
        .map((v) => (v ? '1' : '0'))
        .join('')}`,
      status: ambiguous > 0 ? 'suboptimal' : 'valid',
      stateSnapshot: { decodedIfBinary: decoded },
    });
    setFeedback(
      ambiguous > 0
        ? `Assay complete, but pooling is ambiguous across ~100 bottles! Switch to Binary Bitmask pooling and re-test.`
        : `Assay complete! Decode the 10-bit strip signature (bit 9 → bit 0) into a bottle number (0..${state.bottleCount - 1}).`
    );
  };

  const handleVerifyDecode = () => {
    const num = Number(guessInput);
    if (!Number.isInteger(num) || num < 0 || num >= state.bottleCount) {
      setFeedback(`Enter an integer bottle ID from 0 to ${state.bottleCount - 1}.`);
      return;
    }
    const next = submitWineGuess(state, num);
    setState(next);
    if (next.solved) {
      onLogEvent({
        action: `Decoded Bottle #${num}`,
        detail: 'Exact match with poisoned bottle!',
        status: 'valid',
      });
      onComplete({
        completed: true,
        score: 100,
        moves: 2,
        optimalMoves: 1,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Decoded poisoned bottle #${num} out of ${state.bottleCount} bottles in a single parallel 10-strip round.`,
      });
    } else {
      onLogEvent({
        action: `Wrong Decode #${num}`,
        detail: 'Check binary weights 2^0 through 2^9 from Strip 0..9.',
        status: 'invalid',
      });
      setFeedback(`Bottle #${num} is clean! Re-sum 2^i for every POSITIVE strip (S0=1, S1=2, S2=4, ...).`);
    }
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <label className="text-xs text-amber-200 flex items-center gap-3">
            Total Bottles: <strong className="font-mono">{bottleCount}</strong>
            <input
              type="range"
              min={16}
              max={1024}
              step={16}
              value={bottleCount}
              onChange={(e) => {
                const n = Number(e.target.value);
                setBottleCount(n);
                setState(createPoisonedWineState(n, 10));
              }}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-xs text-amber-300">Max capacity: 2^10 = 1,024</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleApplyBinary}
            className="rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300"
          >
            Use 10-Bit Binary Matrix
          </button>
          <button
            type="button"
            onClick={handleApplyDisjointNaive}
            className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-xs text-lab-muted hover:text-lab-text"
          >
            Test Naive 10-Group Pooling
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setState(createPoisonedWineState(bottleCount, 10));
            setGuessInput('');
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-xs text-lab-muted hover:text-lab-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Poisoned Bottle
        </button>
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-text">
        {feedback}
      </div>

      {/* 10 Test Strips */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase text-lab-muted flex items-center gap-1.5">
            <TestTube2 className="h-4 w-4 text-cyan-400" />
            10 Parallel Test Strips (Bit 9 ← Bit 0)
          </span>
          <button
            type="button"
            onClick={handleRunTest}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Execute Single Assay
          </button>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {[9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((bit) => {
            const pos = state.stripsTested && state.stripResults[bit];
            return (
              <div
                key={bit}
                className={`rounded-lg border p-2.5 text-center font-mono ${
                  !state.stripsTested
                    ? 'border-lab-border bg-lab-bg text-lab-muted'
                    : pos
                    ? 'border-rose-500 bg-rose-500/20 text-rose-300'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                }`}
              >
                <div className="text-[10px]">S{bit}</div>
                <div className="text-[10px] text-lab-muted">2^{bit}={1 << bit}</div>
                <div className="mt-1 text-sm font-bold">
                  {!state.stripsTested ? '?' : pos ? '1 (+)' : '0 (-)'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Decode Submission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
          <div className="text-xs font-semibold text-lab-text">
            Decode Poisoned Bottle ID (0 – {state.bottleCount - 1})
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              max={state.bottleCount - 1}
              value={guessInput}
              onChange={(e) => setGuessInput(e.target.value)}
              placeholder="e.g. 517"
              className="flex-1 rounded-lg border border-lab-border bg-lab-bg px-3 py-2 font-mono text-sm text-lab-text"
            />
            <button
              type="button"
              disabled={!state.stripsTested}
              onClick={handleVerifyDecode}
              className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
            >
              Submit ID
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-lab-muted">Inspect Bottle Pooling Assignment:</span>
            <input
              type="number"
              min={0}
              max={state.bottleCount - 1}
              value={inspectBottle}
              onChange={(e) =>
                setInspectBottle(
                  Math.max(0, Math.min(state.bottleCount - 1, Number(e.target.value) || 0))
                )
              }
              className="w-20 rounded border border-lab-border bg-lab-bg px-2 py-1 font-mono text-xs text-lab-text"
            />
          </div>
          <div className="font-mono text-xs text-cyan-300">
            Bottle #{inspectBottle} → Strips:{' '}
            {[9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
              .filter((b) => ((state.bottleAssignments[inspectBottle] ?? 0) >> b) & 1)
              .map((b) => `S${b}`)
              .join(', ') || 'None (0000000000)'}
          </div>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono space-y-1">
          <div className="text-cyan-300 font-semibold">
            X-RAY: Codebook Uniqueness Audit — Ambiguous Bottles: {ambiguous}/{state.bottleCount}
          </div>
          {state.stripsTested && (
            <div className="text-lab-muted">
              Syndrome integer decoded from strips: {decodeStripMask(state.stripResults)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PoisonedWineGame;
