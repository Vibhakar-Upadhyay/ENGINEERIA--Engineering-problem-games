export interface MapRegion {
  id: string;
  label: string;
  pathD: string;
  cx: number;
  cy: number;
  neighbors: string[];
}

export interface PlanarMapPreset {
  id: string;
  name: string;
  regions: MapRegion[];
}

export const PLANAR_MAPS: PlanarMapPreset[] = [
  {
    id: 'hex-wheel',
    name: 'Central Hub & 5-Ring',
    regions: [
      { id: 'C', label: 'Hub', pathD: 'M140,85 L180,65 L220,85 L210,130 L150,130 Z', cx: 180, cy: 100, neighbors: ['R1', 'R2', 'R3', 'R4', 'R5'] },
      { id: 'R1', label: 'North', pathD: 'M90,25 L270,25 L220,85 L180,65 L140,85 Z', cx: 180, cy: 48, neighbors: ['C', 'R5', 'R2'] },
      { id: 'R2', label: 'East', pathD: 'M270,25 L320,115 L250,150 L210,130 L220,85 Z', cx: 265, cy: 95, neighbors: ['C', 'R1', 'R3'] },
      { id: 'R3', label: 'South-E', pathD: 'M250,150 L270,195 L180,195 L180,130 L210,130 Z', cx: 220, cy: 168, neighbors: ['C', 'R2', 'R4'] },
      { id: 'R4', label: 'South-W', pathD: 'M180,130 L180,195 L90,195 L110,150 L150,130 Z', cx: 140, cy: 168, neighbors: ['C', 'R3', 'R5'] },
      { id: 'R5', label: 'West', pathD: 'M90,25 L140,85 L150,130 L110,150 L40,115 Z', cx: 95, cy: 95, neighbors: ['C', 'R4', 'R1'] },
    ],
  },
  {
    id: 'k4-district',
    name: '7-Region Archipelago',
    regions: [
      { id: 'A', label: 'A', pathD: 'M30,25 L170,25 L150,95 L50,95 Z', cx: 100, cy: 60, neighbors: ['B', 'C', 'D'] },
      { id: 'B', label: 'B', pathD: 'M170,25 L330,25 L310,95 L150,95 Z', cx: 240, cy: 60, neighbors: ['A', 'D', 'E'] },
      { id: 'C', label: 'C', pathD: 'M50,95 L120,95 L120,185 L30,185 Z', cx: 80, cy: 145, neighbors: ['A', 'D', 'F'] },
      { id: 'D', label: 'D', pathD: 'M120,95 L230,95 L230,150 L120,150 Z', cx: 175, cy: 122, neighbors: ['A', 'B', 'C', 'E', 'F', 'G'] },
      { id: 'E', label: 'E', pathD: 'M230,95 L310,95 L330,185 L230,185 Z', cx: 278, cy: 145, neighbors: ['B', 'D', 'G'] },
      { id: 'F', label: 'F', pathD: 'M120,150 L180,150 L180,195 L120,195 Z', cx: 150, cy: 173, neighbors: ['C', 'D', 'G'] },
      { id: 'G', label: 'G', pathD: 'M180,150 L230,150 L230,195 L180,195 Z', cx: 205, cy: 173, neighbors: ['D', 'E', 'F'] },
    ],
  },
];

export function findColoringConflicts(
  regions: MapRegion[],
  colors: Record<string, number>
): [string, string][] {
  const conflicts: [string, string][] = [];
  const seen = new Set<string>();
  for (const r of regions) {
    const c1 = colors[r.id];
    if (!c1) continue;
    for (const nb of r.neighbors) {
      if (colors[nb] === c1) {
        const key = [r.id, nb].sort().join('-');
        if (!seen.has(key)) {
          seen.add(key);
          conflicts.push([r.id, nb]);
        }
      }
    }
  }
  return conflicts;
}

export function isMapProperlyColored(
  regions: MapRegion[],
  colors: Record<string, number>
): boolean {
  if (!regions.every((r) => colors[r.id] >= 1 && colors[r.id] <= 4)) return false;
  return findColoringConflicts(regions, colors).length === 0;
}

export function solveFourColorBacktracking(regions: MapRegion[]): Record<string, number> | null {
  const ordered = [...regions].sort((a, b) => b.neighbors.length - a.neighbors.length);
  const assign: Record<string, number> = {};

  const bt = (idx: number): boolean => {
    if (idx === ordered.length) return true;
    const reg = ordered[idx];
    for (let c = 1; c <= 4; c++) {
      const clash = reg.neighbors.some((nb) => assign[nb] === c);
      if (clash) continue;
      assign[reg.id] = c;
      if (bt(idx + 1)) return true;
      delete assign[reg.id];
    }
    return false;
  };

  return bt(0) ? assign : null;
}
