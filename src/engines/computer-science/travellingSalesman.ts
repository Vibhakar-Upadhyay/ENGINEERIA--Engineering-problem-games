export interface City {
  id: number;
  label: string;
  x: number; // 0..100
  y: number; // 0..100
}

export function cityDistance(a: City, b: City): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function computeTourLength(cities: City[], order: number[]): number {
  if (order.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < order.length; i++) {
    const c1 = cities[order[i]];
    const c2 = cities[order[(i + 1) % order.length]];
    total += cityDistance(c1, c2);
  }
  return total;
}

export function generateCities(count: number, seed = 1): City[] {
  const n = Math.max(4, Math.min(14, count));
  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    label: String.fromCharCode(65 + i),
    x: Math.round(12 + rand() * 76),
    y: Math.round(12 + rand() * 76),
  }));
}

export function nearestNeighborTour(cities: City[], startId = 0): number[] {
  const n = cities.length;
  const visited = new Set<number>([startId]);
  const tour = [startId];
  let cur = startId;

  while (tour.length < n) {
    let best = -1;
    let bestDist = Infinity;
    for (let i = 0; i < n; i++) {
      if (visited.has(i)) continue;
      const d = cityDistance(cities[cur], cities[i]);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    visited.add(best);
    tour.push(best);
    cur = best;
  }
  return tour;
}

export function twoOptImprove(cities: City[], initialTour: number[]): number[] {
  let tour = [...initialTour];
  const n = tour.length;
  let improved = true;

  while (improved) {
    improved = false;
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        const a = cities[tour[i]];
        const b = cities[tour[(i + 1) % n]];
        const c = cities[tour[j]];
        const d = cities[tour[(j + 1) % n]];
        const before = cityDistance(a, b) + cityDistance(c, d);
        const after = cityDistance(a, c) + cityDistance(b, d);
        if (after + 1e-9 < before) {
          const reversed = tour.slice(i + 1, j + 1).reverse();
          tour = [...tour.slice(0, i + 1), ...reversed, ...tour.slice(j + 1)];
          improved = true;
        }
      }
    }
  }
  return tour;
}

/**
 * Exact brute-force solver for small instances (N <= 9), fixing city 0 at index 0.
 */
export function solveExactTSP(cities: City[]): { tour: number[]; length: number } | null {
  const n = cities.length;
  if (n > 9) return null;
  if (n <= 1) return { tour: cities.map((c) => c.id), length: 0 };

  const rest = Array.from({ length: n - 1 }, (_, i) => i + 1);
  let bestLen = Infinity;
  let bestTour: number[] = [];

  const permute = (idx: number) => {
    if (idx === rest.length) {
      const candidate = [0, ...rest];
      const len = computeTourLength(cities, candidate);
      if (len < bestLen) {
        bestLen = len;
        bestTour = candidate;
      }
      return;
    }
    for (let i = idx; i < rest.length; i++) {
      [rest[idx], rest[i]] = [rest[i], rest[idx]];
      permute(idx + 1);
      [rest[idx], rest[i]] = [rest[i], rest[idx]];
    }
  };

  permute(0);
  return { tour: bestTour, length: bestLen };
}
