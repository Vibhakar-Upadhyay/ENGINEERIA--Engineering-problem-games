import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import { evaluateVarleyBridge } from '@/engines/electrical-math/wireFault100Mile';
import { Gauge, RotateCcw } from 'lucide-react';

export const WireFaultGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [trueFaultMile, setTrueFaultMile] = useState(() => 18 + Math.floor(Math.random() * 65));
  const [faultContactOhms, setFaultContactOhms] = useState(45);
  const [rVarOhms, setRVarOhms] = useState(200);
  const [guessMiles, setGuessMiles] = useState('');
  const [feedback, setFeedback] = useState(
    'Tune Decade Resistor R_var until the Galvanometer reads 0.00 mA, then calculate fault mile x.'
  );

  const params = useMemo(
    () => ({
      lineLengthMiles: 100,
      ohmsPerMile: 4,
      trueFaultMile,
      ratioR1Ohms: 1000,
      ratioR2Ohms: 1000,
      faultContactOhms,
      sourceVolts: 12,
    }),
    [trueFaultMile, faultContactOhms]
  );

  const bridge = useMemo(() => evaluateVarleyBridge(params, rVarOhms), [params, rVarOhms]);

  const handleSubmit = () => {
    const val = Number(guessMiles);
    if (!Number.isFinite(val)) return;
    const err = Math.abs(val - trueFaultMile);
    const ok = err <= 1.0;

    onLogEvent({
      action: `Submit Fault Distance x = ${val.toFixed(1)} mi`,
      detail: `Actual fault: ${trueFaultMile} mi (error ${err.toFixed(1)} mi).`,
      status: ok ? 'valid' : 'invalid',
    });

    if (ok) {
      onComplete({
        completed: true,
        score: err <= 0.3 ? 100 : 90,
        moves: 2,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Localized underground wire fault at ${trueFaultMile} miles (submitted ${val.toFixed(1)} mi) independent of ${faultContactOhms} Ω fault resistance!`,
      });
    } else {
      setFeedback(
        `Estimate ${val.toFixed(1)} mi is off by ${err.toFixed(1)} mi. Balance the bridge to 0 mA first and apply x = 100 − R_var / (2 × 4).`
      );
    }
  };

  const needleDeg = Math.max(-45, Math.min(45, bridge.galvanometerCurrentMa * 12));

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Explicitly labelled Varley-loop educational variant: 100-mile looped conductor pair (4 Ω/mile each leg) with equal 1000 Ω ratio arms.
      </div>

      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <label className="text-amber-200 flex items-center gap-3">
            Unknown Fault Contact R_f: <strong className="font-mono">{faultContactOhms} Ω</strong>
            <input
              type="range"
              min={5}
              max={250}
              value={faultContactOhms}
              onChange={(e) => setFaultContactOhms(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
          <span className="font-mono text-amber-300">Notice null R_var never shifts!</span>
        </div>
      )}

      <div className="rounded-xl border border-lab-border bg-lab-panel px-4 py-2.5 text-xs text-lab-text flex items-center justify-between">
        <span>{feedback}</span>
        <button
          type="button"
          onClick={() => {
            setTrueFaultMile(18 + Math.floor(Math.random() * 65));
            setRVarOhms(200);
            setGuessMiles('');
          }}
          className="inline-flex items-center gap-1 text-lab-muted hover:text-lab-text shrink-0 ml-2"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Fault
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Null Galvanometer */}
        <div className="rounded-xl border border-lab-border bg-lab-bg p-5 flex flex-col items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-mono text-lab-muted">
            <Gauge className="h-4 w-4 text-cyan-400" />
            NULL GALVANOMETER
          </div>
          <svg viewBox="0 0 180 100" className="w-48 h-28" aria-label="Bridge galvanometer">
            <path d="M 25,85 A 65,65 0 0 1 155,85" fill="none" stroke="#334155" strokeWidth="6" />
            <line x1="90" y1="15" x2="90" y2="28" stroke="#10b981" strokeWidth="2.5" />
            <g transform={`translate(90, 85) rotate(${needleDeg})`}>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-60"
                stroke={bridge.balanced ? '#10b981' : '#f59e0b'}
                strokeWidth="3"
              />
              <circle cx="0" cy="0" r="5" fill="#cbd5e1" />
            </g>
          </svg>
          <div
            className={`font-mono text-sm font-bold ${
              bridge.balanced ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            I_g = {bridge.galvanometerCurrentMa.toFixed(2)} mA{' '}
            {bridge.balanced ? '(BALANCED!)' : ''}
          </div>
        </div>

        {/* Decade Box Control */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-5 space-y-4 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between font-mono">
              <span className="text-lab-muted">Decade Resistor R_var:</span>
              <strong className="text-cyan-400">{rVarOhms} Ω</strong>
            </div>
            <input
              type="range"
              min={0}
              max={800}
              step={2}
              value={rVarOhms}
              onChange={(e) => setRVarOhms(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="space-y-2 border-t border-lab-border pt-3">
            <label className="block font-medium text-lab-text">
              Calculated Fault Location x (miles from station):
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.5"
                value={guessMiles}
                onChange={(e) => setGuessMiles(e.target.value)}
                placeholder="e.g. 42"
                className="flex-1 rounded-lg border border-lab-border bg-lab-bg px-3 py-2 font-mono text-sm text-lab-text"
              />
              <button
                type="button"
                onClick={handleSubmit}
                className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Verify Mile
              </button>
            </div>
          </div>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Bridge Formula: At I_g = 0, R_var + 4·x = 4·(200 − x) ⇒ x = 100 − R_var / 8. Current
          estimate at R_var = {rVarOhms} Ω: {bridge.estimatedFaultMile.toFixed(1)} miles.
        </div>
      )}
    </div>
  );
};

export default WireFaultGame;
