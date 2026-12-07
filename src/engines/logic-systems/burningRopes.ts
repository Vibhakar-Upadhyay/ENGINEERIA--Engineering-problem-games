export interface RopeSegment {
  /** Spatial length fraction [0..1] summing to 1 */
  lengthFraction: number;
  /** Exact minutes required for ONE flame front to burn across this segment */
  burnMinutes: number;
}

export interface RopeModel {
  id: 'A' | 'B';
  name: string;
  segments: RopeSegment[];
  /** Cumulative burn-minutes from left end in [0, 60] consumed by left flame */
  leftBurnedMinutes: number;
  /** Cumulative burn-minutes from right end in [0, 60] consumed by right flame */
  rightBurnedMinutes: number;
  leftLit: boolean;
  rightLit: boolean;
  finished: boolean;
  finishedAtMinute: number | null;
}

export interface BurningRopesState {
  ropes: { A: RopeModel; B: RopeModel };
  elapsedMinutes: number;
  targetMinutes: number;
  stopped: boolean;
  solved: boolean;
}

/**
 * Non-uniform density profiles whose segment burn times ALWAYS sum to exactly 60 minutes,
 * while geometric fractions do NOT match time fractions (never uniform burn speed).
 */
const PROFILE_A: RopeSegment[] = [
  { lengthFraction: 0.25, burnMinutes: 6 },
  { lengthFraction: 0.25, burnMinutes: 24 },
  { lengthFraction: 0.25, burnMinutes: 9 },
  { lengthFraction: 0.25, burnMinutes: 21 },
];

const PROFILE_B: RopeSegment[] = [
  { lengthFraction: 0.2, burnMinutes: 26 },
  { lengthFraction: 0.3, burnMinutes: 8 },
  { lengthFraction: 0.3, burnMinutes: 20 },
  { lengthFraction: 0.2, burnMinutes: 6 },
];

export function createRopeModel(id: 'A' | 'B', segments: RopeSegment[]): RopeModel {
  return {
    id,
    name: id === 'A' ? 'Rope Alpha' : 'Rope Beta',
    segments,
    leftBurnedMinutes: 0,
    rightBurnedMinutes: 0,
    leftLit: false,
    rightLit: false,
    finished: false,
    finishedAtMinute: null,
  };
}

export function createBurningRopesState(targetMinutes = 45): BurningRopesState {
  return {
    ropes: {
      A: createRopeModel('A', PROFILE_A),
      B: createRopeModel('B', PROFILE_B),
    },
    elapsedMinutes: 0,
    targetMinutes,
    stopped: false,
    solved: false,
  };
}

/**
 * Converts burned minutes (in [0, 60]) measured from left or right into spatial fraction [0, 1].
 */
export function burnMinutesToSpatialFraction(
  segments: RopeSegment[],
  burnedMinutes: number,
  fromSide: 'left' | 'right'
): number {
  const ordered = fromSide === 'left' ? segments : [...segments].reverse();
  let remainingMin = Math.max(0, Math.min(60, burnedMinutes));
  let spatial = 0;

  for (const seg of ordered) {
    if (remainingMin <= 0) break;
    if (remainingMin >= seg.burnMinutes) {
      spatial += seg.lengthFraction;
      remainingMin -= seg.burnMinutes;
    } else {
      spatial += seg.lengthFraction * (remainingMin / seg.burnMinutes);
      remainingMin = 0;
    }
  }
  return spatial;
}

export function getRemainingBurnCapacityMinutes(rope: RopeModel): number {
  return Math.max(0, 60 - (rope.leftBurnedMinutes + rope.rightBurnedMinutes));
}

export function getTimeToFinish(rope: RopeModel): number {
  if (rope.finished) return Infinity;
  const activeFronts = (rope.leftLit ? 1 : 0) + (rope.rightLit ? 1 : 0);
  if (activeFronts === 0) return Infinity;
  return getRemainingBurnCapacityMinutes(rope) / activeFronts;
}

export function igniteRopeEnd(
  state: BurningRopesState,
  ropeId: 'A' | 'B',
  end: 'left' | 'right'
): BurningRopesState {
  if (state.stopped) return state;
  const rope = state.ropes[ropeId];
  if (rope.finished) return state;

  const updated: RopeModel = {
    ...rope,
    leftLit: end === 'left' ? true : rope.leftLit,
    rightLit: end === 'right' ? true : rope.rightLit,
  };

  return {
    ...state,
    ropes: { ...state.ropes, [ropeId]: updated },
  };
}

function advanceRope(rope: RopeModel, dt: number, newElapsed: number): RopeModel {
  if (rope.finished) return rope;
  const fronts = (rope.leftLit ? 1 : 0) + (rope.rightLit ? 1 : 0);
  if (fronts === 0) return rope;

  const rem = getRemainingBurnCapacityMinutes(rope);
  const timeNeeded = rem / fronts;

  if (dt >= timeNeeded - 1e-9) {
    const frac = timeNeeded;
    const nextLeft = rope.leftBurnedMinutes + (rope.leftLit ? frac : 0);
    const nextRight = rope.rightBurnedMinutes + (rope.rightLit ? frac : 0);
    return {
      ...rope,
      leftBurnedMinutes: nextLeft,
      rightBurnedMinutes: nextRight,
      finished: true,
      finishedAtMinute: newElapsed - (dt - timeNeeded),
    };
  }

  return {
    ...rope,
    leftBurnedMinutes: rope.leftBurnedMinutes + (rope.leftLit ? dt : 0),
    rightBurnedMinutes: rope.rightBurnedMinutes + (rope.rightLit ? dt : 0),
  };
}

export function stepBurningRopes(state: BurningRopesState, dtMinutes: number): BurningRopesState {
  if (state.stopped || dtMinutes <= 0) return state;
  const tA = getTimeToFinish(state.ropes.A);
  const tB = getTimeToFinish(state.ropes.B);
  const nextEvent = Math.min(tA, tB);
  if (!Number.isFinite(nextEvent)) return state;

  const step = Math.min(dtMinutes, nextEvent);
  const nextElapsed = Math.round((state.elapsedMinutes + step) * 1000) / 1000;

  return {
    ...state,
    elapsedMinutes: nextElapsed,
    ropes: {
      A: advanceRope(state.ropes.A, step, nextElapsed),
      B: advanceRope(state.ropes.B, step, nextElapsed),
    },
  };
}

export function jumpToNextRopeEvent(state: BurningRopesState): BurningRopesState {
  const tA = getTimeToFinish(state.ropes.A);
  const tB = getTimeToFinish(state.ropes.B);
  const next = Math.min(tA, tB);
  if (!Number.isFinite(next) || next <= 0) return state;
  return stepBurningRopes(state, next);
}

export function stopRopeTimer(state: BurningRopesState): BurningRopesState {
  const solved = Math.abs(state.elapsedMinutes - state.targetMinutes) < 0.01;
  return {
    ...state,
    stopped: true,
    solved,
  };
}
