import React, { useEffect, useRef, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  CARTPOLE_MAX_THETA_RAD,
  CARTPOLE_MAX_X,
  computeDemoControllerForce,
  createCartPoleState,
  stepCartPole,
} from '@/engines/artificial-intelligence/cartPole';
import { ArrowLeft, ArrowRight, Bot, Pause, Play, RotateCcw } from 'lucide-react';

export const CartPoleGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [gravity, setGravity] = useState(9.8);
  const [state, setState] = useState(() => createCartPoleState(0.05));
  const [running, setRunning] = useState(false);
  const [autoController, setAutoController] = useState(false);
  const manualForceRef = useRef<number>(0);
  const [activeDirection, setActiveDirection] = useState<'left' | 'right' | 'none'>('none');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        manualForceRef.current = -10;
        setActiveDirection('left');
      }
      if (e.key === 'ArrowRight') {
        manualForceRef.current = 10;
        setActiveDirection('right');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        manualForceRef.current = 0;
        setActiveDirection('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!running || state.failed) return;
    const t = setInterval(() => {
      setState((prev) => {
        const force = autoController
          ? computeDemoControllerForce(prev)
          : manualForceRef.current;
        return stepCartPole(prev, force, gravity, 0.02);
      });
    }, 22);
    return () => clearInterval(t);
  }, [running, state.failed, autoController, gravity]);

  const resetTrial = () => {
    setRunning(false);
    manualForceRef.current = 0;
    setActiveDirection('none');
    setState(createCartPoleState(0.05));
  };

  const cartPxX = 180 + (state.x / CARTPOLE_MAX_X) * 140;
  const poleDeg = (state.theta * 180) / Math.PI;
  const survivedSec = state.stepsSurvived * 0.02;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Exact semi-implicit Euler CartPole-v1 ODE simulator (dt=0.02s). Note: The Auto-Demo button uses a pre-tuned linear PD state-feedback controller to demonstrate stabilization rather than running online RL training in the browser.
      </div>

      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3 text-xs">
          <label className="text-amber-200 flex items-center gap-3">
            Gravity g: <strong className="font-mono">{gravity.toFixed(1)} m/s²</strong>
            <input
              type="range"
              min={3.7}
              max={15}
              step={0.3}
              value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={state.failed}
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Start Balance'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoController((a) => !a);
              onLogEvent({
                action: !autoController ? 'Enable PD Auto-Controller' : 'Switch to Manual Control',
                detail: 'Toggled feedback control policy.',
                status: 'info',
              });
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
              autoController
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                : 'border-lab-border bg-lab-panel text-lab-muted'
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            {autoController ? 'PD Demo Controller: ON' : 'Manual Mode (← / →)'}
          </button>
          <button
            type="button"
            onClick={resetTrial}
            className="inline-flex items-center gap-1 rounded-lg border border-lab-border bg-lab-panel px-3 py-2 text-xs text-lab-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="font-mono text-xs text-cyan-400">
          Survived: <strong>{survivedSec.toFixed(1)}s</strong> ({state.stepsSurvived} steps)
        </div>
      </div>

      {/* Cart-Pole SVG */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4">
        <svg viewBox="0 0 360 175" className="w-full h-48" aria-label="CartPole physics simulator">
          <line x1="25" y1="145" x2="335" y2="145" stroke="#475569" strokeWidth="3" />
          <line x1="40" y1="135" x2="40" y2="155" stroke="#f43f5e" strokeWidth="2" />
          <line x1="320" y1="135" x2="320" y2="155" stroke="#f43f5e" strokeWidth="2" />

          <g transform={`translate(${cartPxX}, 135)`}>
            <rect x="-24" y="-12" width="48" height="22" rx="4" fill="#1e293b" stroke="#06b6d4" strokeWidth="2" />
            {/* Pole */}
            <g transform={`rotate(${poleDeg})`}>
              <line
                x1="0"
                y1="-10"
                x2="0"
                y2="-92"
                stroke={state.failed ? '#f43f5e' : '#f59e0b'}
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx="0" cy="-92" r="5" fill="#fde68a" />
            </g>
          </g>
        </svg>

        {/* On-Screen Touch / Click Controls */}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={autoController || state.failed}
            onPointerDown={() => {
              manualForceRef.current = -10;
              setActiveDirection('left');
            }}
            onPointerUp={() => {
              manualForceRef.current = 0;
              setActiveDirection('none');
            }}
            onPointerCancel={() => {
              manualForceRef.current = 0;
              setActiveDirection('none');
            }}
            onPointerLeave={() => {
              manualForceRef.current = 0;
              setActiveDirection('none');
            }}
            onClick={() => {
              if (!running) setRunning(true);
              setState((s) => stepCartPole(s, -10, gravity, 0.02));
            }}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 sm:px-5 py-2.5 text-xs font-semibold touch-none select-none ${
              activeDirection === 'left'
                ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                : 'border-lab-border bg-lab-panel text-lab-text disabled:opacity-40'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            Push Left (-10N)
          </button>
          <button
            type="button"
            disabled={autoController || state.failed}
            onPointerDown={() => {
              manualForceRef.current = 10;
              setActiveDirection('right');
            }}
            onPointerUp={() => {
              manualForceRef.current = 0;
              setActiveDirection('none');
            }}
            onPointerCancel={() => {
              manualForceRef.current = 0;
              setActiveDirection('none');
            }}
            onPointerLeave={() => {
              manualForceRef.current = 0;
              setActiveDirection('none');
            }}
            onClick={() => {
              if (!running) setRunning(true);
              setState((s) => stepCartPole(s, 10, gravity, 0.02));
            }}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 sm:px-5 py-2.5 text-xs font-semibold touch-none select-none ${
              activeDirection === 'right'
                ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                : 'border-lab-border bg-lab-panel text-lab-text disabled:opacity-40'
            }`}
          >
            Push Right (+10N)
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>x = {state.x.toFixed(2)}m (±{CARTPOLE_MAX_X})</div>
          <div>ẋ = {state.xDot.toFixed(2)} m/s</div>
          <div>θ = {poleDeg.toFixed(1)}° (±{((CARTPOLE_MAX_THETA_RAD * 180) / Math.PI).toFixed(0)}°)</div>
          <div>θ̇ = {state.thetaDot.toFixed(2)} rad/s</div>
        </div>
      )}

      <button
        type="button"
        disabled={state.stepsSurvived < 150}
        onClick={() => {
          setRunning(false);
          onComplete({
            completed: true,
            score: 100,
            moves: state.stepsSurvived,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Balanced the inverted pendulum for ${survivedSec.toFixed(1)}s (${state.stepsSurvived} integration steps).`,
          });
        }}
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Control Lab (Balance ≥ 3.0s / 150 steps: {state.stepsSurvived}/150)
      </button>
    </div>
  );
};

export default CartPoleGame;
