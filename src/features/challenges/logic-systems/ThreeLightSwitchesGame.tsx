import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  SwitchId,
  advanceSwitchTime,
  createLightSwitchesState,
  enterBulbRoom,
  submitSwitchGuess,
  toggleSwitch,
} from '@/engines/logic-systems/threeLightSwitches';
import { Clock, DoorOpen, Flame, Lightbulb, RotateCcw, Snowflake } from 'lucide-react';

export const ThreeLightSwitchesGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  reverseMode,
  onLogEvent,
  onComplete,
}) => {
  const [state, setState] = useState(() => createLightSwitchesState());
  const [reverseScenario, setReverseScenario] = useState<'lit' | 'warm' | 'cold'>('warm');

  const handleToggle = (id: SwitchId) => {
    const next = toggleSwitch(state, id);
    setState(next);
    onLogEvent({
      action: `Toggle Switch ${id}`,
      detail: `Switch ${id} set to ${next.switches[id] ? 'ON' : 'OFF'}.`,
      status: 'info',
      stateSnapshot: { switches: next.switches, elapsedMinutes: next.elapsedMinutes },
    });
  };

  const handleWait = (mins: number) => {
    const next = advanceSwitchTime(state, mins);
    setState(next);
    onLogEvent({
      action: `Wait ${mins} Minutes`,
      detail: `Total elapsed time: ${next.elapsedMinutes}m.`,
      status: 'valid',
      stateSnapshot: { elapsedMinutes: next.elapsedMinutes },
    });
  };

  const handleEnterRoom = () => {
    const next = enterBulbRoom(state);
    setState(next);
    onLogEvent({
      action: 'Enter Bulb Room (Single Visit)',
      detail: `Observed Bulb: ${next.observedLit ? 'LIT' : 'OFF'} and ${
        next.observedWarm ? `WARM (${next.bulbTempC.toFixed(1)}°C)` : `COLD (${next.bulbTempC.toFixed(1)}°C)`
      }.`,
      status: 'info',
    });
  };

  const handleGuess = (guess: SwitchId) => {
    const next = submitSwitchGuess(state, guess);
    setState(next);
    const correct = next.solved === true;
    onLogEvent({
      action: `Identify Switch ${guess}`,
      detail: correct
        ? `Confirmed! Switch ${guess} controls the bulb.`
        : `Incorrect — Switch ${next.secretSwitch} controlled the bulb.`,
      status: correct ? 'valid' : 'invalid',
    });

    if (correct) {
      onComplete({
        completed: true,
        score: 100,
        moves: next.elapsedMinutes > 0 ? 3 : 2,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Correctly deduced Switch ${guess} using light + thermal residue in a single room visit.`,
      });
    }
  };

  return (
    <div className="space-y-5">
      {reverseMode && (
        <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 space-y-2 text-xs">
          <div className="font-semibold text-purple-300">
            Reverse Engineering Mode: Inspect Bulb State Signature
          </div>
          <div className="flex flex-wrap gap-2">
            {(['lit', 'warm', 'cold'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setReverseScenario(s)}
                className={`rounded-lg px-3 py-1.5 font-mono uppercase border ${
                  reverseScenario === s
                    ? 'border-purple-400 bg-purple-500/20 text-purple-200'
                    : 'border-lab-border bg-lab-panel text-lab-muted'
                }`}
              >
                Scenario: Bulb {s}
              </button>
            ))}
          </div>
          <p className="text-lab-muted">
            {reverseScenario === 'lit' &&
              'Bulb is ON ⇒ its switch must currently be closed (ON) when you entered.'}
            {reverseScenario === 'warm' &&
              'Bulb is OFF & Warm ⇒ its switch was ON long enough to heat the filament, then turned OFF right before entry.'}
            {reverseScenario === 'cold' &&
              'Bulb is OFF & Cold ⇒ its switch remained OFF throughout the wait window.'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* External Control Hallway */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-lab-text">External Switch Panel</h3>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-cyan-400">
              <Clock className="h-3.5 w-3.5" />
              {state.elapsedMinutes} min elapsed
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(['A', 'B', 'C'] as SwitchId[]).map((id) => {
              const isOn = state.switches[id];
              return (
                <button
                  key={id}
                  type="button"
                  disabled={state.enteredRoom}
                  onClick={() => handleToggle(id)}
                  className={`rounded-xl border p-4 text-center transition-all disabled:opacity-50 ${
                    isOn
                      ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                      : 'border-lab-border bg-lab-bg text-lab-muted hover:border-cyan-500/40'
                  }`}
                >
                  <div className="text-xs font-mono">SWITCH {id}</div>
                  <div className="mt-2 text-lg font-bold font-mono">{isOn ? 'ON' : 'OFF'}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={state.enteredRoom}
              onClick={() => handleWait(5)}
              className="flex-1 rounded-lg border border-lab-border bg-lab-surface px-3 py-2 text-xs font-medium text-lab-text hover:border-cyan-500/40 disabled:opacity-40"
            >
              Wait +5 Minutes
            </button>
            <button
              type="button"
              disabled={state.enteredRoom}
              onClick={handleEnterRoom}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              Enter Room (Once)
            </button>
          </div>
        </div>

        {/* Hidden Room */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-lab-text">Sealed Bulb Chamber</h3>
            <button
              type="button"
              onClick={() => setState(createLightSwitchesState())}
              className="inline-flex items-center gap-1 text-xs text-lab-muted hover:text-lab-text"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {!state.enteredRoom ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-lab-border rounded-xl bg-lab-bg/60">
              <div className="text-sm font-medium text-lab-muted">Door Closed — Opaque Seal</div>
              <p className="text-xs text-lab-muted/70 px-4">
                Operate switches and wait if needed, then enter the room once to inspect light &amp;
                filament temperature.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-5 rounded-xl border border-lab-border bg-lab-bg p-5">
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-full border-2 ${
                    state.observedLit
                      ? 'border-amber-300 bg-amber-400/20 text-amber-300'
                      : 'border-lab-border bg-lab-panel text-lab-muted'
                  }`}
                >
                  <Lightbulb className="h-8 w-8" />
                </div>
                <div className="space-y-1 text-sm">
                  <div className="font-mono font-bold text-lab-text">
                    Light: {state.observedLit ? 'ON (Lit)' : 'OFF (Dark)'}
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs">
                    {state.observedWarm ? (
                      <span className="inline-flex items-center gap-1 text-amber-400">
                        <Flame className="h-3.5 w-3.5" />
                        Touch: WARM ({state.bulbTempC.toFixed(1)}°C)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-cyan-400">
                        <Snowflake className="h-3.5 w-3.5" />
                        Touch: COLD ({state.bulbTempC.toFixed(1)}°C)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-lab-text">
                  Which switch controls this bulb?
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['A', 'B', 'C'] as SwitchId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      disabled={state.solved !== null}
                      onClick={() => handleGuess(id)}
                      className={`rounded-lg border py-2 text-xs font-mono font-semibold ${
                        state.guessedSwitch === id
                          ? state.solved
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                            : 'border-rose-400 bg-rose-500/20 text-rose-300'
                          : 'border-lab-border bg-lab-surface text-lab-text hover:border-cyan-400'
                      }`}
                    >
                      Switch {id}
                    </button>
                  ))}
                </div>
                {state.solved === false && (
                  <p className="text-xs text-rose-300">
                    Not quite — Switch {state.secretSwitch} was the wired switch. Click Reset to try
                    a fresh randomized wiring!
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs space-y-2">
          <div className="font-mono font-semibold text-cyan-300">
            X-RAY: Thermal &amp; Optical State Channels (Hidden Truth Masked Until Entry)
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono">
            {(['A', 'B', 'C'] as SwitchId[]).map((id) => (
              <div key={id} className="rounded bg-lab-panel p-2 border border-lab-border">
                Switch {id}: {state.switches[id] ? 'ON' : 'OFF'} · Simulated filament if wired:{' '}
                <span className="text-amber-300">{state.switchHeatC[id].toFixed(1)}°C</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreeLightSwitchesGame;
