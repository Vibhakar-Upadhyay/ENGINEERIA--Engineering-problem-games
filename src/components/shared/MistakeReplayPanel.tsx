import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, History, Info, Rewind } from 'lucide-react';
import { ReplayEvent } from '@/types/challenge';

interface MistakeReplayPanelProps {
  events: ReplayEvent[];
}

export const MistakeReplayPanel: React.FC<MistakeReplayPanelProps> = ({ events }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const firstIssueIndex = events.findIndex(
    (e) => e.status === 'invalid' || e.status === 'suboptimal'
  );
  const activeIdx = selectedIndex !== null ? selectedIndex : events.length - 1;
  const activeEvent = activeIdx >= 0 ? events[activeIdx] : null;

  const badgeStyle = (status: ReplayEvent['status']) => {
    switch (status) {
      case 'invalid':
        return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
      case 'suboptimal':
        return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'valid':
        return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      default:
        return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10';
    }
  };

  return (
    <section
      aria-label="Mistake Replay Timeline"
      className="rounded-xl border border-lab-border bg-lab-surface p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-lab-text">Decision Timeline & Mistake Replay</h3>
        </div>
        <span className="font-mono text-xs text-lab-muted">{events.length} events</span>
      </div>

      {firstIssueIndex >= 0 && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            First suboptimal/invalid inflection at Step #{events[firstIssueIndex].step}:{' '}
            <strong>{events[firstIssueIndex].action}</strong>
          </span>
          <button
            type="button"
            onClick={() => setSelectedIndex(firstIssueIndex)}
            className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300 hover:bg-amber-500/30"
          >
            <Rewind className="h-3 w-3" />
            Jump
          </button>
        </div>
      )}

      {events.length === 0 ? (
        <p className="text-xs text-lab-muted py-2">
          Actions, decisions, and rule checks will be recorded chronologically here for step-by-step inspection.
        </p>
      ) : (
        <>
          <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
            {events.map((ev, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`w-full text-left rounded-lg border px-3 py-2 text-xs transition-colors flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'border-cyan-500/50 bg-cyan-500/10'
                      : 'border-lab-border/60 bg-lab-panel/50 hover:bg-lab-panel'
                  }`}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <span className="font-mono text-[11px] text-lab-muted mt-0.5">
                      #{ev.step}
                    </span>
                    <div className="min-w-0">
                      <div className="font-medium text-lab-text truncate">{ev.action}</div>
                      <div className="text-lab-muted truncate">{ev.detail}</div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${badgeStyle(
                      ev.status
                    )}`}
                  >
                    {ev.status}
                  </span>
                </button>
              );
            })}
          </div>

          {activeEvent && (
            <div className="rounded-lg border border-lab-border bg-lab-panel p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-lab-text flex items-center gap-1.5">
                  {activeEvent.status === 'valid' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  ) : activeEvent.status === 'info' ? (
                    <Info className="h-3.5 w-3.5 text-cyan-400" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                  )}
                  Step #{activeEvent.step}: {activeEvent.action}
                </span>
                <span className="font-mono text-[11px] text-lab-muted">
                  {new Date(activeEvent.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-lab-muted leading-relaxed">{activeEvent.detail}</p>
              {activeEvent.stateSnapshot !== undefined && (
                <pre className="mt-1.5 max-h-24 overflow-auto rounded bg-lab-bg p-2 font-mono text-[11px] text-cyan-300 border border-lab-border">
                  {JSON.stringify(activeEvent.stateSnapshot, null, 2)}
                </pre>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
};
