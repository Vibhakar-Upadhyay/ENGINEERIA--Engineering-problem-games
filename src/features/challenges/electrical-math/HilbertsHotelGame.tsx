import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  HilbertRuleId,
  HilbertScenarioId,
  evaluateHilbertMapping,
} from '@/engines/electrical-math/hilbertsHotel';
import { CustomerSprite } from '@/components/shared/CartoonCharacters';
import { Building2, CheckCircle2 } from 'lucide-react';

const SCENARIOS: { id: HilbertScenarioId; label: string; desc: string }[] = [
  { id: 'one-guest', label: '1. +1 New Guest', desc: 'Free at least room #1 for 1 arriving guest.' },
  { id: 'k-guests', label: '2. +5 New Guests', desc: 'Free rooms #1–#5 for a finite coach of 5 guests.' },
  { id: 'infinite-bus', label: '3. +1 Infinite Bus (ℵ₀)', desc: 'Free infinitely many rooms for countably many new guests.' },
];

const RULES: { id: HilbertRuleId; label: string }[] = [
  { id: 'n+1', label: 'f(n) = n + 1' },
  { id: 'n+5', label: 'f(n) = n + 5' },
  { id: '2n', label: 'f(n) = 2n' },
  { id: '2n-1', label: 'f(n) = 2n - 1' },
];

export const HilbertsHotelGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [scenario, setScenario] = useState<HilbertScenarioId>('one-guest');
  const [rule, setRule] = useState<HilbertRuleId>('n+1');
  const [solvedScenarios, setSolvedScenarios] = useState<Set<HilbertScenarioId>>(new Set());

  const evalResult = useMemo(
    () => evaluateHilbertMapping(scenario, rule, 20),
    [scenario, rule]
  );

  const handleApplyMapping = () => {
    if (evalResult.validForScenario) {
      setSolvedScenarios((prev) => new Set(prev).add(scenario));
    }
    onLogEvent({
      action: `Apply ${rule} to ${scenario}`,
      detail: evalResult.reason,
      status: evalResult.validForScenario ? 'valid' : 'invalid',
    });
  };

  const occupiedTargets = new Set(evalResult.mappings.map((m) => m.newRoom));

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200">
        Representative Room Prefix Window (Rooms 1–20 of ℕ): demonstrates countable bijections symbolically without pretending to render ∞ physical rooms.
      </div>

      {/* Scenario Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => setScenario(sc.id)}
            className={`rounded-xl border p-3 text-left text-xs transition-colors ${
              scenario === sc.id
                ? 'border-cyan-400 bg-cyan-500/15'
                : 'border-lab-border bg-lab-panel hover:border-cyan-500/40'
            }`}
          >
            <div className="font-semibold text-lab-text flex items-center justify-between">
              <span>{sc.label}</span>
              {solvedScenarios.has(sc.id) && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
            </div>
            <p className="mt-1 text-[11px] text-lab-muted">{sc.desc}</p>
          </button>
        ))}
      </div>

      {/* Bijection Rule Picker */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-lab-text flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-cyan-400" />
            Choose Room Reassignment Rule f(n):
          </span>
          <button
            type="button"
            onClick={handleApplyMapping}
            className="rounded-lg bg-cyan-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Verify &amp; Execute Mapping
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RULES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRule(r.id)}
              className={`rounded-lg border py-2 font-mono text-xs font-semibold ${
                rule === r.id
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-lab-border bg-lab-bg text-lab-muted'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div
          className={`rounded-lg border px-3 py-2 text-xs ${
            evalResult.validForScenario
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
          }`}
        >
          {evalResult.reason}
        </div>
      </div>

      {/* Live Room Window (1..20) */}
      <div className="rounded-xl border border-lab-border bg-lab-bg p-4 space-y-2">
        <div className="text-xs font-mono text-lab-muted">
          Post-Reassignment Room Occupancy (Rooms 1–20)
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 font-mono text-[11px]">
          {Array.from({ length: 20 }, (_, i) => i + 1).map((roomNum) => {
            const mover = evalResult.mappings.find((m) => m.newRoom === roomNum);
            const isFree = !occupiedTargets.has(roomNum);
            return (
              <div
                key={roomNum}
                className={`rounded-xl border p-2 text-center flex flex-col items-center gap-0.5 ${
                  isFree
                    ? 'border-[#53CE17] bg-[#53CE17]/15 text-[#389E07] dark:text-[#53CE17] font-bold'
                    : 'border-lab-border bg-lab-panel text-lab-muted'
                }`}
              >
                <div className="text-[10px]">R{roomNum}</div>
                {isFree ? (
                  <span className="text-[10px] py-1">FREE</span>
                ) : (
                  <div className="flex flex-col items-center">
                    <CustomerSprite index={mover?.oldRoom ?? roomNum} className="w-6 h-6" />
                    <span className="text-[10px]">←G{mover?.oldRoom}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Cardinality: |ℕ| = |2ℕ| = |ℕ + k| = ℵ₀. An injection f: ℕ → ℕ with infinitely many
          omitted odd indices creates capacity for an infinite bus without eviction.
        </div>
      )}

      <button
        type="button"
        disabled={solvedScenarios.size < 3}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: solvedScenarios.size,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Constructed valid countable-infinity room bijections for +1 guest, +5 guests, and +1 infinite bus.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Set Theory Lab (Verify all 3 arrival scenarios: {solvedScenarios.size}/3)
      </button>
    </div>
  );
};

export default HilbertsHotelGame;
