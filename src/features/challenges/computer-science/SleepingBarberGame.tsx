import React, { useEffect, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  createBarberShopState,
  stepBarberShop,
} from '@/engines/computer-science/sleepingBarber';
import { BarberSprite, CustomerSprite } from '@/components/shared/CartoonCharacters';
import { Armchair, Pause, Play, RotateCcw, Scissors, StepForward } from 'lucide-react';

export const SleepingBarberGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [chairs, setChairs] = useState(3);
  const [arrivalInterval, setArrivalInterval] = useState(3);
  const [haircutDuration, setHaircutDuration] = useState(4);
  const [state, setState] = useState(() => createBarberShopState(3, 3, 4));
  const [running, setRunning] = useState(false);

  const rebuild = (c = chairs, a = arrivalInterval, h = haircutDuration) => {
    setRunning(false);
    setChairs(c);
    setArrivalInterval(a);
    setHaircutDuration(h);
    setState(createBarberShopState(c, a, h));
  };

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setState((prev) => stepBarberShop(prev));
    }, 500);
    return () => clearInterval(t);
  }, [running]);

  const canComplete = state.servedCount >= 10 && state.missedCount === 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Waiting Chairs K: <strong className="font-mono text-cyan-400">{chairs}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={6}
            value={chairs}
            onChange={(e) => rebuild(Number(e.target.value), arrivalInterval, haircutDuration)}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Arrival Every: <strong className="font-mono text-cyan-400">{arrivalInterval} ticks</strong>
          </span>
          <input
            type="range"
            min={1}
            max={6}
            value={arrivalInterval}
            onChange={(e) => rebuild(chairs, Number(e.target.value), haircutDuration)}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Haircut Duration: <strong className="font-mono text-amber-400">{haircutDuration} ticks</strong>
          </span>
          <input
            type="range"
            min={1}
            max={6}
            value={haircutDuration}
            onChange={(e) => rebuild(chairs, arrivalInterval, Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Start Shop'}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = stepBarberShop(state);
              setState(next);
              onLogEvent({
                action: `Tick ${next.tick}`,
                detail: next.lastEvent,
                status: next.missedCount > state.missedCount ? 'invalid' : 'info',
              });
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-2.5 py-1.5 text-xs text-lab-text"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step
          </button>
          <button
            type="button"
            onClick={() => rebuild()}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-2.5 py-1.5 text-xs text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex gap-3 text-xs font-mono">
          <span className="text-emerald-400">Served: {state.servedCount}</span>
          <span className={state.missedCount > 0 ? 'text-rose-400 font-bold' : 'text-lab-muted'}>
            Missed: {state.missedCount}
          </span>
        </div>
      </div>

      {/* Visual Shop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-lab-border bg-lab-panel p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border-2 border-[#18223D]/15 bg-white p-2 shadow-sm shrink-0">
              <BarberSprite sleeping={state.barberStatus !== 'cutting'} className="w-12 h-12" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-mono text-lab-muted">BARBER CHAIR</div>
              <div
                className={`text-sm sm:text-base font-bold font-mono ${
                  state.barberStatus === 'cutting'
                    ? 'text-[#1474E0]'
                    : 'text-amber-600 dark:text-amber-300'
                }`}
              >
                {state.barberStatus === 'cutting'
                  ? `CUTTING (${state.barberRemainingTicks}t left)`
                  : 'SLEEPING (Zzz...)'}
              </div>
            </div>
          </div>
          <Scissors className={`h-7 w-7 shrink-0 ${state.barberStatus === 'cutting' ? 'text-[#1474E0] animate-pulse' : 'text-lab-muted'}`} />
        </div>

        <div className="rounded-xl border border-lab-border bg-lab-panel p-5 space-y-2">
          <div className="text-xs font-mono text-lab-muted">
            WAITING ROOM ({state.waitingQueue.length}/{state.waitingCapacity} occupied)
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: state.waitingCapacity }, (_, idx) => {
              const cust = state.waitingQueue[idx];
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-mono ${
                    cust
                      ? 'border-[#1474E0] bg-white text-[#18223D] shadow-sm font-bold'
                      : 'border-lab-border bg-lab-bg text-lab-muted'
                  }`}
                >
                  {cust ? (
                    <CustomerSprite index={cust} className="w-7 h-7" />
                  ) : (
                    <Armchair className="h-4 w-4" />
                  )}
                  <span>{cust ? `#${cust}` : 'Empty'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-lab-border bg-lab-bg px-4 py-2 text-xs text-lab-muted font-mono">
        [Tick {state.tick}] {state.lastEvent}
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono grid grid-cols-3 gap-2">
          <div>sem(customersWaiting): {state.semaphores.customersWaiting}</div>
          <div>sem(freeSeats): {state.semaphores.freeSeats}</div>
          <div>barberBusy: {state.semaphores.barberBusy}</div>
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
            moves: state.tick,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Tuned semaphore shop capacity/service rate to serve ${state.servedCount} customers with 0 missed arrivals.`,
          });
        }}
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Verify Zero-Drop Tuning (Serve ≥ 10 customers with 0 missed: {state.servedCount}/10, Missed: {state.missedCount})
      </button>
    </div>
  );
};

export default SleepingBarberGame;
