import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  GeneralOrder,
  runByzantineSimulation,
} from '@/engines/computer-science/byzantineGenerals';
import { GeneralSprite } from '@/components/shared/CartoonCharacters';
import { CheckCircle2, ShieldAlert } from 'lucide-react';

export const ByzantineGeneralsGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [totalGenerals, setTotalGenerals] = useState(4);
  const [traitors, setTraitors] = useState<number[]>([0]);
  const [order, setOrder] = useState<GeneralOrder>('ATTACK');
  const [exploredInvalid, setExploredInvalid] = useState(false);
  const [exploredValid, setExploredValid] = useState(false);

  const sim = useMemo(
    () => runByzantineSimulation(totalGenerals, traitors, order),
    [totalGenerals, traitors, order]
  );

  const toggleTraitor = (id: number) => {
    setTraitors((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRecordRun = () => {
    if (!sim.meetsBound) {
      setExploredInvalid(true);
    } else {
      setExploredValid(true);
    }
    onLogEvent({
      action: `Run OM(${sim.traitorCount}) with N=${sim.totalGenerals}, f=${sim.traitorCount}`,
      detail: sim.loyalConsensusReached
        ? `Loyal consensus reached (${sim.loyalDecisions[0]}).`
        : `Consensus FAILED! Loyal nodes split: ${sim.loyalDecisions.join(', ')}.`,
      status: sim.loyalConsensusReached ? 'valid' : 'invalid',
      stateSnapshot: { N: sim.totalGenerals, f: sim.traitorCount, boundMet: sim.meetsBound },
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Total Generals N: <strong className="font-mono text-cyan-400">{totalGenerals}</strong>
          </span>
          <input
            type="range"
            min={3}
            max={customMode ? 7 : 6}
            value={totalGenerals}
            onChange={(e) => {
              const n = Number(e.target.value);
              setTotalGenerals(n);
              setTraitors((prev) => prev.filter((id) => id < n));
            }}
            className="w-full accent-cyan-400"
          />
        </label>

        <div className="space-y-1">
          <span className="text-lab-muted block">Commander&apos;s Order:</span>
          <div className="flex gap-2">
            {(['ATTACK', 'RETREAT'] as const).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOrder(o)}
                className={`flex-1 rounded-lg border py-1.5 font-mono font-semibold ${
                  order === o
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                    : 'border-lab-border bg-lab-bg text-lab-muted'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-lab-muted block">BFT Bound Check (N ≥ 3f + 1):</span>
          <div
            className={`rounded-lg border px-3 py-1.5 font-mono font-semibold ${
              sim.meetsBound
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            {totalGenerals} ≥ {3 * sim.traitorCount + 1} : {sim.meetsBound ? 'VALID' : 'VIOLATED'}
          </div>
        </div>
      </div>

      {/* General Nodes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {sim.nodes.map((node) => (
          <div
            key={node.id}
            className={`rounded-xl border p-3 text-xs space-y-2 ${
              node.isTraitor
                ? 'border-rose-500/50 bg-rose-500/10'
                : 'border-emerald-500/30 bg-lab-panel'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-semibold text-lab-text">
              <div className="flex items-center gap-1.5 min-w-0">
                <GeneralSprite
                  role={node.isTraitor ? 'red' : node.id === 0 ? 'gold' : 'blue'}
                  className="w-8 h-8 shrink-0"
                />
                <span className="truncate">{node.label}</span>
              </div>
              <button
                type="button"
                onClick={() => toggleTraitor(node.id)}
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] border shrink-0 ${
                  node.isTraitor
                    ? 'border-rose-400 bg-rose-500/20 text-rose-600 dark:text-rose-300'
                    : 'border-lab-border bg-lab-bg text-lab-muted'
                }`}
              >
                {node.isTraitor ? 'TRAITOR' : 'LOYAL'}
              </button>
            </div>
            {!node.isTraitor ? (
              <div className="font-mono text-[11px] text-cyan-300">
                Final Vote: <strong>{node.finalDecision}</strong>
              </div>
            ) : (
              <div className="font-mono text-[11px] text-rose-300">
                Sends conflicting orders
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Verdict Banner */}
      <div
        className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
          sim.loyalConsensusReached
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
            : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
        }`}
      >
        <span className="flex items-center gap-2">
          {sim.loyalConsensusReached ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
          )}
          {sim.loyalConsensusReached
            ? `Loyal Consensus Achieved: All loyal generals agree on ${sim.loyalDecisions[0]}.`
            : `Consensus Broken! With N=${sim.totalGenerals} and f=${sim.traitorCount} traitors (N ≤ 3f), loyal lieutenants receive contradictory majority vectors.`}
        </span>
        <button
          type="button"
          onClick={handleRecordRun}
          className="shrink-0 rounded-lg bg-cyan-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-cyan-400"
        >
          Log Round Audit
        </button>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs space-y-2 max-h-48 overflow-y-auto">
          <div className="font-mono font-semibold text-cyan-300">
            X-RAY Oral Message Relay Log ({sim.messages.length} messages)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-[11px]">
            {sim.messages.slice(0, 20).map((m, i) => (
              <div
                key={i}
                className={`rounded px-2 py-1 border ${
                  m.isConflicting
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                    : 'border-lab-border bg-lab-panel text-lab-muted'
                }`}
              >
                R{m.round}: G{m.from} → G{m.to} [{m.value}]
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!(exploredInvalid && exploredValid)}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: 2,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Demonstrated both Byzantine failure (N ≤ 3f) and fault-tolerant consensus (N ≥ 3f + 1).',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Lab (Log 1 failing N ≤ 3f run [{exploredInvalid ? '✓' : '·'}] &amp; 1 valid N ≥ 3f+1 run [{exploredValid ? '✓' : '·'}])
      </button>
    </div>
  );
};

export default ByzantineGeneralsGame;
