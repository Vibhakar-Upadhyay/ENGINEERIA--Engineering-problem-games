export type RegionId = 'N' | 'S' | 'I' | 'E';

export interface BridgeEdge {
  id: string;
  label: string;
  u: RegionId;
  v: RegionId;
  active: boolean;
}

export const CLASSIC_BRIDGES: BridgeEdge[] = [
  { id: 'b1', label: 'N–I West', u: 'N', v: 'I', active: true },
  { id: 'b2', label: 'N–I East', u: 'N', v: 'I', active: true },
  { id: 'b3', label: 'S–I West', u: 'S', v: 'I', active: true },
  { id: 'b4', label: 'S–I East', u: 'S', v: 'I', active: true },
  { id: 'b5', label: 'I–E Center', u: 'I', v: 'E', active: true },
  { id: 'b6', label: 'N–E Upper', u: 'N', v: 'E', active: true },
  { id: 'b7', label: 'S–E Lower', u: 'S', v: 'E', active: true },
];

export function computeRegionDegrees(edges: BridgeEdge[]): Record<RegionId, number> {
  const deg: Record<RegionId, number> = { N: 0, S: 0, I: 0, E: 0 };
  for (const e of edges) {
    if (!e.active) continue;
    deg[e.u] += 1;
    deg[e.v] += 1;
  }
  return deg;
}

export function analyzeEulerianWalk(edges: BridgeEdge[]): {
  degrees: Record<RegionId, number>;
  oddCount: number;
  hasEulerPath: boolean;
  hasEulerCircuit: boolean;
} {
  const degrees = computeRegionDegrees(edges);
  const oddCount = (Object.values(degrees) as number[]).filter((d) => d % 2 === 1).length;
  return {
    degrees,
    oddCount,
    hasEulerPath: oddCount === 0 || oddCount === 2,
    hasEulerCircuit: oddCount === 0,
  };
}
