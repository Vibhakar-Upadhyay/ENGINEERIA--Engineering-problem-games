export interface GridSolveResult {
  gridSize: number;
  resistorOhms: number;
  nodeA: number;
  nodeB: number;
  voltages: number[]; // length N*N (nodeB grounded at 0V)
  equivalentResistance: number;
  infiniteAdjacentLimit: number;
  edges: { u: number; v: number; currentAmps: number }[];
}

export function solveLinearSystemGaussian(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const diag = M[col][col];
    if (Math.abs(diag) < 1e-12) continue;

    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }

  return M.map((row) => row[n]);
}

/**
 * Exact Kirchhoff nodal analysis (G·V = I) on a finite N x N square resistor grid.
 * Injects +1 A at nodeA and sets nodeB = 0 V reference, so R_eq = V[nodeA].
 */
export function solveResistorGrid(
  gridSize: number,
  resistorOhms = 1,
  nodeA?: number,
  nodeB?: number
): GridSolveResult {
  const N = Math.max(2, Math.min(11, Math.round(gridSize)));
  const R = Math.max(0.1, resistorOhms);
  const g = 1 / R;
  const numNodes = N * N;

  const midR = Math.floor(N / 2);
  const midC = Math.floor((N - 1) / 2);
  const a = nodeA !== undefined ? nodeA : midR * N + midC;
  const b = nodeB !== undefined ? nodeB : midR * N + Math.min(N - 1, midC + 1);

  const edgesRaw: [number, number][] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const idx = r * N + c;
      if (c + 1 < N) edgesRaw.push([idx, r * N + (c + 1)]);
      if (r + 1 < N) edgesRaw.push([idx, (r + 1) * N + c]);
    }
  }

  // Build reduced KCL matrix excluding reference node b (grounded at 0V)
  const mapIdx = (u: number) => (u < b ? u : u - 1);
  const dim = numNodes - 1;
  const G: number[][] = Array.from({ length: dim }, () => Array(dim).fill(0));
  const I = Array(dim).fill(0);

  for (const [u, v] of edgesRaw) {
    if (u !== b) G[mapIdx(u)][mapIdx(u)] += g;
    if (v !== b) G[mapIdx(v)][mapIdx(v)] += g;
    if (u !== b && v !== b) {
      G[mapIdx(u)][mapIdx(v)] -= g;
      G[mapIdx(v)][mapIdx(u)] -= g;
    }
  }

  if (a !== b) {
    I[mapIdx(a)] = 1.0; // +1 A injected at A, -1 A leaves grounded B
  }

  const reducedV = solveLinearSystemGaussian(G, I);
  const voltages = Array(numNodes).fill(0);
  for (let u = 0; u < numNodes; u++) {
    if (u !== b) voltages[u] = reducedV[mapIdx(u)];
  }

  const edges = edgesRaw.map(([u, v]) => ({
    u,
    v,
    currentAmps: (voltages[u] - voltages[v]) / R,
  }));

  return {
    gridSize: N,
    resistorOhms: R,
    nodeA: a,
    nodeB: b,
    voltages,
    equivalentResistance: voltages[a] - voltages[b],
    infiniteAdjacentLimit: R / 2,
    edges,
  };
}
