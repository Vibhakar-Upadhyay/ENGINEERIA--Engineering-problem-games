export type PhilosopherStatus = 'thinking' | 'waiting' | 'eating' | 'blocked';
export type AllocationStrategy = 'naive' | 'hierarchy' | 'arbitrator';

export interface Philosopher {
  id: number;
  name: string;
  status: PhilosopherStatus;
  hasLeftFork: boolean;
  hasRightFork: boolean;
  eatCount: number;
  waitTicks: number;
}

export interface DiningState {
  strategy: AllocationStrategy;
  philosophers: Philosopher[];
  forksOwner: (number | null)[]; // length 5
  tick: number;
  deadlocked: boolean;
  /** Number of consecutive ticks with zero state change while all waiting */
  stallTicks: number;
}

const NAMES = ['P0 (Dijkstra)', 'P1 (Hoare)', 'P2 (Lamport)', 'P3 (Liskov)', 'P4 (Turing)'];

export function createDiningState(strategy: AllocationStrategy = 'naive'): DiningState {
  return {
    strategy,
    philosophers: NAMES.map((name, id) => ({
      id,
      name,
      status: 'thinking',
      hasLeftFork: false,
      hasRightFork: false,
      eatCount: 0,
      waitTicks: 0,
    })),
    forksOwner: [null, null, null, null, null],
    tick: 0,
    deadlocked: false,
    stallTicks: 0,
  };
}

export function stepDiningSimulation(
  state: DiningState,
  simultaneousHungry = false
): DiningState {
  if (state.deadlocked) return state;

  const forks = [...state.forksOwner];
  const phils = state.philosophers.map((p) => ({ ...p }));
  let progressMade = false;

  // Release forks from philosophers who ate on previous tick
  for (const p of phils) {
    if (p.status === 'eating') {
      const leftIdx = p.id;
      const rightIdx = (p.id + 1) % 5;
      forks[leftIdx] = null;
      forks[rightIdx] = null;
      p.hasLeftFork = false;
      p.hasRightFork = false;
      p.status = 'thinking';
      progressMade = true;
    }
  }

  // Thinking philosophers become hungry/waiting
  for (const p of phils) {
    if (p.status === 'thinking') {
      if (simultaneousHungry || (state.tick + p.id) % 2 === 0) {
        p.status = 'waiting';
        progressMade = true;
      }
    }
  }

  // Arbitrator active eating cap (max 4 waiting/holding)
  const holdersOrEaters = () =>
    phils.filter((p) => p.hasLeftFork || p.hasRightFork || p.status === 'eating').length;

  for (const p of phils) {
    if (p.status !== 'waiting' && p.status !== 'blocked') continue;
    const leftIdx = p.id;
    const rightIdx = (p.id + 1) % 5;

    if (state.strategy === 'arbitrator') {
      if (forks[leftIdx] === null && forks[rightIdx] === null && holdersOrEaters() < 4) {
        forks[leftIdx] = p.id;
        forks[rightIdx] = p.id;
        p.hasLeftFork = true;
        p.hasRightFork = true;
        p.status = 'eating';
        p.eatCount += 1;
        p.waitTicks = 0;
        progressMade = true;
      } else {
        p.status = 'blocked';
        p.waitTicks += 1;
      }
    } else {
      // Ordered fork acquisition: naive = always left then right; hierarchy = min(left,right) then max(left,right)
      const firstIdx =
        state.strategy === 'hierarchy' ? Math.min(leftIdx, rightIdx) : leftIdx;
      const secondIdx =
        state.strategy === 'hierarchy' ? Math.max(leftIdx, rightIdx) : rightIdx;

      const hasFirst = firstIdx === leftIdx ? p.hasLeftFork : p.hasRightFork;
      const hasSecond = secondIdx === leftIdx ? p.hasLeftFork : p.hasRightFork;

      if (!hasFirst) {
        if (forks[firstIdx] === null) {
          forks[firstIdx] = p.id;
          if (firstIdx === leftIdx) p.hasLeftFork = true;
          else p.hasRightFork = true;
          progressMade = true;
          p.status = 'waiting';
        } else {
          p.status = 'blocked';
          p.waitTicks += 1;
        }
      } else if (!hasSecond) {
        if (forks[secondIdx] === null) {
          forks[secondIdx] = p.id;
          if (secondIdx === leftIdx) p.hasLeftFork = true;
          else p.hasRightFork = true;
          p.status = 'eating';
          p.eatCount += 1;
          p.waitTicks = 0;
          progressMade = true;
        } else {
          p.status = 'blocked';
          p.waitTicks += 1;
        }
      }
    }
  }

  const allBlockedWithOneFork = phils.every(
    (p) => p.status === 'blocked' && (p.hasLeftFork || p.hasRightFork) && !(p.hasLeftFork && p.hasRightFork)
  );
  const deadlocked = allBlockedWithOneFork && !progressMade;

  return {
    ...state,
    philosophers: phils,
    forksOwner: forks,
    tick: state.tick + 1,
    deadlocked,
    stallTicks: progressMade ? 0 : state.stallTicks + 1,
  };
}
