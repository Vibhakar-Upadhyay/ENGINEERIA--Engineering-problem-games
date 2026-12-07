import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import { auditMissingDollarLedger } from '@/engines/electrical-math/missingDollar';
import { CheckCircle2 } from 'lucide-react';

export const MissingDollarGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  customMode,
  onLogEvent,
  onComplete,
}) => {
  const [bill, setBill] = useState(25);
  const [bellboy, setBellboy] = useState(2);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<string>('');

  const audit = useMemo(
    () =>
      auditMissingDollarLedger({
        guestsCount: 3,
        initialPerGuest: 10,
        hotelDiscountedTotal: bill,
        bellboyKept: bellboy,
      }),
    [bill, bellboy]
  );

  const handleDiagnose = (choice: string) => {
    setSelectedDiagnosis(choice);
    const ok = choice === 'double-count';
    onLogEvent({
      action: `Diagnose Ledger Error: "${choice}"`,
      detail: ok
        ? 'Correctly spotted the sign / double-counting error.'
        : 'Check Assets vs Liabilities signs in the ledger.',
      status: ok ? 'valid' : 'invalid',
    });

    if (ok) {
      onComplete({
        completed: true,
        score: 100,
        moves: 1,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Audited cash conservation ($${audit.hotelFinalBalance} hotel + $${audit.bellboyFinalBalance} bellboy + $${audit.totalRefundedToGuests} refunded = $${audit.totalPaidInitially}) and exposed the +$${audit.bellboyFinalBalance} double-count.`,
      });
    }
  };

  return (
    <div className="space-y-5">
      {customMode && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-amber-200 block">Discounted Hotel Bill: ${bill}</span>
            <input
              type="range"
              min={15}
              max={27}
              value={bill}
              onChange={(e) => {
                const nextBill = Number(e.target.value);
                setBill(nextBill);
                setBellboy(Math.min(bellboy, 30 - nextBill));
              }}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-amber-200 block">Bellboy Skims: ${bellboy}</span>
            <input
              type="range"
              min={0}
              max={30 - bill}
              value={bellboy}
              onChange={(e) => setBellboy(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
        </div>
      )}

      {/* True Ledger */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-emerald-500/30 bg-lab-panel p-4 space-y-2 text-xs font-mono">
          <div className="text-emerald-400 font-bold uppercase">True Double-Entry Conservation</div>
          <div className="flex justify-between">
            <span>Initial Cash Outflow (3 × $10):</span>
            <strong>${audit.totalPaidInitially}</strong>
          </div>
          <div className="border-t border-lab-border pt-2 space-y-1">
            <div className="flex justify-between text-cyan-300">
              <span>+ Hotel Register:</span>
              <span>${audit.hotelFinalBalance}</span>
            </div>
            <div className="flex justify-between text-amber-300">
              <span>+ Bellboy Pocket:</span>
              <span>${audit.bellboyFinalBalance}</span>
            </div>
            <div className="flex justify-between text-emerald-300">
              <span>+ Refunded to Guests:</span>
              <span>${audit.totalRefundedToGuests}</span>
            </div>
            <div className="flex justify-between border-t border-lab-border pt-1 font-bold text-lab-text">
              <span>Reconciled Total:</span>
              <span>${audit.trueAccountingCheck} (Balanced!)</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 space-y-2 text-xs font-mono">
          <div className="text-rose-400 font-bold uppercase">Misleading Narrative Equation</div>
          <div className="flex justify-between">
            <span>Guests Net Paid ($30 − ${audit.totalRefundedToGuests}):</span>
            <strong>${audit.netPaidByGuests}</strong>
          </div>
          <div className="flex justify-between text-rose-300">
            <span>+ Bellboy Pocket (ADDED AGAIN!):</span>
            <strong>+ ${audit.bellboyFinalBalance}</strong>
          </div>
          <div className="flex justify-between border-t border-rose-500/30 pt-2 font-bold text-rose-300">
            <span>Bogus Total:</span>
            <span>
              ${audit.misleadingSum} (off by ${audit.discrepancy})
            </span>
          </div>
          <p className="text-[11px] text-lab-muted font-sans pt-1">
            Notice that Net Paid (${audit.netPaidByGuests}) ALREADY equals Hotel ($
            {audit.hotelFinalBalance}) + Bellboy (${audit.bellboyFinalBalance})!
          </p>
        </div>
      </div>

      {/* Audit Question */}
      <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-3">
        <div className="text-xs font-semibold text-lab-text">
          Identify the Exact Accounting Fallacy to Sign Off the Audit:
        </div>
        <div className="grid grid-cols-1 gap-2 text-xs">
          {[
            {
              id: 'rounding',
              label: 'Dividing $25 by 3 creates an indivisible $1 remainder.',
            },
            {
              id: 'double-count',
              label: `Adding the bellboy's $${audit.bellboyFinalBalance} to the guests' $${audit.netPaidByGuests} net outflow double-counts the tip instead of subtracting it (or adding the $${audit.totalRefundedToGuests} refund).`,
            },
            {
              id: 'hotel-error',
              label: 'The hotel clerk kept $26 instead of $25.',
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleDiagnose(opt.id)}
              className={`rounded-lg border p-3 text-left transition-colors flex items-center justify-between gap-2 ${
                selectedDiagnosis === opt.id
                  ? opt.id === 'double-count'
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                    : 'border-rose-400 bg-rose-500/15 text-rose-200'
                  : 'border-lab-border bg-lab-bg text-lab-text hover:border-cyan-400'
              }`}
            >
              <span>{opt.label}</span>
              {selectedDiagnosis === opt.id && opt.id === 'double-count' && (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Algebraic Identity: (P − R) = H + B ⇒ H + B + R = P. Adding B to (P − R) computes H +
          2B, which has no conservation relationship to P!
        </div>
      )}
    </div>
  );
};

export default MissingDollarGame;
