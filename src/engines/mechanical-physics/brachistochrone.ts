export type TrackCurveId = 'straight' | 'parabola' | 'circular' | 'cycloid';

export interface CurvePoint {
  x: number;
  y: number; // height above end (start = H, end = 0)
}

export interface TrackComparison {
  id: TrackCurveId;
  name: string;
  points: CurvePoint[];
  lengthMeters: number;
  descentTimeSeconds: number;
}

const G = 9.81;

/**
 * Solves cycloid parameter thetaMax in (0, 2*PI) so x(thetaMax)/yDrop(thetaMax) = X/H.
 */
function solveCycloidThetaMax(widthX: number, heightH: number): number {
  const targetRatio = widthX / heightH;
  let lo = 0.05;
  let hi = 2 * Math.PI - 0.05;
  for (let iter = 0; iter < 60; iter++) {
    const mid = 0.5 * (lo + hi);
    const ratio = (mid - Math.sin(mid)) / (1 - Math.cos(mid));
    if (ratio < targetRatio) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

export function sampleTrackCurve(
  id: TrackCurveId,
  widthX = 10,
  heightH = 5,
  segments = 240
): CurvePoint[] {
  const pts: CurvePoint[] = [];

  if (id === 'cycloid') {
    const thetaMax = solveCycloidThetaMax(widthX, heightH);
    const R = heightH / (1 - Math.cos(thetaMax));
    for (let i = 0; i <= segments; i++) {
      const th = (i / segments) * thetaMax;
      pts.push({
        x: R * (th - Math.sin(th)),
        y: heightH - R * (1 - Math.cos(th)),
      });
    }
    return pts;
  }

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const x = u * widthX;
    let y = 0;
    if (id === 'straight') {
      y = heightH * (1 - u);
    } else if (id === 'parabola') {
      y = heightH * Math.pow(1 - u, 2);
    } else if (id === 'circular') {
      // Quarter-ellipse/arc smoothly dipping downward
      y = heightH * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(1 - u, 2))));
    }
    pts.push({ x, y });
  }
  return pts;
}

/**
 * Computes frictionless descent time via energy conservation v = sqrt(2g(H - y))
 * and piecewise trapezoidal integration of dt = ds / v_avg.
 */
export function computeTrackDescentMetrics(
  points: CurvePoint[],
  startHeightH: number
): { lengthMeters: number; descentTimeSeconds: number } {
  let lengthMeters = 0;
  let time = 0;

  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const ds = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    lengthMeters += ds;

    const drop0 = Math.max(0, startHeightH - p0.y);
    const drop1 = Math.max(0, startHeightH - p1.y);
    const v0 = Math.sqrt(2 * G * drop0);
    const v1 = Math.sqrt(2 * G * drop1);
    // Exact constant-acceleration segment integral dt = 2*ds / (v0 + v1) handles v0=0 cleanly!
    const vSum = v0 + v1;
    if (vSum > 1e-9) {
      time += (2 * ds) / vSum;
    }
  }

  return { lengthMeters, descentTimeSeconds: time };
}

export function compareAllBrachistochroneTracks(
  widthX = 10,
  heightH = 5
): TrackComparison[] {
  const defs: { id: TrackCurveId; name: string }[] = [
    { id: 'straight', name: 'Straight Line' },
    { id: 'parabola', name: 'Quadratic Curve' },
    { id: 'circular', name: 'Circular-Style Arc' },
    { id: 'cycloid', name: 'Cycloid (Brachistochrone)' },
  ];

  return defs.map((d) => {
    const points = sampleTrackCurve(d.id, widthX, heightH, 240);
    const { lengthMeters, descentTimeSeconds } = computeTrackDescentMetrics(points, heightH);
    return {
      id: d.id,
      name: d.name,
      points,
      lengthMeters,
      descentTimeSeconds,
    };
  });
}
