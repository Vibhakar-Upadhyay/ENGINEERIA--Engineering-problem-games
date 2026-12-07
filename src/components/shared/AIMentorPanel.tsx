import React, { useState } from 'react';
import { Lightbulb, ChevronRight, Lock } from 'lucide-react';
import { ChallengeMeta } from '@/types/challenge';
import { MENTOR_STAGES, localMentor } from '@/lib/aiMentor';

interface AIMentorPanelProps {
  meta: ChallengeMeta;
  unlockedStage: number;
  onUnlockStage: (nextStage: number) => void;
}

export const AIMentorPanel: React.FC<AIMentorPanelProps> = ({
  meta,
  unlockedStage,
  onUnlockStage,
}) => {
  const [revealedHints, setRevealedHints] = useState<Record<number, string>>({});

  const handleRevealNext = async () => {
    const next = Math.min(4, unlockedStage + 1) as 1 | 2 | 3 | 4;
    if (next <= unlockedStage) return;
    const text = await localMentor.getHint(meta, next);
    setRevealedHints((prev) => ({ ...prev, [next]: text }));
    onUnlockStage(next);
  };

  return (
    <section
      aria-label="Engineering AI Mentor"
      className="rounded-xl border border-lab-border bg-lab-surface p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-amber-400" />
          <div>
            <h3 className="text-sm font-semibold text-lab-text">Engineering Mentor</h3>
            <p className="text-[11px] text-lab-muted">
              4 progressive hint stages · Used {unlockedStage}/4
            </p>
          </div>
        </div>
        {unlockedStage < 4 && (
          <button
            type="button"
            onClick={handleRevealNext}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/40 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 transition-colors"
          >
            Reveal Stage {unlockedStage + 1}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-2">
        {MENTOR_STAGES.map((stage) => {
          const isUnlocked = stage.level <= unlockedStage;
          const text = revealedHints[stage.level] ?? meta.hints[stage.key];

          return (
            <div
              key={stage.level}
              className={`rounded-lg border p-3 text-xs ${
                isUnlocked
                  ? 'border-amber-500/30 bg-amber-500/5 text-lab-text'
                  : 'border-lab-border/60 bg-lab-panel/40 text-lab-muted'
              }`}
            >
              <div className="flex items-center justify-between font-semibold mb-1">
                <span className={isUnlocked ? 'text-amber-300' : 'text-lab-muted'}>
                  {stage.label}
                </span>
                {!isUnlocked && <Lock className="h-3 w-3 text-lab-muted" />}
              </div>
              {isUnlocked ? (
                <p className="leading-relaxed text-lab-text/90">{text}</p>
              ) : (
                <p className="italic text-lab-muted/70">
                  Locked — reveal earlier stages first to protect discovery.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
