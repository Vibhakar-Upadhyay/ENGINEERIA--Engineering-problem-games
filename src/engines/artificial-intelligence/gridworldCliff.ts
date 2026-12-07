export type GridAction = 0 | 1 | 2 | 3; // 0:Up, 1:Right, 2:Down, 3:Left

export const GRID_ROWS = 4;
export const GRID_COLS = 12;
export const START_POS = { r: 3, c: 0 };
export const GOAL_POS = { r: 3, c: 11 };

export function isCliffCell(r: number, c: number): boolean {
  return r === 3 && c >= 1 && c <= 10;
}

export function stepCliffEnvironment(
  r: number,
  c: number,
  action: GridAction
): { nextR: number; nextC: number; reward: number; done: boolean; fellOffCliff: boolean } {
  let nr = r;
  let nc = c;
  if (action === 0) nr = Math.max(0, r - 1);
  if (action === 1) nc = Math.min(GRID_COLS - 1, c + 1);
  if (action === 2) nr = Math.min(GRID_ROWS - 1, r + 1);
  if (action === 3) nc = Math.max(0, c - 1);

  if (isCliffCell(nr, nc)) {
    return {
      nextR: START_POS.r,
      nextC: START_POS.c,
      reward: -100,
      done: false,
      fellOffCliff: true,
    };
  }
  const done = nr === GOAL_POS.r && nc === GOAL_POS.c;
  return {
    nextR: nr,
    nextC: nc,
    reward: -1,
    done,
    fellOffCliff: false,
  };
}

function createQTable(): number[][][] {
  return Array.from({ length: GRID_ROWS }, () =>
    Array.from({ length: GRID_COLS }, () => [0, 0, 0, 0])
  );
}

function chooseEpsilonGreedy(
  qVals: number[],
  epsilon: number,
  rng: () => number
): GridAction {
  if (rng() < epsilon) {
    return Math.floor(rng() * 4) as GridAction;
  }
  let bestVal = -Infinity;
  let bestActions: GridAction[] = [];
  for (let a = 0; a < 4; a++) {
    if (qVals[a] > bestVal + 1e-9) {
      bestVal = qVals[a];
      bestActions = [a as GridAction];
    } else if (Math.abs(qVals[a] - bestVal) <= 1e-9) {
      bestActions.push(a as GridAction);
    }
  }
  return bestActions[Math.floor(rng() * bestActions.length)];
}

export interface RLTrainingResult {
  algorithm: 'SARSA' | 'Q-Learning';
  qTable: number[][][];
  greedyPolicy: GridAction[][];
  greedyPath: [number, number][];
  meanEpisodeReturnLast50: number;
  cliffFallsTotal: number;
}

export function extractGreedyPath(qTable: number[][][]): {
  greedyPolicy: GridAction[][];
  greedyPath: [number, number][];
} {
  const greedyPolicy = Array.from({ length: GRID_ROWS }, (_, r) =>
    Array.from({ length: GRID_COLS }, (_, c) => {
      let bestA: GridAction = 0;
      let bestV = -Infinity;
      for (let a = 0; a < 4; a++) {
        if (qTable[r][c][a] > bestV) {
          bestV = qTable[r][c][a];
          bestA = a as GridAction;
        }
      }
      return bestA;
    })
  );

  const greedyPath: [number, number][] = [[START_POS.r, START_POS.c]];
  let r = START_POS.r;
  let c = START_POS.c;
  for (let step = 0; step < 40; step++) {
    if (r === GOAL_POS.r && c === GOAL_POS.c) break;
    const act = greedyPolicy[r][c];
    const res = stepCliffEnvironment(r, c, act);
    r = res.nextR;
    c = res.nextC;
    greedyPath.push([r, c]);
    if (res.fellOffCliff) break;
  }

  return { greedyPolicy, greedyPath };
}

export function trainCliffAgent(
  algorithm: 'SARSA' | 'Q-Learning',
  episodes = 350,
  epsilon = 0.1,
  alpha = 0.25,
  gamma = 0.99,
  seed = 42
): RLTrainingResult {
  let s = seed;
  const rng = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  const q = createQTable();
  const returns: number[] = [];
  let cliffFallsTotal = 0;

  for (let ep = 0; ep < episodes; ep++) {
    let r = START_POS.r;
    let c = START_POS.c;
    let action = chooseEpsilonGreedy(q[r][c], epsilon, rng);
    let epReturn = 0;

    for (let step = 0; step < 150; step++) {
      const res = stepCliffEnvironment(r, c, action);
      epReturn += res.reward;
      if (res.fellOffCliff) cliffFallsTotal++;

      const nextAction = chooseEpsilonGreedy(q[res.nextR][res.nextC], epsilon, rng);

      if (algorithm === 'SARSA') {
        const target = res.done ? res.reward : res.reward + gamma * q[res.nextR][res.nextC][nextAction];
        q[r][c][action] += alpha * (target - q[r][c][action]);
      } else {
        const maxNextQ = Math.max(...q[res.nextR][res.nextC]);
        const target = res.done ? res.reward : res.reward + gamma * maxNextQ;
        q[r][c][action] += alpha * (target - q[r][c][action]);
      }

      r = res.nextR;
      c = res.nextC;
      action = nextAction;
      if (res.done) break;
    }

    returns.push(epReturn);
  }

  const tail = returns.slice(-50);
  const meanEpisodeReturnLast50 =
    tail.reduce((acc, v) => acc + v, 0) / Math.max(1, tail.length);
  const { greedyPolicy, greedyPath } = extractGreedyPath(q);

  return {
    algorithm,
    qTable: q,
    greedyPolicy,
    greedyPath,
    meanEpisodeReturnLast50,
    cliffFallsTotal,
  };
}
