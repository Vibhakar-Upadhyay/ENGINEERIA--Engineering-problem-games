import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  createMCState,
  moveMC,
  solveMCWithSearch,
} from '@/engines/artificial-intelligence/missionariesCannibals';
import {
  BoatSprite,
  ExplorerSprite,
  GuardianSprite,
} from '@/components/shared/CartoonCharacters';
import { ArrowLeftRight, RotateCcw, ShieldAlert } from 'lucide-react';

export const MissionariesCannibalsGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [state, setState] = useState(() => createMCState());
  const [mLoad, setMLoad] = useState(1);
  const [cLoad, setCLoad] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [searchMode, setSearchMode] = useState<'BFS' | 'DFS'>('BFS');

  const bfsResult = useMemo(() => solveMCWithSearch('BFS'), []);
  const dfsResult = useMemo(() => solveMCWithSearch('DFS'), []);
  const activeSearch = searchMode === 'BFS' ? bfsResult : dfsResult;

  const mEast = 3 - state.mWest;
  const cEast = 3 - state.cWest;
  const mOnDockedBank = state.boatSide === 'west' ? state.mWest : mEast;
  const cOnDockedBank = state.boatSide === 'west' ? state.cWest : cEast;

  // Clamp visual load if bank changed
  const safeMLoad = Math.min(mLoad, mOnDockedBank);
  const safeCLoad = Math.min(cLoad, cOnDockedBank, 2 - safeMLoad);

  const toggleAdd = (kind: 'm' | 'c') => {
    if (state.solved) return;
    setError(null);
    if (kind === 'm') {
      if (safeMLoad + safeCLoad < 2 && safeMLoad < mOnDockedBank) {
        setMLoad(safeMLoad + 1);
      }
    } else {
      if (safeMLoad + safeCLoad < 2 && safeCLoad < cOnDockedBank) {
        setCLoad(safeCLoad + 1);
      }
    }
  };

  const toggleRemove = (kind: 'm' | 'c') => {
    setError(null);
    if (kind === 'm' && safeMLoad > 0) setMLoad(safeMLoad - 1);
    if (kind === 'c' && safeCLoad > 0) setCLoad(safeCLoad - 1);
  };

  const handleRow = () => {
    const m = safeMLoad;
    const c = safeCLoad;
    const res = moveMC(state, m, c);
    if (res.error) {
      setError(res.error);
      onLogEvent({
        action: `Blocked Boat (${m}M, ${c}C)`,
        detail: res.error,
        status: 'invalid',
      });
      return;
    }
    setError(null);
    setState(res.state);
    onLogEvent({
      action: `Row ${state.boatSide === 'west' ? 'W→E' : 'E→W'} (${m}M, ${c}C)`,
      detail: `Vector → (${res.state.mWest}, ${res.state.cWest}, ${res.state.boatSide[0].toUpperCase()})`,
      status: 'valid',
      stateSnapshot: { mWest: res.state.mWest, cWest: res.state.cWest, boat: res.state.boatSide },
    });

    if (res.state.solved) {
      const opt = bfsResult.path.length;
      const score =
        res.state.moves <= opt ? 100 : Math.max(60, 100 - (res.state.moves - opt) * 4);
      onComplete({
        completed: true,
        score,
        moves: res.state.moves,
        optimalMoves: opt,
        elapsedSeconds: 0,
        hintsUsed: 0,
        summaryText: `Safely ferried all 3 Explorers & 3 Guardians in ${res.state.moves} crossings.`,
        optimalComparison: `BFS shortest path is ${opt} crossings (DFS path length: ${dfsResult.path.length}).`,
      });
    }
  };

  const westExplorersShown = state.boatSide === 'west' ? Math.max(0, state.mWest - safeMLoad) : state.mWest;
  const westGuardiansShown = state.boatSide === 'west' ? Math.max(0, state.cWest - safeCLoad) : state.cWest;
  const eastExplorersShown = state.boatSide === 'east' ? Math.max(0, mEast - safeMLoad) : mEast;
  const eastGuardiansShown = state.boatSide === 'east' ? Math.max(0, cEast - safeCLoad) : cEast;

  const renderBankTokens = (side: 'west' | 'east', expCount: number, guardCount: number) => {
    const dockedHere = state.boatSide === side && !state.solved;
    return (
      <div className="flex flex-wrap content-start gap-2">
        {Array.from({ length: expCount }, (_, i) => (
          <button
            key={`e-${i}`}
            type="button"
            disabled={!dockedHere || safeMLoad + safeCLoad >= 2}
            onClick={() => toggleAdd('m')}
            title={dockedHere ? 'Tap to board Explorer onto boat' : 'Dock boat here to board'}
            className={`flex flex-col items-center rounded-xl border-2 px-2 py-1.5 bg-white shadow-sm transition-transform ${
              dockedHere && safeMLoad + safeCLoad < 2
                ? 'border-[#1474E0]/40 hover:border-[#1474E0] hover:-translate-y-0.5'
                : 'border-[#18223D]/15 opacity-85'
            }`}
          >
            <ExplorerSprite className="w-9 h-9" />
            <span className="text-[10px] font-bold text-[#1474E0]">Explorer</span>
          </button>
        ))}
        {Array.from({ length: guardCount }, (_, i) => (
          <button
            key={`g-${i}`}
            type="button"
            disabled={!dockedHere || safeMLoad + safeCLoad >= 2}
            onClick={() => toggleAdd('c')}
            title={dockedHere ? 'Tap to board Guardian onto boat' : 'Dock boat here to board'}
            className={`flex flex-col items-center rounded-xl border-2 px-2 py-1.5 bg-white shadow-sm transition-transform ${
              dockedHere && safeMLoad + safeCLoad < 2
                ? 'border-amber-500/50 hover:border-amber-600 hover:-translate-y-0.5'
                : 'border-[#18223D]/15 opacity-85'
            }`}
          >
            <GuardianSprite className="w-9 h-9" />
            <span className="text-[10px] font-bold text-amber-700">Guardian</span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-xl border border-lab-border bg-lab-panel px-3 py-1.5">
            State:{' '}
            <strong className="text-[#1474E0]">
              ({state.mWest}E, {state.cWest}G, {state.boatSide.toUpperCase()})
            </strong>
          </span>
          <span className="rounded-xl border border-lab-border bg-lab-panel px-3 py-1.5">
            Crossings: <strong className="text-emerald-600 dark:text-emerald-400">{state.moves}</strong> (Best:{' '}
            {bfsResult.path.length})
          </span>
        </div>
        <span className="text-[11px] text-lab-muted">Tap characters on the docked bank to board (1–2 in boat)</span>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/15 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-200">
          <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0" />
          {error}
        </div>
      )}

      {/* Visual River Crossing Scene */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-3 text-[11px] font-mono font-bold text-lab-muted px-1">
          <span>West Bank ({state.mWest}E, {state.cWest}G)</span>
          <span className="text-center">Boat Capacity: 2</span>
          <span className="text-right">East Bank ({mEast}E, {cEast}G)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden rounded-2xl border-2 border-[#18223D]/20 shadow-sm min-h-[210px]">
          <div className="bg-[#EFE6CE] p-4 border-b-2 md:border-b-0 md:border-r-2 border-[#18223D]/10">
            {renderBankTokens('west', westExplorersShown, westGuardiansShown)}
          </div>

          {/* River & Interactive Boat */}
          <div className="bg-[#7EC4F2] p-4 flex flex-col items-center justify-center min-h-[165px]">
            <div
              className={`flex flex-col items-center transition-transform duration-300 ${
                state.boatSide === 'west' ? 'md:-translate-x-4' : 'md:translate-x-4'
              }`}
            >
              <div className="flex items-end gap-2 -mb-2 z-10 min-h-[58px]">
                {Array.from({ length: safeMLoad }, (_, i) => (
                  <button
                    key={`bm-${i}`}
                    type="button"
                    onClick={() => toggleRemove('m')}
                    title="Tap to disembark Explorer"
                    className="flex flex-col items-center rounded-xl border-2 border-[#1474E0] bg-white px-2 py-1 shadow-md"
                  >
                    <ExplorerSprite className="w-8 h-8" />
                    <span className="text-[9px] font-bold text-[#1474E0]">Explorer</span>
                  </button>
                ))}
                {Array.from({ length: safeCLoad }, (_, i) => (
                  <button
                    key={`bc-${i}`}
                    type="button"
                    onClick={() => toggleRemove('c')}
                    title="Tap to disembark Guardian"
                    className="flex flex-col items-center rounded-xl border-2 border-amber-500 bg-white px-2 py-1 shadow-md"
                  >
                    <GuardianSprite className="w-8 h-8" />
                    <span className="text-[9px] font-bold text-amber-700">Guardian</span>
                  </button>
                ))}
                {safeMLoad + safeCLoad === 0 && (
                  <span className="rounded-full bg-white/85 px-3 py-1 text-[10px] font-mono text-[#0F3D6E] mb-3">
                    Tap bank characters to board
                  </span>
                )}
              </div>
              <BoatSprite className="w-44 sm:w-48 h-14 drop-shadow-sm" />
            </div>
          </div>

          <div className="bg-[#D9EAD3] p-4 border-t-2 md:border-t-0 md:border-l-2 border-[#18223D]/10">
            {renderBankTokens('east', eastExplorersShown, eastGuardiansShown)}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={state.solved || safeMLoad + safeCLoad === 0}
          onClick={handleRow}
          className="game-btn-blue inline-flex items-center gap-2 px-6 py-2.5 text-xs uppercase tracking-wide disabled:opacity-40"
        >
          <ArrowLeftRight className="h-4 w-4" />
          Cross River ({safeMLoad}E, {safeCLoad}G)
        </button>
        <button
          type="button"
          onClick={() => {
            setState(createMCState());
            setMLoad(1);
            setCLoad(1);
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-lab-border bg-lab-panel px-4 py-2.5 text-xs font-semibold text-lab-text hover:border-[#1474E0]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Start Again
        </button>
      </div>

      {/* BFS vs DFS X-Ray */}
      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-300">
              X-RAY State-Space Search: BFS vs DFS Comparison
            </span>
            <div className="flex gap-1.5">
              {(['BFS', 'DFS'] as const).map((alg) => (
                <button
                  key={alg}
                  type="button"
                  onClick={() => setSearchMode(alg)}
                  className={`rounded px-2.5 py-1 font-mono text-xs border ${
                    searchMode === alg
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200'
                      : 'border-lab-border bg-lab-panel text-lab-muted'
                  }`}
                >
                  {alg}
                </button>
              ))}
            </div>
          </div>
          <div className="font-mono text-[11px] text-lab-muted space-y-1">
            <div>
              {activeSearch.algorithm}: Path length ={' '}
              <strong className="text-emerald-600 dark:text-emerald-400">{activeSearch.path.length}</strong> crossings ·
              Nodes expanded = {activeSearch.nodesExpanded}
            </div>
            <div>Visited order: {activeSearch.visitedOrder.join(' → ')}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MissionariesCannibalsGame;
