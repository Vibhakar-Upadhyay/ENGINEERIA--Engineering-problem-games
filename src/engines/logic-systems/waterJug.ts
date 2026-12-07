export type JugOpType =
  | 'fillA'
  | 'fillB'
  | 'emptyA'
  | 'emptyB'
  | 'pourAtoB'
  | 'pourBtoA';

export interface WaterJugState {
  capA: number;
  capB: number;
  target: number;
  a: number;
  b: number;
  moves: number;
  solved: boolean;
  optimalSteps: number | null;
}

export interface JugTransitionStep {
  op: JugOpType;
  label: string;
  a: number;
  b: number;
}

export function gcd(x: number, y: number): number {
  let a = Math.abs(x);
  let b = Math.abs(y);
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

export function isWaterJugSolvable(capA: number, capB: number, target: number): boolean {
  if (target < 0 || target > Math.max(capA, capB)) return false;
  if (target === 0) return true;
  const g = gcd(capA, capB);
  return g > 0 && target % g === 0;
}

export function applyRawJugOp(
  a: number,
  b: number,
  capA: number,
  capB: number,
  op: JugOpType
): { a: number; b: number; label: string } {
  switch (op) {
    case 'fillA':
      return { a: capA, b, label: `Fill ${capA}L Jug A` };
    case 'fillB':
      return { a, b: capB, label: `Fill ${capB}L Jug B` };
    case 'emptyA':
      return { a: 0, b, label: `Empty ${capA}L Jug A` };
    case 'emptyB':
      return { a, b: 0, label: `Empty ${capB}L Jug B` };
    case 'pourAtoB': {
      const amount = Math.min(a, capB - b);
      return { a: a - amount, b: b + amount, label: `Pour ${amount}L from A → B` };
    }
    case 'pourBtoA': {
      const amount = Math.min(b, capA - a);
      return { a: a + amount, b: b - amount, label: `Pour ${amount}L from B → A` };
    }
  }
}

export function solveWaterJugBFS(
  capA: number,
  capB: number,
  target: number
): JugTransitionStep[] | null {
  if (!isWaterJugSolvable(capA, capB, target)) return null;
  if (target === 0) return [];

  const ops: JugOpType[] = ['fillA', 'fillB', 'emptyA', 'emptyB', 'pourAtoB', 'pourBtoA'];
  const key = (a: number, b: number) => `${a},${b}`;
  const visited = new Set<string>([key(0, 0)]);
  const queue: { a: number; b: number; path: JugTransitionStep[] }[] = [
    { a: 0, b: 0, path: [] },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const op of ops) {
      const next = applyRawJugOp(cur.a, cur.b, capA, capB, op);
      if (next.a === cur.a && next.b === cur.b) continue;
      const k = key(next.a, next.b);
      if (visited.has(k)) continue;
      visited.add(k);
      const nextPath = [...cur.path, { op, label: next.label, a: next.a, b: next.b }];
      if (next.a === target || next.b === target) {
        return nextPath;
      }
      queue.push({ a: next.a, b: next.b, path: nextPath });
    }
  }

  return null;
}

export function createWaterJugState(capA = 3, capB = 5, target = 4): WaterJugState {
  const cleanA = Math.max(1, Math.min(20, Math.round(capA)));
  const cleanB = Math.max(1, Math.min(20, Math.round(capB)));
  const cleanT = Math.max(1, Math.min(Math.max(cleanA, cleanB), Math.round(target)));
  const optimal = solveWaterJugBFS(cleanA, cleanB, cleanT);

  return {
    capA: cleanA,
    capB: cleanB,
    target: cleanT,
    a: 0,
    b: 0,
    moves: 0,
    solved: false,
    optimalSteps: optimal ? optimal.length : null,
  };
}

export function executeJugOperation(
  state: WaterJugState,
  op: JugOpType
): { state: WaterJugState; label: string; error?: string } {
  const next = applyRawJugOp(state.a, state.b, state.capA, state.capB, op);
  if (next.a === state.a && next.b === state.b) {
    return {
      state,
      label: next.label,
      error: 'Operation has no effect on current jug levels.',
    };
  }
  const solved = next.a === state.target || next.b === state.target;
  return {
    state: {
      ...state,
      a: next.a,
      b: next.b,
      moves: state.moves + 1,
      solved,
    },
    label: next.label,
  };
}
