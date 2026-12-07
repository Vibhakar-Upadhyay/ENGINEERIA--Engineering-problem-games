import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  BanditRunSummary,
  DEFAULT_BANDIT_ARMS,
  runEpsilonGreedyPolicy,
  runUCB1Policy,
  sampleBernoulliArm,
} from '@/engines/artificial-intelligence/multiArmedBandit';
import { BarChart2, RotateCcw } from 'lucide-react';

export const MultiArmedBanditGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const arms = DEFAULT_BANDIT_ARMS;
  const bestMean = Math.max(...arms.map((a) => a.trueMean));

  const [pulls, setPulls] = useState<number[]>(Array(5).fill(0));
  const [sums, setSums] = useState<number[]>(Array(5).fill(0));
  const [totalPulls, setTotalPulls] = useState(0);
  const [totalReward, setTotalReward] = useState(0);
  const [lastMsg, setLastMsg] = useState('Pull slot arms manually to discover the highest-paying arm.');
  const [benchmarks, setBenchmarks] = useState<BanditRunSummary[]>([]);

  const handlePullArm = (idx: number) => {
    const r = sampleBernoulliArm(arms[idx].trueMean);
    setPulls((prev) => prev.map((v, i) => (i === idx ? v + 1 : v)));
    setSums((prev) => prev.map((v, i) => (i === idx ? v + r : v)));
    setTotalPulls((t) => t + 1);
    setTotalReward((s) => s + r);
    setLastMsg(`${arms[idx].label} paid ${r === 1 ? '+1 REWARD!' : '0 (miss)'}`);
    onLogEvent({
      action: `Pull ${arms[idx].label}`,
      detail: `Reward=${r}, Total=${totalReward + r}/${totalPulls + 1}`,
      status: r === 1 ? 'valid' : 'info',
    });
  };

  const handleBenchmark = () => {
    const eps = runEpsilonGreedyPolicy(arms, 500, 0.12);
    const ucb = runUCB1Policy(arms, 500, 1.4);
    setBenchmarks([eps, ucb]);
    onLogEvent({
      action: 'Benchmark ε-Greedy vs UCB1 (500 rounds)',
      detail: `ε-Greedy regret=${eps.cumulativeRegret.toFixed(1)}, UCB1 regret=${ucb.cumulativeRegret.toFixed(1)}`,
      status: 'valid',
    });
  };

  const manualRegret = Math.max(0, totalPulls * bestMean - totalReward);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex gap-3">
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Pulls: <strong className="text-cyan-400">{totalPulls}</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Reward: <strong className="text-emerald-400">{totalReward}</strong>
          </span>
          <span className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5">
            Manual Regret: <strong className="text-amber-300">{manualRegret.toFixed(1)}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setPulls(Array(5).fill(0));
            setSums(Array(5).fill(0));
            setTotalPulls(0);
            setTotalReward(0);
            setBenchmarks([]);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Casino
        </button>
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-text">
        {lastMsg}
      </div>

      {/* 5 Slot Arms */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {arms.map((arm, idx) => {
          const n = pulls[idx];
          const mean = n > 0 ? sums[idx] / n : 0;
          const ucbScore =
            n > 0 && totalPulls > 0
              ? mean + 1.4 * Math.sqrt(Math.log(totalPulls) / n)
              : Infinity;

          return (
            <button
              key={arm.id}
              type="button"
              onClick={() => handlePullArm(idx)}
              className="rounded-xl border border-lab-border bg-lab-panel p-3.5 text-center space-y-2 hover:border-cyan-400 transition-colors"
            >
              <div className="font-mono text-xs font-bold text-cyan-300">{arm.label}</div>
              <div className="text-lg font-bold font-mono text-lab-text">
                {n > 0 ? `${(mean * 100).toFixed(0)}%` : '—'}
              </div>
              <div className="text-[11px] font-mono text-lab-muted">Pulls: {n}</div>
              {xrayEnabled && (
                <div className="border-t border-lab-border pt-1.5 text-[10px] font-mono text-amber-300 space-y-0.5">
                  <div>True μ: {(arm.trueMean * 100).toFixed(0)}%</div>
                  <div>UCB1: {Number.isFinite(ucbScore) ? ucbScore.toFixed(2) : '∞'}</div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Automated Algorithm Comparison */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-semibold text-lab-text">
            <BarChart2 className="h-4 w-4 text-cyan-400" />
            Compare ε-Greedy vs UCB1 (500 Rounds)
          </span>
          <button
            type="button"
            onClick={handleBenchmark}
            className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Run 500-Round Benchmark
          </button>
        </div>

        {benchmarks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            {benchmarks.map((b) => (
              <div key={b.algorithm} className="rounded-lg bg-lab-bg p-3 border border-lab-border space-y-1">
                <div className="font-bold text-cyan-300">{b.algorithm}</div>
                <div>Total Reward: {b.totalReward} / 500</div>
                <div className="text-amber-300">Cumulative Regret: {b.cumulativeRegret.toFixed(1)}</div>
                <div className="text-[10px] text-lab-muted">Pulls: [{b.armPulls.join(', ')}]</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={totalPulls < 10 || benchmarks.length === 0}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: totalPulls,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Explored 5 stochastic arms (${totalPulls} manual pulls) and benchmarked ε-greedy vs UCB1 cumulative regret.`,
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Bandit Lab (Pull ≥ 10 arms [{Math.min(10, totalPulls)}/10] &amp; Run Benchmark [{benchmarks.length > 0 ? '✓' : '·'}])
      </button>
    </div>
  );
};

export default MultiArmedBanditGame;
