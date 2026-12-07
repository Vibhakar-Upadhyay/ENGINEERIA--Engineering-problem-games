import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  FluentKey,
  INITIAL_WORLD_FLUENTS,
  ROBOT_ACTIONS,
  WorldFluents,
  computeNaiveFrameAxiomsCount,
} from '@/engines/artificial-intelligence/frameProblem';
import { RobotSprite } from '@/components/shared/CartoonCharacters';
import { CheckCircle2, RotateCcw } from 'lucide-react';

const FLUENT_LABELS: Record<FluentKey, string> = {
  robotLocation: 'At(Robot)',
  holdingBox: 'Holding(Robot, Box)',
  boxAColor: 'Color(BoxA)',
  boxBColor: 'Color(BoxB)',
  lightsOn: 'Lights(Room)',
  doorLocked: 'Locked(Door)',
};

export const FrameProblemGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [world, setWorld] = useState<WorldFluents>(() => ({ ...INITIAL_WORLD_FLUENTS }));
  const [pendingActionIdx, setPendingActionIdx] = useState<number>(0);
  const [selectedChanged, setSelectedChanged] = useState<Set<FluentKey>>(new Set());
  const [auditedIds, setAuditedIds] = useState<Set<string>>(new Set());
  const [stripsMode, setStripsMode] = useState(true);
  const [customFluentsCount, setCustomFluentsCount] = useState(50);
  const [feedback, setFeedback] = useState(
    'Select strictly the world fluent(s) that CHANGE under the robot action, then execute & verify.'
  );

  const action = ROBOT_ACTIONS[pendingActionIdx];

  const toggleFluent = (k: FluentKey) => {
    setSelectedChanged((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const handleExecuteAndVerify = () => {
    const expected = new Set(action.changedFluents);
    const exactMatch =
      selectedChanged.size === expected.size &&
      Array.from(selectedChanged).every((k) => expected.has(k));

    if (exactMatch) {
      setWorld((w) => action.apply(w));
      setAuditedIds((prev) => new Set(prev).add(action.id));
      setSelectedChanged(new Set());
      setFeedback(
        `Verified! Only [${action.changedFluents.map((k) => FLUENT_LABELS[k]).join(', ')}] changed; the remaining ${
          Object.keys(world).length - action.changedFluents.length
        } fluents persisted unchanged.`
      );
      onLogEvent({
        action: `STRIPS Audit: ${action.label}`,
        detail: 'Accurately partitioned changed vs invariant fluents.',
        status: 'valid',
      });
    } else {
      setFeedback(
        `Audit mismatch! Check which single property ${action.label} modifies vs what persists automatically.`
      );
      onLogEvent({
        action: `Audit Mismatch on ${action.label}`,
        detail: `Marked ${Array.from(selectedChanged).join(', ') || 'none'}.`,
        status: 'invalid',
      });
    }
  };

  const naiveAxioms = computeNaiveFrameAxiomsCount(20, customFluentsCount, 1);

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3 text-xs">
          <label className="text-amber-200 flex items-center gap-3">
            Simulated Domain Size (Fluents): <strong className="font-mono">{customFluentsCount}</strong>
            <input
              type="range"
              min={10}
              max={100}
              step={10}
              value={customFluentsCount}
              onChange={(e) => setCustomFluentsCount(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-amber-300">
            Naive axioms (20 actions): {naiveAxioms} vs STRIPS: 20
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {ROBOT_ACTIONS.map((act, idx) => (
            <button
              key={act.id}
              type="button"
              onClick={() => {
                setPendingActionIdx(idx);
                setSelectedChanged(new Set());
              }}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                pendingActionIdx === idx
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                  : auditedIds.has(act.id)
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-lab-border bg-lab-panel text-lab-muted'
              }`}
            >
              {act.label} {auditedIds.has(act.id) ? '✓' : ''}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setStripsMode((v) => !v)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-mono ${
            stripsMode
              ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
              : 'border-rose-400 bg-rose-500/15 text-rose-300'
          }`}
        >
          {stripsMode ? 'STRIPS Inertia: ON' : 'Naive Logic (No Frame Axioms)'}
        </button>
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-3 text-xs text-lab-text flex items-center gap-3">
        <RobotSprite className="w-10 h-10 shrink-0" mood={stripsMode ? 'happy' : 'alert'} />
        <div>
          <div className="font-mono text-[10px] font-bold uppercase text-[#1474E0]">
            Robot World Planner
          </div>
          <div>{feedback}</div>
        </div>
      </div>

      {/* World Fluent State Table */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {(Object.keys(world) as FluentKey[]).map((key) => {
          const marked = selectedChanged.has(key);
          const willPersistUnknown = !stripsMode && !action.changedFluents.includes(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggleFluent(key)}
              className={`rounded-xl border p-3 text-left text-xs transition-colors ${
                marked
                  ? 'border-amber-400 bg-amber-500/15'
                  : 'border-lab-border bg-lab-panel hover:border-cyan-500/40'
              }`}
            >
              <div className="flex items-center justify-between font-mono">
                <span className="text-cyan-300">{FLUENT_LABELS[key]}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded ${
                    marked ? 'bg-amber-500/30 text-amber-200' : 'bg-lab-bg text-lab-muted'
                  }`}
                >
                  {marked ? 'CHANGES' : 'UNCHANGED'}
                </span>
              </div>
              <div className="mt-1.5 font-mono text-sm font-bold text-lab-text">
                {willPersistUnknown ? 'UNKNOWN (needs axiom!)' : String(world[key])}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleExecuteAndVerify}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <CheckCircle2 className="h-4 w-4" />
          Verify &amp; Execute {action.label}
        </button>
        <button
          type="button"
          onClick={() => {
            setWorld({ ...INITIAL_WORLD_FLUENTS });
            setAuditedIds(new Set());
            setSelectedChanged(new Set());
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Axiom Scaling: Without STRIPS persistence, 20 actions × {customFluentsCount} fluents
          requires ~{naiveAxioms} frame axioms! STRIPS specifies only Δ ={' '}
          {action.changedFluents.length} local effect(s).
        </div>
      )}

      <button
        type="button"
        disabled={auditedIds.size < ROBOT_ACTIONS.length}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: auditedIds.size,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Audited all 4 robot operators, separating changed effects from persistent world fluents via STRIPS inertia.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Knowledge Representation Lab (Audit all {ROBOT_ACTIONS.length} actions: {auditedIds.size}/{ROBOT_ACTIONS.length})
      </button>
    </div>
  );
};

export default FrameProblemGame;
