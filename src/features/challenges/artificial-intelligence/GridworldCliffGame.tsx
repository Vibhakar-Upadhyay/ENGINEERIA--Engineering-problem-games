import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  GOAL_POS,
  GRID_COLS,
  GRID_ROWS,
  GridAction,
  RLTrainingResult,
  START_POS,
  isCliffCell,
  stepCliffEnvironment,
  trainCliffAgent,
} from '@/engines/artificial-intelligence/gridworldCliff';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play, RotateCcw } from 'lucide-react';

const ARROWS = ['↑', '→', '↓', '←'];

export const GridworldCliffGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [pos, setPos] = useState({ r: START_POS.r, c: START_POS.c });
  const [manualReturn, setManualReturn] = useState(0);
  const [epsilon, setEpsilon] = useState(0.1);
  const [trained, setTrained] = useState<{
    sarsa: RLTrainingResult;
    qLearning: RLTrainingResult;
  } | null>(null);

  const moveManual = (act: GridAction) => {
    const res = stepCliffEnvironment(pos.r, pos.c, act);
    setPos({ r: res.nextR, c: res.nextC });
    setManualReturn((ret) => ret + res.reward);
    onLogEvent({
      action: `Manual Move ${ARROWS[act]}`,
      detail: res.fellOffCliff
        ? 'FELL INTO CLIFF (-100) — reset to Start!'
        : res.done
        ? 'Reached Goal G!'
        : `Moved to (${res.nextR}, ${res.nextC}), reward -1.`,
      status: res.fellOffCliff ? 'invalid' : res.done ? 'valid' : 'info',
    });
  };

  const handleTrainBoth = () => {
    const sarsa = trainCliffAgent('SARSA', 350, epsilon, 0.25, 0.99, 42);
    const qLearning = trainCliffAgent('Q-Learning', 350, epsilon, 0.25, 0.99, 42);
    setTrained({ sarsa, qLearning });
    onLogEvent({
      action: 'Train SARSA & Q-Learning (350 Episodes)',
      detail: `SARSA mean return=${sarsa.meanEpisodeReturnLast50.toFixed(1)}, Q-Learning=${qLearning.meanEpisodeReturnLast50.toFixed(1)}`,
      status: 'valid',
    });
  };

  const renderPolicyGrid = (res: RLTrainingResult, title: string, accent: string) => {
    const pathSet = new Set(res.greedyPath.map(([r, c]) => `${r},${c}`));
    return (
      <div className="rounded-xl border border-lab-border bg-lab-panel p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <strong style={{ color: accent }}>{title}</strong>
          <span className="font-mono text-[11px] text-lab-muted">
            Last-50 Mean Return: {res.meanEpisodeReturnLast50.toFixed(1)} · Cliff Falls:{' '}
            {res.cliffFallsTotal}
          </span>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="grid grid-cols-12 gap-0.5 min-w-[440px]">
          {Array.from({ length: GRID_ROWS }, (_, r) =>
            Array.from({ length: GRID_COLS }, (_, c) => {
              const cliff = isCliffCell(r, c);
              const isStart = r === START_POS.r && c === START_POS.c;
              const isGoal = r === GOAL_POS.r && c === GOAL_POS.c;
              const onPath = pathSet.has(`${r},${c}`);
              const bestQ = Math.max(...res.qTable[r][c]);
              return (
                <div
                  key={`${r}-${c}`}
                  title={xrayEnabled ? `maxQ=${bestQ.toFixed(1)}` : undefined}
                  className={`h-7 rounded-sm flex flex-col items-center justify-center font-mono text-[10px] border ${
                    cliff
                      ? 'bg-rose-500/30 border-rose-500/40 text-rose-200'
                      : isGoal
                      ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200 font-bold'
                      : onPath
                      ? 'bg-cyan-500/25 border-cyan-400/60 text-cyan-200 font-bold'
                      : 'bg-lab-bg border-lab-border/50 text-lab-muted'
                  }`}
                >
                  <span>
                    {cliff
                      ? '×'
                      : isGoal
                      ? 'G'
                      : isStart
                      ? 'S'
                      : ARROWS[res.greedyPolicy[r][c]]}
                  </span>
                </div>
              );
            })
          )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3 text-xs">
          <label className="text-amber-200 flex items-center gap-3">
            Exploration ε: <strong className="font-mono">{epsilon.toFixed(2)}</strong>
            <input
              type="range"
              min={0.02}
              max={0.3}
              step={0.02}
              value={epsilon}
              onChange={(e) => setEpsilon(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
        </div>
      )}

      {/* Manual Explorer Grid */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-lab-text">
            Interactive 4×12 Cliff Grid (Manual Return:{' '}
            <strong className="font-mono text-cyan-400">{manualReturn}</strong>)
          </span>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => moveManual(0)} aria-label="Move Up" className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-lab-border bg-lab-bg p-1.5 hover:border-cyan-400"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" onClick={() => moveManual(2)} aria-label="Move Down" className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-lab-border bg-lab-bg p-1.5 hover:border-cyan-400"><ArrowDown className="h-4 w-4" /></button>
            <button type="button" onClick={() => moveManual(3)} aria-label="Move Left" className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-lab-border bg-lab-bg p-1.5 hover:border-cyan-400"><ArrowLeft className="h-4 w-4" /></button>
            <button type="button" onClick={() => moveManual(1)} aria-label="Move Right" className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-lab-border bg-lab-bg p-1.5 hover:border-cyan-400"><ArrowRight className="h-4 w-4" /></button>
            <button
              type="button"
              onClick={() => {
                setPos({ r: START_POS.r, c: START_POS.c });
                setManualReturn(0);
              }}
              aria-label="Reset manual explorer"
              className="ml-1 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-lab-border bg-lab-bg px-2.5 py-1.5 text-lab-muted"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="grid grid-cols-12 gap-1 min-w-[440px]">
          {Array.from({ length: GRID_ROWS }, (_, r) =>
            Array.from({ length: GRID_COLS }, (_, c) => {
              const cliff = isCliffCell(r, c);
              const isAgent = pos.r === r && pos.c === c;
              const isGoal = r === GOAL_POS.r && c === GOAL_POS.c;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`h-8 rounded flex items-center justify-center font-mono text-xs border ${
                    isAgent
                      ? 'bg-cyan-500 text-slate-950 border-white font-bold'
                      : cliff
                      ? 'bg-rose-500/25 border-rose-500/40 text-rose-300'
                      : isGoal
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 font-bold'
                      : 'bg-lab-bg border-lab-border/60 text-lab-muted'
                  }`}
                >
                  {isAgent ? '●' : cliff ? 'CLIFF' : isGoal ? 'G' : ''}
                </div>
              );
            })
          )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleTrainBoth}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
      >
        <Play className="h-4 w-4" />
        Train SARSA (On-Policy) &amp; Q-Learning (Off-Policy) Side-by-Side
      </button>

      {trained && (
        <div className="space-y-3">
          {renderPolicyGrid(trained.sarsa, 'SARSA (On-Policy — Learns Safe Upper Path)', '#10b981')}
          {renderPolicyGrid(
            trained.qLearning,
            'Q-Learning (Off-Policy — Hugs Risky Cliff Edge)',
            '#f59e0b'
          )}
        </div>
      )}

      {xrayEnabled && trained && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY TD Target Contrast: SARSA updates toward Q(S&apos;, A&apos;) including ε-random cliff
          slips, producing higher online return ({trained.sarsa.meanEpisodeReturnLast50.toFixed(1)})
          than Q-Learning ({trained.qLearning.meanEpisodeReturnLast50.toFixed(1)}).
        </div>
      )}

      <button
        type="button"
        disabled={!trained}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: 1,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Trained and contrasted on-policy SARSA vs off-policy Q-Learning on Cliff Walking.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete RL Comparison Lab (Train Both Agents First)
      </button>
    </div>
  );
};

export default GridworldCliffGame;
