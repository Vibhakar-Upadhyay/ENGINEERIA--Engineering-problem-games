export interface SampleProgram {
  id: string;
  title: string;
  code: string[];
  expectedBehavior: 'halts' | 'loops';
  description: string;
  initialState: Record<string, number>;
  stepLimit: number;
  execute: (maxSteps: number) => {
    halted: boolean;
    steps: number;
    trace: string[];
  };
}

export const HALTING_SAMPLE_PROGRAMS: SampleProgram[] = [
  {
    id: 'countdown',
    title: 'Bounded Countdown',
    code: ['x = 5', 'while x > 0:', '  x = x - 1', 'return x'],
    expectedBehavior: 'halts',
    description: 'Decrements positive integer x by 1 each iteration until 0.',
    initialState: { x: 5 },
    stepLimit: 20,
    execute: (maxSteps) => {
      let x = 5;
      const trace = [`init x = ${x}`];
      let steps = 0;
      while (x > 0 && steps < maxSteps) {
        x -= 1;
        steps++;
        trace.push(`step ${steps}: x = ${x}`);
      }
      return { halted: x === 0, steps, trace };
    },
  },
  {
    id: 'parity-skip',
    title: 'Odd-Step Trap',
    code: ['x = 5', 'while x != 0:', '  x = x - 2', 'return x'],
    expectedBehavior: 'loops',
    description: 'Starts odd (5) and subtracts 2 each step — skips 0 into negative integers forever!',
    initialState: { x: 5 },
    stepLimit: 18,
    execute: (maxSteps) => {
      let x = 5;
      const trace = [`init x = ${x}`];
      let steps = 0;
      while (x !== 0 && steps < maxSteps) {
        x -= 2;
        steps++;
        trace.push(`step ${steps}: x = ${x}`);
      }
      return { halted: x === 0, steps, trace };
    },
  },
  {
    id: 'collatz-27',
    title: 'Collatz (n = 27)',
    code: [
      'n = 27',
      'while n != 1:',
      '  n = (n % 2 == 0) ? n/2 : 3n + 1',
      'return 1',
    ],
    expectedBehavior: 'halts',
    description:
      'For n = 27 it spikes up to 9,232 before halting at step 111. For arbitrary n, halting remains an open mathematical conjecture!',
    initialState: { n: 27 },
    stepLimit: 120,
    execute: (maxSteps) => {
      let n = 27;
      const trace = [`init n = ${n}`];
      let steps = 0;
      while (n !== 1 && steps < maxSteps) {
        n = n % 2 === 0 ? n / 2 : 3 * n + 1;
        steps++;
        if (steps <= 12 || n === 1 || steps % 15 === 0) {
          trace.push(`step ${steps}: n = ${n}`);
        }
      }
      return { halted: n === 1, steps, trace };
    },
  },
  {
    id: 'ping-pong',
    title: 'Symmetric Cycle (2-State Loop)',
    code: ['a = 1; b = 2', 'while a != b:', '  swap(a, b)', 'return a'],
    expectedBehavior: 'loops',
    description: 'Visits only 2 distinct states forever; never reaches a == b.',
    initialState: { a: 1, b: 2 },
    stepLimit: 14,
    execute: (maxSteps) => {
      let a = 1;
      let b = 2;
      const trace = [`init a=${a}, b=${b}`];
      let steps = 0;
      while (a !== b && steps < maxSteps) {
        [a, b] = [b, a];
        steps++;
        trace.push(`step ${steps}: a=${a}, b=${b}`);
      }
      return { halted: a === b, steps, trace };
    },
  },
];

export function evaluateDiagonalParadox(hypotheticalPrediction: 'halts' | 'loops'): {
  oracleSays: 'halts' | 'loops';
  actualDBehavior: 'halts' | 'loops';
  contradiction: boolean;
  explanation: string;
} {
  const actualDBehavior = hypotheticalPrediction === 'halts' ? 'loops' : 'halts';
  return {
    oracleSays: hypotheticalPrediction,
    actualDBehavior,
    contradiction: true,
    explanation:
      hypotheticalPrediction === 'halts'
        ? 'Oracle H(D, D) predicted HALTS → Paradox machine D enters its infinite loop branch → D(D) LOOPS FOREVER. H was wrong!'
        : 'Oracle H(D, D) predicted LOOPS → Paradox machine D takes the return branch → D(D) HALTS IMMEDIATELY. H was wrong!',
  };
}
