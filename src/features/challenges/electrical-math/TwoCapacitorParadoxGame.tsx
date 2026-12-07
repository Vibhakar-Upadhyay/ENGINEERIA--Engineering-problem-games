import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import { analyzeTwoCapacitorParadox } from '@/engines/electrical-math/twoCapacitorParadox';
import { Zap } from 'lucide-react';

export const TwoCapacitorParadoxGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [c1, setC1] = useState(10);
  const [c2, setC2] = useState(10);
  const [v0, setV0] = useState(12);
  const [rOhms, setROhms] = useState(10);
  const [lUh, setLUh] = useState(5);
  const [switchClosed, setSwitchClosed] = useState(false);
  const [testedRegimes, setTestedRegimes] = useState<{ rc: boolean; lowR: boolean }>({
    rc: false,
    lowR: false,
  });

  const summary = useMemo(
    () =>
      analyzeTwoCapacitorParadox({
        c1uF: c1,
        c2uF: c2,
        v0Volts: v0,
        resistanceOhms: rOhms,
        inductanceUH: lUh,
      }),
    [c1, c2, v0, rOhms, lUh]
  );

  const handleCloseSwitch = () => {
    setSwitchClosed(true);
    setTestedRegimes((prev) => ({
      rc: prev.rc || summary.regime === 'overdamped-rc',
      lowR: prev.lowR || summary.regime === 'underdamped-rlc-radiation',
    }));
    onLogEvent({
      action: `Close Switch (R=${rOhms}Ω, L=${lUh}µH)`,
      detail: `V_final=${summary.finalVoltageVolts.toFixed(2)}V, Dissipated=${summary.dissipatedEnergyMJ.toFixed(3)}mJ (${summary.regime}).`,
      status: 'valid',
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 rounded-xl border border-lab-border bg-lab-panel p-4 text-xs">
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Loop Resistance R: <strong className="font-mono text-amber-400">{rOhms} Ω</strong>
          </span>
          <input
            type="range"
            min={0.05}
            max={50}
            step={0.05}
            value={rOhms}
            onChange={(e) => {
              setROhms(Number(e.target.value));
              setSwitchClosed(false);
            }}
            className="w-full accent-amber-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Parasitic Inductance L: <strong className="font-mono text-cyan-400">{lUh} µH</strong>
          </span>
          <input
            type="range"
            min={1}
            max={25}
            step={1}
            value={lUh}
            onChange={(e) => {
              setLUh(Number(e.target.value));
              setSwitchClosed(false);
            }}
            className="w-full accent-cyan-400"
          />
        </label>
        <label className="space-y-1">
          <span className="text-lab-muted block">
            Initial Voltage V₀: <strong className="font-mono text-emerald-400">{v0} V</strong>
          </span>
          <input
            type="range"
            min={5}
            max={24}
            step={1}
            value={v0}
            onChange={(e) => {
              setV0(Number(e.target.value));
              setSwitchClosed(false);
            }}
            className="w-full accent-emerald-400"
          />
        </label>
      </div>

      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 grid grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-amber-200 block">C₁ ({c1} µF)</span>
            <input
              type="range"
              min={2}
              max={30}
              value={c1}
              onChange={(e) => {
                setC1(Number(e.target.value));
                setSwitchClosed(false);
              }}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-amber-200 block">C₂ ({c2} µF)</span>
            <input
              type="range"
              min={2}
              max={30}
              value={c2}
              onChange={(e) => {
                setC2(Number(e.target.value));
                setSwitchClosed(false);
              }}
              className="w-full accent-amber-400"
            />
          </label>
        </div>
      )}

      {/* Circuit Schematic */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4 flex flex-col items-center gap-3">
        <svg viewBox="0 0 360 120" className="w-full max-w-md h-28" aria-label="Two capacitor circuit">
          <line x1="60" y1="30" x2="145" y2="30" stroke="#94a3b8" strokeWidth="2.5" />
          {/* Switch */}
          <circle cx="145" cy="30" r="3.5" fill="#06b6d4" />
          <circle cx="195" cy="30" r="3.5" fill="#06b6d4" />
          <line
            x1="145"
            y1="30"
            x2={switchClosed ? '195' : '188'}
            y2={switchClosed ? '30' : '12'}
            stroke="#f59e0b"
            strokeWidth="2.5"
          />
          <line x1="195" y1="30" x2="300" y2="30" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="248" y="20" fill="#f59e0b" fontSize="9" fontFamily="monospace">
            R={rOhms}Ω, L={lUh}µH
          </text>

          {/* Bottom return rail */}
          <line x1="60" y1="95" x2="300" y2="95" stroke="#94a3b8" strokeWidth="2.5" />

          {/* C1 */}
          <line x1="60" y1="30" x2="60" y2="56" stroke="#94a3b8" strokeWidth="2" />
          <line x1="42" y1="56" x2="78" y2="56" stroke="#06b6d4" strokeWidth="3" />
          <line x1="42" y1="68" x2="78" y2="68" stroke="#06b6d4" strokeWidth="3" />
          <line x1="60" y1="68" x2="60" y2="95" stroke="#94a3b8" strokeWidth="2" />
          <text x="86" y="66" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
            C₁ ({switchClosed ? summary.finalVoltageVolts.toFixed(1) : v0}V)
          </text>

          {/* C2 */}
          <line x1="300" y1="30" x2="300" y2="56" stroke="#94a3b8" strokeWidth="2" />
          <line x1="282" y1="56" x2="318" y2="56" stroke="#10b981" strokeWidth="3" />
          <line x1="282" y1="68" x2="318" y2="68" stroke="#10b981" strokeWidth="3" />
          <line x1="300" y1="68" x2="300" y2="95" stroke="#94a3b8" strokeWidth="2" />
          <text x="208" y="66" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
            C₂ ({switchClosed ? summary.finalVoltageVolts.toFixed(1) : '0.0'}V)
          </text>
        </svg>

        <button
          type="button"
          onClick={handleCloseSwitch}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <Zap className="h-4 w-4" />
          {switchClosed ? 'Re-Run Switch Transient' : 'Close Switch'}
        </button>
      </div>

      {/* Energy Conservation Ledger */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">INITIAL ENERGY</div>
          <div className="text-lg font-bold text-cyan-400">
            {summary.initialEnergyMJ.toFixed(3)} mJ
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">FINAL CAP ENERGY</div>
          <div className="text-lg font-bold text-emerald-400">
            {summary.finalStoredEnergyMJ.toFixed(3)} mJ
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">JOULE HEAT + EM</div>
          <div className="text-lg font-bold text-amber-400">
            {summary.dissipatedEnergyMJ.toFixed(3)} mJ
          </div>
        </div>
        <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
          <div className="text-lab-muted">PEAK CURRENT</div>
          <div className="text-lg font-bold text-rose-400">
            {summary.peakCurrentAmps.toFixed(1)} A
          </div>
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted space-y-1">
          <div className="text-cyan-300 font-semibold">
            X-RAY Energy Accounting (Regime: {summary.regime})
          </div>
          <div>
            Charge conserved: Q = {summary.initialChargeMC.toFixed(3)} mC → V_f ={' '}
            {summary.finalVoltageVolts.toFixed(2)} V. Dissipated ΔE ={' '}
            {(summary.heatFraction * 100).toFixed(0)}% Joule heating +{' '}
            {(summary.emTransientRadiationFraction * 100).toFixed(0)}% EM radiation/ringing.
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!(testedRegimes.rc && testedRegimes.lowR)}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: 2,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Verified charge conservation and accounted for 100% of ΔE across both resistive RC heating and low-R RLC EM transient regimes.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Energy Lab (Close switch in RC mode R≥2Ω [{testedRegimes.rc ? '✓' : '·'}] &amp; low-R RLC mode R≤0.3Ω [{testedRegimes.lowR ? '✓' : '·'}])
      </button>
    </div>
  );
};

export default TwoCapacitorParadoxGame;
