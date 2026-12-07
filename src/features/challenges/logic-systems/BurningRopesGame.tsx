import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  burnMinutesToSpatialFraction,
  createBurningRopesState,
  getRemainingBurnCapacityMinutes,
  igniteRopeEnd,
  jumpToNextRopeEvent,
  stepBurningRopes,
  stopRopeTimer,
} from '@/engines/logic-systems/burningRopes';
import { Flame, FastForward, PauseCircle, RotateCcw } from 'lucide-react';

export const BurningRopesGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [state, setState] = useState(() => createBurningRopesState(45));
  const [status, setStatus] = useState(
    'Each non-uniform rope burns in 60 minutes total. Light ends and time exactly 45 minutes.'
  );

  const handleIgnite = (ropeId: 'A' | 'B', end: 'left' | 'right') => {
    const next = igniteRopeEnd(state, ropeId, end);
    setState(next);
    onLogEvent({
      action: `Ignite Rope ${ropeId} (${end} end)`,
      detail: `At t = ${state.elapsedMinutes.toFixed(1)} min.`,
      status: 'valid',
      stateSnapshot: { t: state.elapsedMinutes, rope: ropeId, end },
    });
  };

  const handleJumpEvent = () => {
    const next = jumpToNextRopeEvent(state);
    setState(next);
    onLogEvent({
      action: `Advance to t = ${next.elapsedMinutes.toFixed(1)} min`,
      detail: `Rope A finished: ${next.ropes.A.finished}, Rope B finished: ${next.ropes.B.finished}.`,
      status: 'info',
    });
    setStatus(`Clock advanced to ${next.elapsedMinutes.toFixed(1)} minutes.`);
  };

  const handleStep = (dt: number) => {
    const next = stepBurningRopes(state, dt);
    setState(next);
    onLogEvent({
      action: `Step +${dt} min`,
      detail: `Clock now at ${next.elapsedMinutes.toFixed(1)} min.`,
      status: 'info',
    });
  };

  const handleStopClock = () => {
    const next = stopRopeTimer(state);
    setState(next);
    if (next.solved) {
      onLogEvent({
        action: 'Stopped Clock at 45.0 min',
        detail: 'Exact 45-minute interval verified!',
        status: 'valid',
      });
      onComplete({
        completed: true,
        score: 100,
        moves: 4,
        optimalMoves: 4,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText:
          'Synthesized exact 45-minute timer (30 + 15 min) despite irregular rope burn densities.',
      });
    } else {
      onLogEvent({
        action: `Stopped Clock at ${next.elapsedMinutes.toFixed(1)} min`,
        detail: 'Target was 45.0 minutes.',
        status: 'invalid',
      });
      setStatus(
        `Stopped at ${next.elapsedMinutes.toFixed(1)} min instead of 45.0 min. Reset and try dual-end ignition!`
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 font-mono">
            <div className="text-[10px] text-cyan-300 uppercase">ELAPSED TIMER</div>
            <div className="text-2xl font-bold text-lab-text">
              {state.elapsedMinutes.toFixed(1)} / 45.0 min
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setState(createBurningRopesState(45));
            setStatus('Ropes reset to t = 0.0 min.');
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-xs text-lab-muted hover:text-lab-text"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Ropes
        </button>
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-text">
        {status}
      </div>

      {(['A', 'B'] as const).map((id) => {
        const rope = state.ropes[id];
        const leftFrac = burnMinutesToSpatialFraction(rope.segments, rope.leftBurnedMinutes, 'left');
        const rightFrac = burnMinutesToSpatialFraction(
          rope.segments,
          rope.rightBurnedMinutes,
          'right'
        );
        const remMin = getRemainingBurnCapacityMinutes(rope);

        return (
          <div
            key={id}
            className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-lab-text">{rope.name} (60m total capacity)</span>
              <span className="font-mono text-amber-300">
                {rope.finished ? 'BURNED OUT' : `${remMin.toFixed(1)}m unburned capacity`}
              </span>
            </div>

            {/* Rope visual bar with burned left/right ash */}
            <div className="relative h-8 w-full rounded-full border border-lab-border bg-amber-900/40 overflow-hidden flex">
              <div
                className="h-full bg-slate-800/90 transition-all"
                style={{ width: `${Math.min(100, leftFrac * 100)}%` }}
              />
              <div className="flex-1 h-full bg-gradient-to-r from-amber-600/80 via-amber-500/70 to-amber-600/80" />
              <div
                className="h-full bg-slate-800/90 transition-all"
                style={{ width: `${Math.min(100, rightFrac * 100)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={rope.leftLit || rope.finished || state.stopped}
                onClick={() => handleIgnite(id, 'left')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 disabled:opacity-40"
              >
                <Flame className="h-3.5 w-3.5" />
                {rope.leftLit ? 'Left End Burning' : 'Light Left End'}
              </button>

              <button
                type="button"
                disabled={rope.rightLit || rope.finished || state.stopped}
                onClick={() => handleIgnite(id, 'right')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 disabled:opacity-40"
              >
                <Flame className="h-3.5 w-3.5" />
                {rope.rightLit ? 'Right End Burning' : 'Light Right End'}
              </button>
            </div>

            {xrayEnabled && (
              <div className="grid grid-cols-4 gap-1.5 pt-1 font-mono text-[10px]">
                {rope.segments.map((seg, i) => (
                  <div key={i} className="rounded bg-lab-bg p-1.5 border border-lab-border text-center">
                    {Math.round(seg.lengthFraction * 100)}% len = {seg.burnMinutes}m
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={state.stopped}
          onClick={() => handleStep(5)}
          className="rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs font-medium text-lab-text hover:border-cyan-500/40 disabled:opacity-40"
        >
          Advance +5 min
        </button>
        <button
          type="button"
          disabled={state.stopped}
          onClick={handleJumpEvent}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
        >
          <FastForward className="h-4 w-4" />
          Jump to Next Rope Burnout
        </button>
        <button
          type="button"
          disabled={state.stopped}
          onClick={handleStopClock}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          <PauseCircle className="h-4 w-4" />
          Stop Timer &amp; Submit
        </button>
      </div>
    </div>
  );
};

export default BurningRopesGame;
