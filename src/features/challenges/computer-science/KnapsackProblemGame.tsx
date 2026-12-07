import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  DEFAULT_KNAPSACK_ITEMS,
  solveKnapsackDP,
  solveKnapsackGreedyByRatio,
} from '@/engines/computer-science/knapsackProblem';
import { PackageCheck, RotateCcw } from 'lucide-react';

export const KnapsackProblemGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [capacity, setCapacity] = useState(10);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const items = DEFAULT_KNAPSACK_ITEMS;
  const dpResult = useMemo(() => solveKnapsackDP(items, capacity), [items, capacity]);
  const greedyResult = useMemo(
    () => solveKnapsackGreedyByRatio(items, capacity),
    [items, capacity]
  );

  const currentWeight = selectedIds.reduce(
    (s, id) => s + (items.find((i) => i.id === id)?.weight ?? 0),
    0
  );
  const currentValue = selectedIds.reduce(
    (s, id) => s + (items.find((i) => i.id === id)?.value ?? 0),
    0
  );

  const toggleItem = (id: number) => {
    const item = items.find((i) => i.id === id)!;
    if (selectedIds.includes(id)) {
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      onLogEvent({
        action: `Unpack ${item.name}`,
        detail: `-${item.weight}kg, -$${item.value}`,
        status: 'info',
      });
    } else {
      if (currentWeight + item.weight > capacity) {
        onLogEvent({
          action: `Rejected ${item.name}`,
          detail: `Adding ${item.weight}kg exceeds ${capacity}kg capacity!`,
          status: 'invalid',
        });
        return;
      }
      setSelectedIds((prev) => [...prev, id]);
      onLogEvent({
        action: `Pack ${item.name}`,
        detail: `${item.weight}kg, $${item.value}`,
        status: 'valid',
      });
    }
  };

  const handleSubmitPayload = () => {
    const ratio = dpResult.optimalValue > 0 ? currentValue / dpResult.optimalValue : 1;
    const score = currentValue === dpResult.optimalValue ? 100 : Math.max(55, Math.round(ratio * 95));
    onComplete({
      completed: true,
      score,
      moves: selectedIds.length,
      elapsedSeconds: 0,
      hintsUsed: 0,
      summaryText: `Packed $${currentValue} value at ${currentWeight}/${capacity}kg capacity.`,
      optimalComparison: `0/1 DP Optimum: $${dpResult.optimalValue} (${dpResult.optimalWeight}kg) vs Greedy Ratio: $${greedyResult.totalValue}.`,
    });
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3">
          <label className="text-xs text-amber-200 flex items-center gap-3">
            Payload Capacity: <strong className="font-mono">{capacity} kg</strong>
            <input
              type="range"
              min={5}
              max={20}
              value={capacity}
              onChange={(e) => {
                setCapacity(Number(e.target.value));
                setSelectedIds([]);
              }}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-xs text-amber-300">
            DP Optimum: ${dpResult.optimalValue}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">WEIGHT USED</div>
          <div className="text-lg font-bold text-cyan-400">
            {currentWeight} / {capacity} kg
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">YOUR VALUE</div>
          <div className="text-lg font-bold text-emerald-400">${currentValue}</div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">GREEDY (V/W)</div>
          <div className="text-lg font-bold text-amber-400">${greedyResult.totalValue}</div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">0/1 DP OPTIMUM</div>
          <div className="text-lg font-bold text-lab-text">${dpResult.optimalValue}</div>
        </div>
      </div>

      {/* Item Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => {
          const packed = selectedIds.includes(item.id);
          const fits = packed || currentWeight + item.weight <= capacity;
          return (
            <button
              key={item.id}
              type="button"
              disabled={!fits}
              onClick={() => toggleItem(item.id)}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                packed
                  ? 'border-cyan-400 bg-cyan-500/15'
                  : fits
                  ? 'border-lab-border bg-lab-panel hover:border-cyan-500/40'
                  : 'border-lab-border/40 bg-lab-bg opacity-45 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between font-semibold text-xs text-lab-text">
                <span>{item.name}</span>
                <span className="font-mono text-emerald-400">${item.value}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-lab-muted">
                <span>Weight: {item.weight} kg</span>
                <span>Ratio: {(item.value / item.weight).toFixed(1)} $/kg</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleSubmitPayload}
          disabled={selectedIds.length === 0}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          <PackageCheck className="h-4 w-4" />
          Lock Payload &amp; Compare vs 0/1 DP
        </button>
        <button
          type="button"
          onClick={() => setSelectedIds([])}
          className="inline-flex items-center gap-1 rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs space-y-2 overflow-x-auto">
          <div className="font-mono font-semibold text-cyan-300">
            X-RAY: 0/1 Dynamic Programming Matrix dp[item][weight]
          </div>
          <table className="w-full font-mono text-[10px] border-collapse">
            <thead>
              <tr className="text-lab-muted">
                <th className="p-1 text-left">Item \ w</th>
                {Array.from({ length: capacity + 1 }, (_, w) => (
                  <th key={w} className="p-1 text-center">
                    {w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dpResult.dp.map((row, i) => (
                <tr key={i} className="border-t border-lab-border/40">
                  <td className="p-1 text-lab-muted">
                    {i === 0 ? '∅' : items[i - 1].name.slice(0, 8)}
                  </td>
                  {row.map((val, w) => (
                    <td
                      key={w}
                      className={`p-1 text-center ${
                        i === items.length && w === capacity
                          ? 'bg-emerald-500/25 text-emerald-300 font-bold'
                          : 'text-lab-text'
                      }`}
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default KnapsackProblemGame;
