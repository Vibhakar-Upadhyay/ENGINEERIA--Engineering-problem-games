import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  createTwoGeneralsState,
  sendGeneralMessenger,
} from '@/engines/computer-science/twoGenerals';
import { GeneralSprite } from '@/components/shared/CartoonCharacters';
import { RotateCcw, Send, ShieldAlert } from 'lucide-react';

export const TwoGeneralsGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [dropProb, setDropProb] = useState(0.35);
  const [state, setState] = useState(() => createTwoGeneralsState(0.35));

  const handleSend = () => {
    const res = sendGeneralMessenger(state);
    setState(res.state);
    onLogEvent({
      action: `${res.msg.sender} sent "${res.msg.kind}"`,
      detail: res.msg.delivered
        ? `DELIVERED (Knowledge depth → ${res.state.knowledgeDepth})`
        : 'PACKET LOST in enemy valley!',
      status: res.msg.delivered ? 'valid' : 'invalid',
      stateSnapshot: { depth: res.state.knowledgeDepth, lost: res.state.totalLost },
    });
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3">
          <label className="text-xs text-amber-200 flex items-center gap-3">
            Valley Packet Loss Probability: <strong className="font-mono">{Math.round(dropProb * 100)}%</strong>
            <input
              type="range"
              min={0.1}
              max={0.8}
              step={0.05}
              value={dropProb}
              onChange={(e) => {
                const p = Number(e.target.value);
                setDropProb(p);
                setState(createTwoGeneralsState(p));
              }}
              className="accent-amber-400"
            />
          </label>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 text-xs font-mono">
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">EPISTEMIC DEPTH</div>
          <div className="text-xl font-bold text-cyan-400">Level {state.knowledgeDepth}</div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">SENT / LOST</div>
          <div className="text-xl font-bold text-amber-400">
            {state.totalSent} / {state.totalLost}
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">100% CERTAINTY</div>
          <div className="text-xl font-bold text-rose-400">NEVER (∞)</div>
        </div>
      </div>

      {/* Valley Diagram */}
      <div className="rounded-2xl border-2 border-[#18223D]/15 bg-gradient-to-b from-[#E3F1FD] to-[#E6EFE4] dark:from-[#16233F] dark:to-[#182936] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center text-center">
        <div className="rounded-xl border border-[#1474E0]/40 bg-lab-panel p-4 flex flex-col items-center gap-1.5">
          <GeneralSprite role="blue" className="w-11 h-11" />
          <div className="font-bold text-sm text-[#1474E0]">Hill A: Alice</div>
          <div className="text-[11px] font-mono text-lab-muted">
            {state.expectedTurn === 'Alice' ? 'Ready to send' : 'Waiting for ACK'}
          </div>
        </div>
        <div className="space-y-2 py-2">
          <div className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-300">
            Lossy Canyon ({Math.round(state.dropProbability * 100)}% drop)
          </div>
          <button
            type="button"
            onClick={handleSend}
            className="game-btn-blue inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Send className="h-3.5 w-3.5" />
            Dispatch {state.expectedTurn}&apos;s Messenger
          </button>
          <div>
            <button
              type="button"
              onClick={() => setState(createTwoGeneralsState(dropProb))}
              className="inline-flex items-center gap-1 text-[11px] text-lab-muted hover:text-lab-text"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Valley
            </button>
          </div>
        </div>
        <div className="rounded-xl border border-amber-500/40 bg-lab-panel p-4 flex flex-col items-center gap-1.5">
          <GeneralSprite role="gold" className="w-11 h-11" />
          <div className="font-bold text-sm text-amber-600 dark:text-amber-300">Hill B: Bob</div>
          <div className="text-[11px] font-mono text-lab-muted">
            {state.expectedTurn === 'Bob' ? 'Ready to ACK' : 'Waiting on Alice'}
          </div>
        </div>
      </div>

      {/* Message History */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2 max-h-48 overflow-y-auto">
        <div className="text-xs font-mono uppercase text-lab-muted">Messenger Log</div>
        {state.messages.length === 0 ? (
          <p className="text-xs text-lab-muted">Dispatch messengers across the valley to attempt synchronized confirmation.</p>
        ) : (
          state.messages.map((m) => (
            <div
              key={m.id}
              className={`rounded px-3 py-1.5 text-xs font-mono flex justify-between ${
                m.delivered
                  ? 'bg-emerald-500/10 text-emerald-300'
                  : 'bg-rose-500/10 text-rose-300'
              }`}
            >
              <span>
                #{m.id} {m.sender}: {m.kind}
              </span>
              <span>{m.delivered ? 'DELIVERED' : 'LOST'}</span>
            </div>
          ))
        )}
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
          <span>
            X-RAY Induction Proof: At knowledge depth {state.knowledgeDepth}, the sender of the
            most recent message cannot know whether their message arrived without yet another ACK,
            meaning common knowledge remains unreachable in any finite exchange.
          </span>
        </div>
      )}

      <button
        type="button"
        disabled={state.totalSent < 4}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: state.totalSent,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText: `Simulated ${state.totalSent} unreliable transmissions (depth ${state.knowledgeDepth}), demonstrating infinite ACK regress.`,
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Confirm Impossibility Insight (Dispatch ≥ 4 messengers first: {state.totalSent}/4)
      </button>
    </div>
  );
};

export default TwoGeneralsGame;
