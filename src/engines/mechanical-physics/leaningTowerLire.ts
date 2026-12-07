export interface LireBlock {
  id: number;
  /** Left-edge x coordinate in units of block length L (table edge is at x = 1.0, table supports x <= 1.0) */
  leftX: number;
}

export interface LireStabilityReport {
  stable: boolean;
  maxOverhangL: number;
  harmonicLimitL: number;
  firstFailingBlockIndex: number | null;
  cumulativeComs: { blockIndex: number; comX: number; supportMin: number; supportMax: number; ok: boolean }[];
}

export function harmonicMaxOverhang(nBlocks: number): number {
  let sum = 0;
  for (let k = 1; k <= nBlocks; k++) {
    sum += 1 / (2 * k);
  }
  return sum;
}

/**
 * Generates optimal harmonic-series block leftX positions (table occupies x <= 1.0).
 */
export function buildOptimalHarmonicStack(nBlocks: number): LireBlock[] {
  const blocks: LireBlock[] = [];
  // Top-down overhang steps: block N (top) overhangs block N-1 by 1/2, ..., block 1 overhangs table (edge=1.0) by 1/(2N)
  let edge = 1.0;
  for (let k = nBlocks; k >= 1; k--) {
    const step = 1 / (2 * k);
    const leftX = edge + step - 1.0; // right edge at edge + step
    blocks.push({ id: nBlocks - k + 1, leftX });
    edge = leftX + 1.0;
  }
  return blocks;
}

/**
 * Evaluates static equilibrium from TOP block down to table edge (x <= 1.0).
 * blocks[0] is bottom-most resting on table; blocks[n-1] is top-most.
 */
export function evaluateLireStability(blocks: LireBlock[]): LireStabilityReport {
  const n = blocks.length;
  if (n === 0) {
    return {
      stable: true,
      maxOverhangL: 0,
      harmonicLimitL: 0,
      firstFailingBlockIndex: null,
      cumulativeComs: [],
    };
  }

  const cumulativeComs: LireStabilityReport['cumulativeComs'] = [];
  let firstFail: number | null = null;
  let sumCom = 0;
  let count = 0;

  // Iterate top-down: index i from n-1 down to 0
  for (let i = n - 1; i >= 0; i--) {
    const center = blocks[i].leftX + 0.5;
    sumCom += center;
    count += 1;
    const comX = sumCom / count;

    // Support underneath block i is block i-1 (or table [-Infinity, 1.0] if i === 0)
    const supportMin = i === 0 ? -Infinity : blocks[i - 1].leftX;
    const supportMax = i === 0 ? 1.0 : blocks[i - 1].leftX + 1.0;
    const ok = comX >= supportMin - 1e-6 && comX <= supportMax + 1e-6;

    if (!ok && firstFail === null) {
      firstFail = i;
    }
    cumulativeComs.unshift({ blockIndex: i, comX, supportMin, supportMax, ok });
  }

  const maxRight = Math.max(...blocks.map((b) => b.leftX + 1.0));
  const maxOverhangL = Math.max(0, maxRight - 1.0);

  return {
    stable: firstFail === null,
    maxOverhangL,
    harmonicLimitL: harmonicMaxOverhang(n),
    firstFailingBlockIndex: firstFail,
    cumulativeComs,
  };
}
