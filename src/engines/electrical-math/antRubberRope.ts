export interface AntRopeParams {
  initialLengthM: number; // L0
  stretchSpeedMps: number; // c (constant growth rate dL/dt)
  antSpeedMps: number; // v (local walking speed relative to rope)
}

export interface AntRopeSnapshot {
  t: number;
  ropeLengthM: number;
  antPositionM: number;
  fractionCovered: number; // theta(t) in [0, 1]
  reachedEnd: boolean;
}

export function computeAntArrivalTime(params: AntRopeParams): number {
  const { initialLengthM: L0, stretchSpeedMps: c, antSpeedMps: v } = params;
  if (v <= 0) return Infinity;
  if (c <= 0) return L0 / v;
  // Analytical exact formula: theta(t) = (v/c) * ln(1 + c*t/L0) = 1 => t = (L0/c)*(e^(c/v) - 1)
  return (L0 / c) * (Math.exp(c / v) - 1);
}

export function evaluateAntOnRope(params: AntRopeParams, t: number): AntRopeSnapshot {
  const { initialLengthM: L0, stretchSpeedMps: c, antSpeedMps: v } = params;
  const ropeLengthM = L0 + c * t;
  const rawFraction =
    c <= 0 ? (v * t) / L0 : (v / c) * Math.log(1 + (c * t) / L0);
  const reachedEnd = rawFraction >= 1 - 1e-9;
  const fractionCovered = Math.min(1, Math.max(0, rawFraction));

  return {
    t,
    ropeLengthM,
    antPositionM: fractionCovered * ropeLengthM,
    fractionCovered,
    reachedEnd,
  };
}
