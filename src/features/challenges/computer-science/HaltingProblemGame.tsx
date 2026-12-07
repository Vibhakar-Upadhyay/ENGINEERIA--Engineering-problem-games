import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  HALTING_SAMPLE_PROGRAMS,
  evaluateDiagonalParadox,
} from '@/engines/computer-science/haltingProblem';
import { Play, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const HaltingProblemGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [selectedId, setSelectedId] = useState(HALTING_SAMPLE_PROGRAMS[0].id);
  const [executions, setExecutions] = useState<
    Record<string, { halted: boolean; steps: number; trace: string[] }>
  >({});
  const [classifications, setClassifications] = useState<Record<string, 'halts' | 'loops'>>({});
  const [oraclePred, setOraclePred] = useState<'halts' | 'loops' | null>(null);
  const [testedBothBranches, setTestedBothBranches] = useState<{ halts: boolean; loops: boolean }>({
    halts: false,
    loops: false,
  });

  const activeProg = HALTING_SAMPLE_PROGRAMS.find((p) => p.id === selectedId)!;
  const exec = executions[activeProg.id];

  const handleRunProgram = () => {
    const res = activeProg.execute(activeProg.stepLimit);
    setExecutions((prev) => ({ ...prev, [activeProg.id]: res }));
    onLogEvent({
      action: `Execute "${activeProg.title}"`,
      detail: res.halted
        ? `Terminated cleanly in ${res.steps} steps.`
        : `Hit step cap (${res.steps} steps) without halting.`,
      status: 'info',
    });
  };

  const handleClassify = (choice: 'halts' | 'loops') => {
    const correct = choice === activeProg.expectedBehavior;
    setClassifications((prev) => ({ ...prev, [activeProg.id]: choice }));
    onLogEvent({
      action: `Classify "${activeProg.title}" as ${choice.toUpperCase()}`,
      detail: correct ? 'Classification matches theoretical behavior.' : 'Re-check loop termination condition.',
      status: correct ? 'valid' : 'invalid',
    });
  };

  const paradoxResult = oraclePred ? evaluateDiagonalParadox(oraclePred) : null;

  const allClassifiedCorrectly = HALTING_SAMPLE_PROGRAMS.every(
    (p) => classifications[p.id] === p.expectedBehavior
  );
  const canComplete = allClassifiedCorrectly && testedBothBranches.halts && testedBothBranches.loops;

  return (
    <div className="space-y-5">
      {/* Program Tabs */}
      <div className="flex flex-wrap gap-2">
        {HALTING_SAMPLE_PROGRAMS.map((p) => {
          const isCorrect = classifications[p.id] === p.expectedBehavior;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                selectedId === p.id
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                  : isCorrect
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-lab-border bg-lab-panel text-lab-muted'
              }`}
            >
              {p.title} {isCorrect ? '✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Code & Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-lab-text">{activeProg.title}</h3>
            <button
              type="button"
              onClick={handleRunProgram}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <Play className="h-3.5 w-3.5" />
              Run Bounded Trace
            </button>
          </div>
          <pre className="rounded-lg bg-lab-bg p-3 font-mono text-xs text-cyan-200 border border-lab-border">
            {activeProg.code.join('\n')}
          </pre>
          <p className="text-xs text-lab-muted">{activeProg.description}</p>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleClassify('halts')}
              className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${
                classifications[activeProg.id] === 'halts'
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                  : 'border-lab-border bg-lab-bg text-lab-text'
              }`}
            >
              Classify: Halts
            </button>
            <button
              type="button"
              onClick={() => handleClassify('loops')}
              className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${
                classifications[activeProg.id] === 'loops'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                  : 'border-lab-border bg-lab-bg text-lab-text'
              }`}
            >
              Classify: Loops Forever
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2">
          <div className="text-xs font-mono uppercase text-lab-muted">Execution Trace</div>
          {!exec ? (
            <p className="text-xs text-lab-muted py-6">
              Click &quot;Run Bounded Trace&quot; to inspect up to {activeProg.stepLimit} execution steps.
            </p>
          ) : (
            <div className="space-y-2">
              <div
                className={`text-xs font-mono font-semibold ${
                  exec.halted ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {exec.halted
                  ? `HALTED after ${exec.steps} steps`
                  : `REACHED CAP (${exec.steps} steps) — still running!`}
              </div>
              <div className="max-h-40 overflow-y-auto rounded bg-lab-bg p-2.5 font-mono text-[11px] text-lab-muted space-y-0.5 border border-lab-border">
                {exec.trace.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Turing Diagonalization Sandbox */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-3">
        <div className="text-sm font-semibold text-amber-300">
          Diagonalization Lab: Test Hypothetical Halting Oracle H(D, D)
        </div>
        <p className="text-xs text-lab-muted leading-relaxed">
          Construct Paradox Machine <code className="text-lab-text">D(P)</code>: &ldquo;Ask oracle{' '}
          <code className="text-lab-text">H(P, P)</code>. If H says HALTS, enter infinite loop; if H
          says LOOPS, immediately halt.&rdquo; Now feed D to itself: <strong className="text-lab-text">D(D)</strong>!
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setOraclePred('halts');
              setTestedBothBranches((p) => ({ ...p, halts: true }));
              onLogEvent({
                action: 'Test H(D,D) = HALTS',
                detail: 'Contradiction: D(D) loops forever!',
                status: 'valid',
              });
            }}
            className="rounded-lg border border-amber-500/40 bg-lab-panel px-3 py-2 text-xs font-semibold text-lab-text hover:border-amber-400"
          >
            Suppose H(D, D) says &ldquo;HALTS&rdquo;
          </button>
          <button
            type="button"
            onClick={() => {
              setOraclePred('loops');
              setTestedBothBranches((p) => ({ ...p, loops: true }));
              onLogEvent({
                action: 'Test H(D,D) = LOOPS',
                detail: 'Contradiction: D(D) halts immediately!',
                status: 'valid',
              });
            }}
            className="rounded-lg border border-amber-500/40 bg-lab-panel px-3 py-2 text-xs font-semibold text-lab-text hover:border-amber-400"
          >
            Suppose H(D, D) says &ldquo;LOOPS&rdquo;
          </button>
        </div>

        {paradoxResult && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{paradoxResult.explanation}</span>
          </div>
        )}
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          <span className="text-cyan-300 font-semibold">X-RAY Computability Limit:</span>{' '}
          Halting is semi-decidable (recursively enumerable): a universal simulator detects halting
          if it occurs, but cannot decide non-halting in general (undecidable).
        </div>
      )}

      <button
        type="button"
        disabled={!canComplete}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: 6,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Classified all 4 sample programs and verified Turing’s diagonalization contradiction on both oracle branches.',
          })
        }
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        <CheckCircle2 className="h-4 w-4" />
        Complete Computability Lab (Classify all 4 programs + Test both H(D,D) branches)
      </button>
    </div>
  );
};

export default HaltingProblemGame;
