import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  SyncMode,
  consumeItem,
  createProducerConsumerState,
  produceItem,
} from '@/engines/computer-science/producerConsumer';
import { HikerSprite, RobotSprite } from '@/components/shared/CartoonCharacters';
import { AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';

export const ProducerConsumerGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [capacity, setCapacity] = useState(5);
  const [mode, setMode] = useState<SyncMode>('semaphore');
  const [prodMs, setProdMs] = useState(450);
  const [consMs, setConsMs] = useState(650);
  const [state, setState] = useState(() => createProducerConsumerState(5, 'semaphore'));
  const [running, setRunning] = useState(false);

  const reset = (cap = capacity, m = mode) => {
    setRunning(false);
    setCapacity(cap);
    setMode(m);
    setState(createProducerConsumerState(cap, m));
  };

  useEffect(() => {
    if (!running) return;
    const pTimer = setInterval(() => setState((s) => produceItem(s)), prodMs);
    const cTimer = setInterval(() => setState((s) => consumeItem(s)), consMs);
    return () => {
      clearInterval(pTimer);
      clearInterval(cTimer);
    };
  }, [running, prodMs, consMs]);

  const canComplete =
    mode === 'semaphore' &&
    state.producedCount >= 10 &&
    state.consumedCount >= 8 &&
    state.overflowViolations === 0 &&
    state.underflowViolations === 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {(['semaphore', 'unsafe'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                reset(capacity, m);
                onLogEvent({
                  action: `Mode → ${m.toUpperCase()}`,
                  detail: m === 'semaphore' ? 'Counting semaphores active.' : 'Synchronization guards disabled.',
                  status: 'info',
                });
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                mode === m
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                  : 'border-lab-border bg-lab-panel text-lab-muted'
              }`}
            >
              {m === 'semaphore' ? 'Semaphores + Mutex (Safe)' : 'Unsynchronized (Unsafe)'}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Run Pipeline'}
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-2.5 py-1.5 text-xs text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Speed & Capacity Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Producer Interval: <strong className="font-mono text-cyan-400">{prodMs}ms</strong>
          </span>
          <input
            type="range"
            min={200}
            max={1200}
            step={50}
            value={prodMs}
            onChange={(e) => setProdMs(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Consumer Interval: <strong className="font-mono text-amber-400">{consMs}ms</strong>
          </span>
          <input
            type="range"
            min={200}
            max={1200}
            step={50}
            value={consMs}
            onChange={(e) => setConsMs(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Buffer Capacity: <strong className="font-mono text-emerald-400">{capacity} slots</strong>
          </span>
          <input
            type="range"
            min={2}
            max={customMode ? 10 : 8}
            value={capacity}
            onChange={(e) => reset(Number(e.target.value), mode)}
            className="w-full accent-emerald-400"
          />
        </label>
      </div>

      {/* Manual Step Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setState((s) => produceItem(s))}
          className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300"
        >
          + Produce 1 Packet
        </button>
        <button
          type="button"
          onClick={() => setState((s) => consumeItem(s))}
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300"
        >
          - Consume 1 Packet
        </button>
      </div>

      {/* Ring Buffer Slots */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-lab-muted">
          <div className="flex items-center gap-2">
            <HikerSprite className="w-7 h-7" color="#1474E0" />
            <span>
              Producer → Belt ({state.count}/{state.capacity})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>Consumer · H={state.head} · T={state.tail}</span>
            <RobotSprite className="w-7 h-7" mood="happy" />
          </div>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
          {state.buffer.map((val, idx) => (
            <div
              key={idx}
              className={`rounded-lg border p-3 text-center font-mono text-xs ${
                val !== null
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 font-bold'
                  : 'border-lab-border bg-lab-bg text-lab-muted'
              }`}
            >
              <div className="text-[10px] opacity-70">[{idx}]</div>
              <div>{val !== null ? `#${val}` : 'EMPTY'}</div>
            </div>
          ))}
        </div>
        <div className="text-xs font-mono text-lab-muted">{state.lastAction}</div>
      </div>

      {(state.overflowViolations > 0 || state.underflowViolations > 0) && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          Buffer corruption detected! Overflows: {state.overflowViolations}, Underflows:{' '}
          {state.underflowViolations}. Switch to Semaphores + Mutex mode!
        </div>
      )}

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>emptySlots: {state.capacity - state.count}</div>
          <div>fullSlots: {state.count}</div>
          <div>Blocked Prod: {state.blockedProducers}</div>
          <div>Blocked Cons: {state.blockedConsumers}</div>
        </div>
      )}

      <button
        type="button"
        disabled={!canComplete}
        onClick={() => {
          setRunning(false);
          onComplete({
            completed: true,
            score: 100,
            moves: state.producedCount + state.consumedCount,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Safely synchronized ${state.producedCount} productions and ${state.consumedCount} consumptions with 0 overflow/underflow errors.`,
          });
        }}
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Verify Safe Synchronization (Safe Mode: Produce ≥10 [{state.producedCount}], Consume ≥8 [{state.consumedCount}], 0 violations)
      </button>
    </div>
  );
};

export default ProducerConsumerGame;
