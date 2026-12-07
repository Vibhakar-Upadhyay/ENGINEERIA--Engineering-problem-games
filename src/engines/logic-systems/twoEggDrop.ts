export interface EggDropRecord {
  floor: number;
  broke: boolean;
  attempt: number;
}

export interface EggDropState {
  floors: number;
  eggsRemaining: number;
  maxEggs: number;
  thresholdFloor: number; // Highest safe floor (0..floors)
  knownSafeMax: number;
  knownBreakMin: number; // floors + 1 initially
  history: EggDropRecord[];
  solved: boolean;
  failed: boolean;
  optimalWorstCase: number;
}

/**
 * Computes exact minimax worst-case drop count dp[eggs][floors] and optimal first drop floor.
 */
export function computeMinimaxDP(eggs: number, floors: number): {
  dp: number[][];
  firstFloor: number[][];
} {
  const dp: number[][] = Array.from({ length: eggs + 1 }, () => Array(floors + 1).fill(0));
  const firstFloor: number[][] = Array.from({ length: eggs + 1 }, () =>
    Array(floors + 1).fill(0)
  );

  for (let f = 1; f <= floors; f++) {
    dp[1][f] = f;
    firstFloor[1][f] = 1;
  }

  for (let e = 2; e <= eggs; e++) {
    for (let f = 1; f <= floors; f++) {
      let best = Infinity;
      let bestK = 1;
      for (let k = 1; k <= f; k++) {
        const worst = 1 + Math.max(dp[e - 1][k - 1], dp[e][f - k]);
        if (worst < best) {
          best = worst;
          bestK = k;
        }
      }
      dp[e][f] = best;
      firstFloor[e][f] = bestK;
    }
  }

  return { dp, firstFloor };
}

export function getOptimalTwoEggStepSequence(floors: number): number[] {
  const { dp } = computeMinimaxDP(2, floors);
  const d = dp[2][floors];
  const seq: number[] = [];
  let cur = 0;
  let step = d;
  while (cur < floors && step > 0) {
    cur = Math.min(floors, cur + step);
    seq.push(cur);
    step -= 1;
  }
  return seq;
}

export function createEggDropState(floors = 100, thresholdFloor?: number): EggDropState {
  const clampedFloors = Math.max(10, Math.min(200, Math.floor(floors)));
  const secret =
    thresholdFloor !== undefined
      ? Math.max(0, Math.min(clampedFloors, Math.floor(thresholdFloor)))
      : Math.floor(Math.random() * (clampedFloors + 1));
  const { dp } = computeMinimaxDP(2, clampedFloors);

  return {
    floors: clampedFloors,
    eggsRemaining: 2,
    maxEggs: 2,
    thresholdFloor: secret,
    knownSafeMax: 0,
    knownBreakMin: clampedFloors + 1,
    history: [],
    solved: false,
    failed: false,
    optimalWorstCase: dp[2][clampedFloors],
  };
}

export function dropEggAtFloor(
  state: EggDropState,
  floor: number
): { state: EggDropState; broke: boolean; error?: string } {
  if (state.solved || state.failed) {
    return { state, broke: false, error: 'Experiment already finished.' };
  }
  if (!Number.isInteger(floor) || floor < 1 || floor > state.floors) {
    return { state, broke: false, error: `Floor must be an integer between 1 and ${state.floors}.` };
  }
  if (state.eggsRemaining <= 0) {
    return { state, broke: false, error: 'No eggs remaining.' };
  }

  const broke = floor > state.thresholdFloor;
  const eggsRemaining = broke ? state.eggsRemaining - 1 : state.eggsRemaining;
  const knownSafeMax = broke ? state.knownSafeMax : Math.max(state.knownSafeMax, floor);
  const knownBreakMin = broke ? Math.min(state.knownBreakMin, floor) : state.knownBreakMin;
  const history = [
    ...state.history,
    { floor, broke, attempt: state.history.length + 1 },
  ];

  const solved = knownSafeMax + 1 === knownBreakMin;
  const failed = !solved && eggsRemaining === 0;

  return {
    state: {
      ...state,
      eggsRemaining,
      knownSafeMax,
      knownBreakMin,
      history,
      solved,
      failed,
    },
    broke,
  };
}
