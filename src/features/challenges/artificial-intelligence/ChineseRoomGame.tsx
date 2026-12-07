import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  CHINESE_ROOM_POSITIONS,
  CHINESE_ROOM_TASKS,
} from '@/engines/artificial-intelligence/chineseRoom';
import { RobotSprite } from '@/components/shared/CartoonCharacters';
import { BookOpen, CheckCircle2 } from 'lucide-react';

export const ChineseRoomGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  const [selectedPosition, setSelectedPosition] = useState<string>('');
  const [note, setNote] = useState('Follow the syntactic rulebook without knowing any Chinese!');

  const handleSelectSymbol = (taskId: string, chosen: string, expected: string, meaning: string) => {
    const ok = chosen === expected;
    if (ok) {
      setCompletedTasks((prev) => ({ ...prev, [taskId]: true }));
      setNote(`Output delivered! External observer reads: ${meaning}`);
    } else {
      setNote('Rulebook mismatch — check the bracketed pattern carefully.');
    }
    onLogEvent({
      action: `Apply Syntactic Rule (${taskId})`,
      detail: ok ? `Valid symbol output: ${chosen}` : `Mismatch: ${chosen}`,
      status: ok ? 'valid' : 'invalid',
    });
  };

  const tasksDone = CHINESE_ROOM_TASKS.every((t) => completedTasks[t.id]);

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Philosophical thought experiment: this lab contrasts competing positions rather than declaring a single consensus verdict.
      </div>

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-3 text-xs text-lab-text flex items-center gap-3">
        <div className="rounded-xl bg-white border border-[#18223D]/15 p-1.5 shrink-0 shadow-sm">
          <RobotSprite className="w-10 h-10" mood="happy" />
        </div>
        <div>
          <div className="font-bold text-[#1474E0] uppercase text-[10px] font-mono">
            Inside the Symbol Booth
          </div>
          <div>{note}</div>
        </div>
      </div>

      <div className="space-y-3">
        {CHINESE_ROOM_TASKS.map((task) => {
          const done = Boolean(completedTasks[task.id]);
          const choices = [task.expectedOutput, ...task.distractors];
          return (
            <div
              key={task.id}
              className={`rounded-xl border p-4 space-y-2.5 ${
                done
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : 'border-lab-border bg-lab-panel'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-cyan-300">
                  Input Card: {task.inputSymbols}
                </span>
                {done && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
              </div>
              <div className="flex items-start gap-2 rounded bg-lab-bg p-2.5 text-xs font-mono text-amber-200 border border-lab-border">
                <BookOpen className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{task.ruleMatch}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {choices.map((c) => (
                  <button
                    key={c}
                    type="button"
                    disabled={done}
                    onClick={() =>
                      handleSelectSymbol(task.id, c, task.expectedOutput, task.meaningRevealedAfter)
                    }
                    className="rounded-lg border border-lab-border bg-lab-bg px-3 py-1.5 text-sm text-lab-text hover:border-cyan-400 disabled:opacity-60"
                  >
                    Emit: {c}
                  </button>
                ))}
              </div>
              {xrayEnabled && done && (
                <div className="text-[11px] font-mono text-cyan-300">
                  X-RAY Semantic Grounding Revealed: {task.meaningRevealedAfter}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Philosophical Debate Explorer */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="text-xs font-semibold text-lab-text">
          Compare Philosophical Positions (Select the strongest reply to evaluate):
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CHINESE_ROOM_POSITIONS.map((pos) => (
            <button
              key={pos.id}
              type="button"
              onClick={() => {
                setSelectedPosition(pos.id);
                onLogEvent({
                  action: `Evaluated Stance: ${pos.title}`,
                  detail: pos.summary,
                  status: 'info',
                });
              }}
              className={`rounded-xl border p-3 text-left text-xs space-y-1 ${
                selectedPosition === pos.id
                  ? 'border-cyan-400 bg-cyan-500/15'
                  : 'border-lab-border bg-lab-bg hover:border-cyan-500/40'
              }`}
            >
              <div className="font-semibold text-cyan-300">{pos.title}</div>
              <p className="text-[11px] text-lab-muted leading-relaxed">{pos.summary}</p>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!tasksDone || !selectedPosition}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: 4,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Executed all 3 syntactic symbol-rewriting rules blindly and compared Searle’s critique against functionalist and grounded-robot replies.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Debate Synthesis (Execute 3 rule cards + Select philosophical stance)
      </button>
    </div>
  );
};

export default ChineseRoomGame;
