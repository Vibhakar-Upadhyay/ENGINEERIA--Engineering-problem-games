export interface Horse {
  id: number; // 0..24
  name: string;
  trueSpeed: number; // hidden from user UI
}

export interface RaceResult {
  raceNumber: number;
  participants: number[];
  order: number[]; // fastest to slowest horse IDs
}

export interface TwentyFiveHorsesState {
  horses: Horse[];
  races: RaceResult[];
  /** Direct and transitive dominance: beats[a][b] === true means horse a is proven faster than b */
  beats: boolean[][];
  eliminated: boolean[];
  submittedTop3: number[] | null;
  solved: boolean | null;
}

export function createTwentyFiveHorsesState(customSpeeds?: number[]): TwentyFiveHorsesState {
  const speeds =
    customSpeeds && customSpeeds.length === 25
      ? [...customSpeeds]
      : Array.from({ length: 25 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);

  const horses: Horse[] = speeds.map((speed, idx) => ({
    id: idx,
    name: `H${String(idx + 1).padStart(2, '0')}`,
    trueSpeed: speed,
  }));

  return {
    horses,
    races: [],
    beats: Array.from({ length: 25 }, () => Array(25).fill(false)),
    eliminated: Array(25).fill(false),
    submittedTop3: null,
    solved: null,
  };
}

function recomputeTransitiveClosure(beats: boolean[][]): {
  closure: boolean[][];
  eliminated: boolean[];
} {
  const n = 25;
  const closure = beats.map((row) => [...row]);
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (!closure[i][k]) continue;
      for (let j = 0; j < n; j++) {
        if (closure[k][j]) closure[i][j] = true;
      }
    }
  }
  // A horse is strictly eliminated from Top 3 if at least 3 distinct horses are proven faster than it
  const eliminated = Array.from({ length: n }, (_, h) => {
    let fasterCount = 0;
    for (let other = 0; other < n; other++) {
      if (other !== h && closure[other][h]) fasterCount++;
    }
    return fasterCount >= 3;
  });
  return { closure, eliminated };
}

export function runHorseRace(
  state: TwentyFiveHorsesState,
  participantIds: number[]
): { state: TwentyFiveHorsesState; race?: RaceResult; error?: string } {
  const unique = Array.from(new Set(participantIds));
  if (unique.length < 2 || unique.length > 5) {
    return { state, error: 'Select between 2 and 5 horses for a track race.' };
  }
  if (unique.some((id) => id < 0 || id >= 25)) {
    return { state, error: 'Invalid horse ID.' };
  }

  const order = [...unique].sort(
    (a, b) => state.horses[b].trueSpeed - state.horses[a].trueSpeed
  );

  const nextBeats = state.beats.map((r) => [...r]);
  for (let i = 0; i < order.length; i++) {
    for (let j = i + 1; j < order.length; j++) {
      nextBeats[order[i]][order[j]] = true;
    }
  }

  const { closure, eliminated } = recomputeTransitiveClosure(nextBeats);
  const race: RaceResult = {
    raceNumber: state.races.length + 1,
    participants: unique,
    order,
  };

  return {
    state: {
      ...state,
      races: [...state.races, race],
      beats: closure,
      eliminated,
    },
    race,
  };
}

export function getTrueTopThree(state: TwentyFiveHorsesState): number[] {
  return [...state.horses]
    .sort((a, b) => b.trueSpeed - a.trueSpeed)
    .slice(0, 3)
    .map((h) => h.id);
}

export function submitTopThreeHorses(
  state: TwentyFiveHorsesState,
  guessTop3: number[]
): { state: TwentyFiveHorsesState; error?: string } {
  if (guessTop3.length !== 3 || new Set(guessTop3).size !== 3) {
    return { state, error: 'Select 3 distinct horses for 1st, 2nd, and 3rd place.' };
  }
  const actual = getTrueTopThree(state);
  const solved =
    guessTop3[0] === actual[0] && guessTop3[1] === actual[1] && guessTop3[2] === actual[2];

  return {
    state: {
      ...state,
      submittedTop3: guessTop3,
      solved,
    },
  };
}
