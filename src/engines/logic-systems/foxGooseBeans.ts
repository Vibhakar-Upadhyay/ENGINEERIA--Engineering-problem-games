export type RiverItem = 'farmer' | 'fox' | 'goose' | 'beans';
export type PassengerItem = 'none' | 'fox' | 'goose' | 'beans';

export interface FoxGooseState {
  positions: Record<RiverItem, 'west' | 'east'>;
  moves: number;
  solved: boolean;
}

export function createFoxGooseState(): FoxGooseState {
  return {
    positions: {
      farmer: 'west',
      fox: 'west',
      goose: 'west',
      beans: 'west',
    },
    moves: 0,
    solved: false,
  };
}

export function checkBankViolation(positions: Record<RiverItem, 'west' | 'east'>): string | null {
  for (const side of ['west', 'east'] as const) {
    if (positions.farmer === side) continue;
    if (positions.fox === side && positions.goose === side) {
      return `Safety violation on ${side.toUpperCase()} bank: Fox eats Goose when left unattended!`;
    }
    if (positions.goose === side && positions.beans === side) {
      return `Safety violation on ${side.toUpperCase()} bank: Goose eats Beans when left unattended!`;
    }
  }
  return null;
}

export function moveFoxGooseCrossing(
  state: FoxGooseState,
  passenger: PassengerItem
): { state: FoxGooseState; error?: string } {
  const currentBank = state.positions.farmer;
  const targetBank = currentBank === 'west' ? 'east' : 'west';

  if (passenger !== 'none' && state.positions[passenger] !== currentBank) {
    return {
      state,
      error: `${passenger} is on the opposite bank and cannot board from ${currentBank}.`,
    };
  }

  const nextPositions: Record<RiverItem, 'west' | 'east'> = {
    ...state.positions,
    farmer: targetBank,
    ...(passenger !== 'none' ? { [passenger]: targetBank } : {}),
  };

  const violation = checkBankViolation(nextPositions);
  if (violation) {
    return { state, error: violation };
  }

  const solved =
    nextPositions.farmer === 'east' &&
    nextPositions.fox === 'east' &&
    nextPositions.goose === 'east' &&
    nextPositions.beans === 'east';

  return {
    state: {
      positions: nextPositions,
      moves: state.moves + 1,
      solved,
    },
  };
}

export function solveFoxGooseBFS(): PassengerItem[] {
  const start = createFoxGooseState();
  const key = (p: Record<RiverItem, 'west' | 'east'>) =>
    `${p.farmer[0]}${p.fox[0]}${p.goose[0]}${p.beans[0]}`;
  const visited = new Set<string>([key(start.positions)]);
  const queue: { state: FoxGooseState; path: PassengerItem[] }[] = [
    { state: start, path: [] },
  ];

  const options: PassengerItem[] = ['none', 'fox', 'goose', 'beans'];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const passenger of options) {
      const res = moveFoxGooseCrossing(cur.state, passenger);
      if (res.error) continue;
      const k = key(res.state.positions);
      if (visited.has(k)) continue;
      visited.add(k);
      const nextPath = [...cur.path, passenger];
      if (res.state.solved) return nextPath;
      queue.push({ state: res.state, path: nextPath });
    }
  }
  return [];
}
