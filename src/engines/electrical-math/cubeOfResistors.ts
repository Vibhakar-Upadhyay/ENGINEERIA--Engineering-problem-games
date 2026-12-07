import { solveLinearSystemGaussian } from './infiniteResistorGrid.ts';

export type CubeTerminalConfig = 'body-diagonal' | 'face-diagonal' | 'adjacent-edge';

/**
 * 8 vertices of a unit cube indexed by 3-bit coordinates (x, y, z) in {0, 1}:
 * 0:(0,0,0), 1:(1,0,0), 2:(0,1,0), 3:(1,1,0), 4:(0,0,1), 5:(1,0,1), 6:(0,1,1), 7:(1,1,1)
 */
export const CUBE_VERTICES: [number, number, number][] = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
];

export const CUBE_EDGES: [number, number][] = (() => {
  const edges: [number, number][] = [];
  for (let u = 0; u < 8; u++) {
    for (let v = u + 1; v < 8; v++) {
      const xor = u ^ v;
      if (xor === 1 || xor === 2 || xor === 4) edges.push([u, v]);
    }
  }
  return edges;
})();

export interface CubeSolveResult {
  config: CubeTerminalConfig;
  terminalA: number;
  terminalB: number;
  resistorOhms: number;
  equivalentResistance: number;
  exactFractionLabel: string;
  voltages: number[]; // normalized for 1A input, B=0V
  edgeCurrents: { u: number; v: number; currentAmps: number }[];
}

export function getTerminalsForConfig(config: CubeTerminalConfig): {
  a: number;
  b: number;
  fractionLabel: string;
} {
  switch (config) {
    case 'body-diagonal':
      return { a: 0, b: 7, fractionLabel: '5R / 6' };
    case 'face-diagonal':
      return { a: 0, b: 3, fractionLabel: '3R / 4' };
    case 'adjacent-edge':
      return { a: 0, b: 1, fractionLabel: '7R / 12' };
  }
}

export function solveResistorCube(
  config: CubeTerminalConfig,
  resistorOhms = 1
): CubeSolveResult {
  const R = Math.max(0.1, resistorOhms);
  const g = 1 / R;
  const { a, b, fractionLabel } = getTerminalsForConfig(config);

  const mapIdx = (u: number) => (u < b ? u : u - 1);
  const G: number[][] = Array.from({ length: 7 }, () => Array(7).fill(0));
  const I = Array(7).fill(0);

  for (const [u, v] of CUBE_EDGES) {
    if (u !== b) G[mapIdx(u)][mapIdx(u)] += g;
    if (v !== b) G[mapIdx(v)][mapIdx(v)] += g;
    if (u !== b && v !== b) {
      G[mapIdx(u)][mapIdx(v)] -= g;
      G[mapIdx(v)][mapIdx(u)] -= g;
    }
  }

  I[mapIdx(a)] = 1.0; // +1 A injected at terminal A

  const vRed = solveLinearSystemGaussian(G, I);
  const voltages = Array(8).fill(0);
  for (let u = 0; u < 8; u++) {
    if (u !== b) voltages[u] = vRed[mapIdx(u)];
  }

  const edgeCurrents = CUBE_EDGES.map(([u, v]) => ({
    u,
    v,
    currentAmps: (voltages[u] - voltages[v]) / R,
  }));

  return {
    config,
    terminalA: a,
    terminalB: b,
    resistorOhms: R,
    equivalentResistance: voltages[a],
    exactFractionLabel: fractionLabel,
    voltages,
    edgeCurrents,
  };
}
