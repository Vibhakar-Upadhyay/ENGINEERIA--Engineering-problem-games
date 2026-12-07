import React, { useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  PassengerItem,
  createFoxGooseState,
  moveFoxGooseCrossing,
  solveFoxGooseBFS,
} from '@/engines/logic-systems/foxGooseBeans';
import {
  BeansSprite,
  BoatSprite,
  FarmerSprite,
  FoxSprite,
  GooseSprite,
} from '@/components/shared/CartoonCharacters';
import { ArrowLeftRight, RotateCcw, ShieldAlert } from 'lucide-react';

const ITEM_LABELS: Record<PassengerItem, string> = {
  none: 'Farmer Alone',
  fox: 'Fox',
  goose: 'Goose',
  beans: 'Beans',
};

type ActorId = 'farmer' | 'fox' | 'goose' | 'beans';

const ActorSprite: React.FC<{ actor: ActorId; className?: string }> = ({
  actor,
  className = 'w-10 h-10',
}) => {
  switch (actor) {
    case 'farmer':
      return <FarmerSprite className={className} />;
    case 'fox':
      return <FoxSprite className={className} />;
    case 'goose':
      return <GooseSprite className={className} />;
    case 'beans':
      return <BeansSprite className={className} />;
  }
};

export const FoxGooseBeansGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [state, setState] = useState(() => createFoxGooseState());
  const [selected, setSelected] = useState<PassengerItem>('none');
  const [error, setError] = useState<string | null>(null);

  const boatBank = state.positions.farmer;
  const optimal = solveFoxGooseBFS();

  const handleRow = () => {
    const res = moveFoxGooseCrossing(state, selected);
    if (res.error) {
      setError(res.error);
      onLogEvent({
        action: `Blocked Crossing (${ITEM_LABELS[selected]})`,
        detail: res.error,
        status: 'invalid',
      });
      return;
    }

    setError(null);
    setState(res.state);
    setSelected('none');
    onLogEvent({
      action: `Row ${boatBank === 'west' ? 'West → East' : 'East → West'} with ${ITEM_LABELS[selected]}`,
      detail: `Move #${res.state.moves}`,
      status: 'valid',
      stateSnapshot: res.state.positions,
    });

    if (res.state.solved) {
      const score =
        res.state.moves <= optimal.length
          ? 100
          : Math.max(60, 100 - (res.state.moves - optimal.length) * 6);
      onComplete({
        completed: true,
        score,
        moves: res.state.moves,
        optimalMoves: optimal.length,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Safely ferried Farmer, Fox, Goose, and Beans in ${res.state.moves} crossings.`,
        optimalComparison: `BFS shortest path is ${optimal.length} crossings.`,
      });
    }
  };

  const renderCharacterToken = (actor: ActorId, inBoat: boolean) => {
    const isFarmer = actor === 'farmer';
    const onBoatBank = state.positions[actor] === boatBank;
    const interactive = !isFarmer && onBoatBank && !state.solved;
    const label = isFarmer ? 'Farmer' : ITEM_LABELS[actor as PassengerItem];

    return (
      <button
        key={actor}
        type="button"
        disabled={!interactive}
        onClick={() => {
          if (!interactive) return;
          setError(null);
          setSelected(selected === actor ? 'none' : (actor as PassengerItem));
        }}
        title={
          isFarmer
            ? 'Farmer always pilots the boat'
            : inBoat
            ? `Click to put ${label} back on the bank`
            : onBoatBank
            ? `Click to load ${label} into boat`
            : `Move the boat to this bank first`
        }
        className={`group flex flex-col items-center gap-1 rounded-2xl border-2 px-2.5 py-2 transition-all min-w-[74px] ${
          inBoat
            ? 'border-[#1474E0] bg-white shadow-md scale-[1.03]'
            : interactive
            ? 'border-[#18223D]/20 bg-white/95 hover:border-[#1474E0] hover:-translate-y-0.5 shadow-sm'
            : 'border-[#18223D]/10 bg-white/80 opacity-85 cursor-default'
        }`}
      >
        <ActorSprite actor={actor} className="w-10 h-10 sm:w-11 sm:h-11" />
        <span className="rounded-full bg-[#EEF4FC] px-2 py-0.5 text-[11px] font-bold text-[#18223D]">
          {label}
        </span>
      </button>
    );
  };

  const bankActors = (side: 'west' | 'east') =>
    (['farmer', 'fox', 'goose', 'beans'] as ActorId[]).filter((actor) => {
      if (state.positions[actor] !== side) return false;
      // Visually move the pilot + selected companion into the boat deck!
      if (boatBank === side && (actor === 'farmer' || actor === selected)) return false;
      return true;
    });

  const boatActors: ActorId[] = selected !== 'none' ? ['farmer', selected] : ['farmer'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="rounded-xl border border-lab-border bg-lab-panel px-3 py-1.5 text-lab-text">
          Tap a character on the docked side to board the boat, then tap <strong>CROSS</strong>.
        </span>
        <span className="rounded-xl border border-lab-border bg-lab-panel px-3 py-1.5">
          <strong className="text-[#1474E0]">{state.moves}</strong> crossings so far (Best:{' '}
          {optimal.length})
        </span>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/15 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-200">
          <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0" />
          {error}
        </div>
      )}

      {/* Playful 3-Zone Illustrated River Stage */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-3 text-[11px] font-mono font-bold text-lab-muted px-1">
          <span>This side (West)</span>
          <span className="text-center">River Crossing</span>
          <span className="text-right">Other side (East)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden rounded-2xl border-2 border-[#18223D]/20 shadow-sm min-h-[220px]">
          {/* West Bank */}
          <div className="bg-[#EFE6CE] p-4 flex flex-wrap content-start items-start gap-2.5 border-b-2 md:border-b-0 md:border-r-2 border-[#18223D]/10">
            {bankActors('west').map((a) => renderCharacterToken(a, false))}
            {bankActors('west').length === 0 && (
              <span className="text-xs font-mono text-[#6B5B3E]/70 m-auto">West bank clear!</span>
            )}
          </div>

          {/* River + Boat */}
          <div className="bg-[#7EC4F2] p-4 flex flex-col items-center justify-center relative min-h-[175px]">
            <div
              className={`flex flex-col items-center transition-transform duration-300 ${
                boatBank === 'west' ? 'md:-translate-x-5' : 'md:translate-x-5'
              }`}
            >
              <div className="flex items-end gap-2 -mb-2 z-10">
                {boatActors.map((a) => renderCharacterToken(a, true))}
              </div>
              <BoatSprite className="w-44 sm:w-48 h-14 drop-shadow-sm" />
            </div>
            <span className="mt-1 rounded-full bg-white/75 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#0F3D6E]">
              Boat docked on {boatBank === 'west' ? 'West' : 'East'}
            </span>
          </div>

          {/* East Bank */}
          <div className="bg-[#D9EAD3] p-4 flex flex-wrap content-start items-start gap-2.5 border-t-2 md:border-t-0 md:border-l-2 border-[#18223D]/10">
            {bankActors('east').map((a) => renderCharacterToken(a, false))}
            {bankActors('east').length === 0 && boatBank !== 'east' && (
              <span className="text-xs font-mono text-[#3F6235]/70 m-auto">Destination bank</span>
            )}
          </div>
        </div>
      </div>

      {/* Stage Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={state.solved}
          onClick={handleRow}
          className="game-btn-blue inline-flex items-center gap-2 px-6 py-2.5 text-xs tracking-wide uppercase disabled:opacity-40"
        >
          <ArrowLeftRight className="h-4 w-4" />
          Cross {boatBank === 'west' ? 'Right →' : '← Left'}
        </button>
        <button
          type="button"
          onClick={() => {
            setState(createFoxGooseState());
            setSelected('none');
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-lab-border bg-lab-panel px-4 py-2.5 text-xs font-semibold text-lab-text hover:border-[#1474E0]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Start Again
        </button>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted space-y-1">
          <div className="text-cyan-600 dark:text-cyan-300 font-semibold">
            X-RAY Constraint Graph (10 Safe States / 16 Total)
          </div>
          <div>
            BFS Optimal Sequence ({optimal.length} steps):{' '}
            {optimal.map((p) => ITEM_LABELS[p]).join(' → ')}
          </div>
        </div>
      )}
    </div>
  );
};

export default FoxGooseBeansGame;
