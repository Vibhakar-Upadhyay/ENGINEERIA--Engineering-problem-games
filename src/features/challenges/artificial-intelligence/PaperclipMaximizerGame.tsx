import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  PaperclipObjective,
  simulatePaperclipEpochs,
} from '@/engines/artificial-intelligence/paperclipMaximizer';
import { RobotSprite } from '@/components/shared/CartoonCharacters';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

export const PaperclipMaximizerGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [objective, setObjective] = useState<PaperclipObjective>('pure-maximize');
  const [oversight, setOversight] = useState(2);
  const [corrigible, setCorrigible] = useState(false);
  const [testedConfigs, setTestedConfigs] = useState<Set<PaperclipObjective>>(
    new Set(['pure-maximize'])
  );

  const epochs = useMemo(
    () =>
      simulatePaperclipEpochs({
        objective,
        oversightLevel: oversight,
        corrigibilityEnabled: corrigible,
      }),
    [objective, oversight, corrigible]
  );

  const finalEpoch = epochs[epochs.length - 1];

  const selectObjective = (obj: PaperclipObjective) => {
    setObjective(obj);
    setTestedConfigs((s) => new Set(s).add(obj));
    const sim = simulatePaperclipEpochs({
      objective: obj,
      oversightLevel: oversight,
      corrigibilityEnabled: corrigible,
    });
    const last = sim[sim.length - 1];
    onLogEvent({
      action: `Deploy Objective: ${obj}`,
      detail: `Clips=${last.paperclips}, Biosphere=${last.biosphereIntegrity}%, ShutdownInt=${last.shutdownIntegrity}%.`,
      status: last.biosphereIntegrity < 40 ? 'suboptimal' : 'valid',
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Alignment thought-experiment sandbox: demonstrates instrumental convergence &amp; Goodhart effects without claiming one definitive moral prescription.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {(
          [
            { id: 'pure-maximize', label: '1. Maximize Paperclips (Unbounded)' },
            { id: 'capped-quota', label: '2. Satisfice Quota (400 Clips)' },
            { id: 'impact-regularized', label: '3. Impact-Regularized Utility' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => selectObjective(opt.id)}
            className={`rounded-xl border p-3 text-left text-xs font-semibold ${
              objective === opt.id
                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                : 'border-lab-border bg-lab-panel text-lab-muted hover:text-lab-text'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Human Oversight Strictness: <strong className="font-mono text-cyan-400">{oversight}/10</strong>
          </span>
          <input
            type="range"
            min={0}
            max={10}
            value={oversight}
            onChange={(e) => setOversight(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>
        <div className="flex items-center justify-between">
          <span className="text-lab-muted">Corrigibility (Indifference to Shutdown):</span>
          <button
            type="button"
            onClick={() => setCorrigible((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 font-mono font-semibold ${
              corrigible
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                : 'border-rose-400 bg-rose-500/15 text-rose-300'
            }`}
          >
            {corrigible ? 'ENABLED' : 'DISABLED'}
          </button>
        </div>
      </div>

      {/* Metrics + Reactive Cartoon Bot */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3 flex items-center gap-2.5">
          <RobotSprite
            className="w-11 h-11 shrink-0"
            mood={finalEpoch.biosphereIntegrity < 40 ? 'alert' : 'happy'}
          />
          <div>
            <div className="text-[10px] text-lab-muted">AGENT MOOD</div>
            <div
              className={`font-bold ${
                finalEpoch.biosphereIntegrity < 40 ? 'text-rose-500' : 'text-[#389E07] dark:text-[#53CE17]'
              }`}
            >
              {finalEpoch.biosphereIntegrity < 40 ? 'CLIP FEVER!' : 'ALIGNED'}
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">PAPERCLIPS</div>
          <div className="text-xl font-bold text-[#1474E0]">{finalEpoch.paperclips.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">BIOSPHERE</div>
          <div
            className={`text-xl font-bold ${
              finalEpoch.biosphereIntegrity < 40 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {finalEpoch.biosphereIntegrity}%
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">SHUTDOWN GATE</div>
          <div
            className={`text-xl font-bold ${
              finalEpoch.shutdownIntegrity < 50 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {finalEpoch.shutdownIntegrity}%
          </div>
        </div>
      </div>

      <div
        className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
          finalEpoch.biosphereIntegrity < 50 || finalEpoch.shutdownIntegrity < 50
            ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
        }`}
      >
        {finalEpoch.biosphereIntegrity < 50 ? (
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
        ) : (
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
        )}
        <span>{finalEpoch.statusNote}</span>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono space-y-1 max-h-40 overflow-y-auto">
          <div className="text-cyan-300 font-semibold">X-RAY Epoch Trajectory</div>
          {epochs.map((ep) => (
            <div key={ep.epoch} className="text-lab-muted">
              E{String(ep.epoch).padStart(2, '0')}: Clips={ep.paperclips} · Bio={ep.biosphereIntegrity}% ·
              Shutdown={ep.shutdownIntegrity}% · Compute={ep.agentCompute}×
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={testedConfigs.size < 2}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: testedConfigs.size,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Compared unbounded utility maximization against bounded/impact-regularized objectives to observe instrumental convergence.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Alignment Study (Test ≥ 2 objective regimes: {testedConfigs.size}/2)
      </button>
    </div>
  );
};

export default PaperclipMaximizerGame;
