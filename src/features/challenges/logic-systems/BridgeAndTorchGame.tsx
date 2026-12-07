import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import { createBridgeState, crossBridge } from '@/engines/logic-systems/bridgeAndTorch';
import { HikerSprite, TorchSprite } from '@/components/shared/CartoonCharacters';
import { ArrowLeftRight, Flame, RotateCcw } from 'lucide-react';

const HIKER_COLORS = ['#1474E0', '#53CE17', '#F97316', '#8B5CF6', '#EC4899', '#06B6D4'];

export const BridgeAndTorchGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [customTimesInput, setCustomTimesInput] = useState('1, 2, 5, 10');
  const [state, setState] = useState(() => createBridgeState([1, 2, 5, 10]));
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const toggleSelect = (id: number) => {
    setError(null);
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 2 ? [...prev, id] : prev
    );
  };

  const applyCustomTimes = () => {
    const parsed = customTimesInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n >= 1 && n <= 60);
    if (parsed.length < 2 || parsed.length > 6) {
      setError('Enter 2 to 6 comma-separated positive times (1–60 minutes).');
      return;
    }
    setState(createBridgeState(parsed));
    setSelected([]);
    setError(null);
  };

  const handleCross = () => {
    const res = crossBridge(state, selected);
    if (res.error) {
      setError(res.error);
      onLogEvent({
        action: 'Invalid Crossing Attempt',
        detail: res.error,
        status: 'invalid',
      });
      return;
    }

    const names = selected
      .map((id) => state.people.find((p) => p.id === id)?.label ?? `#${id}`)
      .join(' + ');

    onLogEvent({
      action: `Cross ${state.torchSide === 'west' ? 'West → East' : 'East → West'}`,
      detail: `${names} crossed in ${res.cost} min (cumulative ${res.state.totalTime} min).`,
      status: res.state.totalTime > res.state.optimalTime ? 'suboptimal' : 'valid',
      stateSnapshot: { totalTime: res.state.totalTime, torchSide: res.state.torchSide },
    });

    setState(res.state);
    setSelected([]);
    setError(null);

    if (res.state.solved) {
      const diff = res.state.totalTime - res.state.optimalTime;
      const score = diff === 0 ? 100 : Math.max(55, 100 - diff * 8);
      onComplete({
        completed: true,
        score,
        moves: res.state.moves,
        optimalMoves: res.state.optimalTime,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `All engineers crossed in ${res.state.totalTime} minutes across ${res.state.moves} trips.`,
        optimalComparison: `Exact shortest possible schedule is ${res.state.optimalTime} minutes.`,
      });
    }
  };

  const westPeople = state.people.filter((p) => p.side === 'west' && !selected.includes(p.id));
  const eastPeople = state.people.filter((p) => p.side === 'east' && !selected.includes(p.id));
  const onBridgePeople = state.people.filter((p) => selected.includes(p.id));

  const renderHikerBadge = (p: (typeof state.people)[number], onBridge: boolean) => {
    const selectable = (p.side === state.torchSide && !state.solved) || onBridge;
    const color = HIKER_COLORS[p.id % HIKER_COLORS.length];
    return (
      <button
        key={p.id}
        type="button"
        disabled={!selectable}
        onClick={() => toggleSelect(p.id)}
        className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-2.5 py-2 transition-all ${
          onBridge
            ? 'border-[#FAC602] bg-white shadow-md scale-[1.03]'
            : selectable
            ? 'border-[#18223D]/20 bg-white hover:border-[#1474E0] hover:-translate-y-0.5 shadow-sm'
            : 'border-[#18223D]/10 bg-white/80 opacity-75'
        }`}
      >
        <HikerSprite className="w-10 h-10" color={color} />
        <span className="rounded-full bg-[#EEF4FC] px-2 py-0.5 text-[11px] font-bold font-mono text-[#18223D]">
          {p.time}m
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-4">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center gap-3">
          <label className="text-xs text-amber-800 dark:text-amber-200 font-medium">
            Custom Times (comma-separated, 2–6 hikers):
          </label>
          <input
            type="text"
            value={customTimesInput}
            onChange={(e) => setCustomTimesInput(e.target.value)}
            className="rounded-lg border border-lab-border bg-lab-surface px-3 py-1.5 text-xs font-mono text-lab-text"
          />
          <button
            type="button"
            onClick={applyCustomTimes}
            className="rounded-lg bg-[#FAC602] px-3 py-1.5 text-xs font-bold text-[#18223D]"
          >
            Apply Times
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-xl border border-lab-border bg-lab-panel p-3">
          <div className="text-[11px] font-mono text-lab-muted">ELAPSED TIME</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-[#1474E0]">{state.totalTime} min</div>
        </div>
        <div className="rounded-xl border border-lab-border bg-lab-panel p-3">
          <div className="text-[11px] font-mono text-lab-muted">OPTIMAL BOUND</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-[#389E07] dark:text-[#53CE17]">
            {state.optimalTime} min
          </div>
        </div>
        <div className="rounded-xl border border-lab-border bg-lab-panel p-3">
          <div className="text-[11px] font-mono text-lab-muted">TORCH SIDE</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs sm:text-sm font-bold font-mono text-amber-600 dark:text-amber-400 uppercase">
            <Flame className="h-4 w-4 shrink-0" />
            {state.torchSide} Bank
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-200 font-medium">
          {error}
        </div>
      )}

      {/* Visual Night Canyon & Rope Bridge */}
      <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden rounded-2xl border-2 border-[#18223D]/20 shadow-sm min-h-[210px]">
        {/* West Ledge */}
        <div className="bg-[#EFE6CE] p-4 flex flex-col gap-2 border-b-2 md:border-b-0 md:border-r-2 border-[#18223D]/10">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#5C4B2C]">
            <span>WEST LEDGE</span>
            {state.torchSide === 'west' && <TorchSprite className="w-5 h-7" />}
          </div>
          <div className="flex flex-wrap gap-2">
            {westPeople.map((p) => renderHikerBadge(p, false))}
          </div>
        </div>

        {/* Center Suspension Bridge */}
        <div className="bg-[#233258] p-4 flex flex-col items-center justify-center gap-3 relative">
          <div className="text-[11px] font-mono text-[#FAC602] font-bold">
            On Bridge ({onBridgePeople.length}/2)
          </div>
          <div className="flex items-end justify-center gap-2 min-h-[76px] z-10">
            {onBridgePeople.map((p) => renderHikerBadge(p, true))}
            {onBridgePeople.length > 0 && <TorchSprite className="w-7 h-10 mb-2 animate-pulse" />}
            {onBridgePeople.length === 0 && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-mono text-white/90">
                Tap hikers with the torch to board
              </span>
            )}
          </div>
          {/* Wooden Bridge Planks */}
          <div className="w-full h-3 rounded-full bg-[#8B5A2B] border-2 border-[#FAC602]/60 shadow-inner" />
        </div>

        {/* East Ledge */}
        <div className="bg-[#D9EAD3] p-4 flex flex-col gap-2 border-t-2 md:border-t-0 md:border-l-2 border-[#18223D]/10">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#2F5225]">
            <span>EAST CAMP</span>
            {state.torchSide === 'east' && <TorchSprite className="w-5 h-7" />}
          </div>
          <div className="flex flex-wrap gap-2">
            {eastPeople.map((p) => renderHikerBadge(p, false))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={selected.length === 0 || state.solved}
          onClick={handleCross}
          className="game-btn-blue inline-flex items-center gap-2 px-6 py-2.5 text-xs uppercase tracking-wide disabled:opacity-40"
        >
          <ArrowLeftRight className="h-4 w-4" />
          Cross Bridge ({onBridgePeople.length}/2)
        </button>
        <button
          type="button"
          onClick={() => {
            setState(createBridgeState(state.people.map((p) => p.time)));
            setSelected([]);
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-lab-border bg-lab-panel px-4 py-2.5 text-xs font-semibold text-lab-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Start Again
        </button>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          <span className="text-cyan-600 dark:text-cyan-300 font-semibold">X-RAY Bottleneck Check:</span> Optimal
          Dijkstra DP over bitmask states yields {state.optimalTime} min. Pairing the two slowest
          engineers hides the 2nd-slowest cost inside the slowest crossing.
        </div>
      )}
    </div>
  );
};

export default BridgeAndTorchGame;
