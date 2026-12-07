import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  MORAVEC_PROFILES,
  evaluateSymbolicEquationPuzzle,
} from '@/engines/artificial-intelligence/moravecsParadox';
import { CheckCircle2 } from 'lucide-react';

export const MoravecsParadoxGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [symInput, setSymInput] = useState('');
  const [doneTasks, setDoneTasks] = useState<Record<string, boolean>>({});
  const [navStep, setNavStep] = useState(0);
  const [motorTarget, setMotorTarget] = useState(64);
  const [motorSlider, setMotorSlider] = useState(20);

  const markDone = (id: string, note: string) => {
    setDoneTasks((prev) => ({ ...prev, [id]: true }));
    onLogEvent({ action: `Completed Task: ${id}`, detail: note, status: 'valid' });
  };

  const allFourDone =
    Boolean(doneTasks.symbolic) &&
    Boolean(doneTasks.vision) &&
    Boolean(doneTasks.navigation) &&
    Boolean(doneTasks.dexterity);

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Multi-axis capability comparison: intentionally contrasts distinct cognitive/sensorimotor bottlenecks without collapsing intelligence into one false universal scalar rank.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. Symbolic Logic */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2.5 text-xs">
          <div className="flex justify-between font-semibold text-lab-text">
            <span>1. Symbolic Algebra (Hard for humans, trivial for AI)</span>
            {doneTasks.symbolic && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          </div>
          <p className="font-mono text-cyan-300">Solve: 3x + 7 = 22 ⇒ x = ?</p>
          <div className="flex gap-2">
            <input
              type="number"
              value={symInput}
              onChange={(e) => setSymInput(e.target.value)}
              className="w-24 rounded border border-lab-border bg-lab-bg px-2.5 py-1.5 font-mono text-lab-text"
            />
            <button
              type="button"
              onClick={() => {
                if (evaluateSymbolicEquationPuzzle(Number(symInput))) {
                  markDone('symbolic', 'Symbolic equation solved.');
                }
              }}
              className="rounded bg-cyan-500 px-3 py-1.5 font-semibold text-slate-950"
            >
              Verify
            </button>
          </div>
        </div>

        {/* 2. Occluded Noisy Vision */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2.5 text-xs">
          <div className="flex justify-between font-semibold text-lab-text">
            <span>2. Occluded Pattern Recognition (Effortless for humans)</span>
            {doneTasks.vision && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          </div>
          <div className="rounded bg-lab-bg p-3 flex items-center justify-center border border-lab-border">
            <svg viewBox="0 0 120 55" className="w-40 h-14" aria-label="Occluded triangle">
              <polygon points="60,8 28,46 92,46" fill="none" stroke="#06b6d4" strokeWidth="2.5" strokeDasharray="5 4" />
              <rect x="42" y="18" width="18" height="22" fill="#1e293b" />
            </svg>
          </div>
          <div className="flex gap-2">
            {['Circle', 'Triangle', 'Hexagon'].map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() => {
                  if (shape === 'Triangle') markDone('vision', 'Recognized occluded triangle instantly.');
                }}
                className="flex-1 rounded border border-lab-border bg-lab-bg py-1.5 hover:border-cyan-400"
              >
                {shape}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Spatial Obstacle Navigation */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2.5 text-xs">
          <div className="flex justify-between font-semibold text-lab-text">
            <span>3. Cluttered Spatial Wayfinding</span>
            {doneTasks.navigation && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          </div>
          <div className="flex items-center gap-2 font-mono">
            {['Start', 'Bypass Chair', 'Clear Step', 'Doorway'].map((wp, idx) => (
              <button
                key={wp}
                type="button"
                onClick={() => {
                  if (idx === navStep + 1 || (idx === 0 && navStep === 0)) {
                    setNavStep(idx);
                    if (idx === 3) markDone('navigation', 'Navigated spatial waypoints.');
                  }
                }}
                className={`flex-1 rounded border py-2 text-[10px] ${
                  idx <= navStep
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-lab-border bg-lab-bg text-lab-muted'
                }`}
              >
                {wp}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Continuous Sensorimotor Tracking */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2.5 text-xs">
          <div className="flex justify-between font-semibold text-lab-text">
            <span>4. Fine Sensorimotor Calibration (Match target ±2)</span>
            {doneTasks.dexterity && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          </div>
          <div className="font-mono text-amber-300">
            Target Position: {motorTarget} · Gripper: {motorSlider}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={motorSlider}
            onChange={(e) => {
              const v = Number(e.target.value);
              setMotorSlider(v);
              if (Math.abs(v - motorTarget) <= 2) {
                markDone('dexterity', 'Matched continuous motor target.');
                setMotorTarget(64);
              }
            }}
            className="w-full accent-cyan-400"
          />
        </div>
      </div>

      {/* Multi-Axis Profile Comparison */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="text-xs font-semibold text-lab-text">
          Task-Specific Bottleneck Comparison (Human Intuition vs Classical Symbolic AI)
        </div>
        <div className="space-y-2 text-xs font-mono">
          {MORAVEC_PROFILES.map((p) => (
            <div key={p.id} className="rounded-lg bg-lab-bg p-2.5 border border-lab-border space-y-1">
              <div className="flex justify-between text-lab-text">
                <span>{p.title}</span>
                <span>
                  Human: <strong className="text-emerald-400">{p.humanEase}/10</strong> · Symbolic AI:{' '}
                  <strong className="text-cyan-400">{p.classicalSymbolicAiEase}/10</strong>
                </span>
              </div>
              {xrayEnabled && <div className="text-[11px] text-lab-muted">{p.bottleneckNote}</div>}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!allFourDone}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: 4,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Completed all 4 cognitive/sensorimotor benchmarks, contrasting formal symbolic ease against embodied perception complexity.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Moravec Synthesis (Complete all 4 mini-tasks: {Object.values(doneTasks).filter(Boolean).length}/4)
      </button>
    </div>
  );
};

export default MoravecsParadoxGame;
