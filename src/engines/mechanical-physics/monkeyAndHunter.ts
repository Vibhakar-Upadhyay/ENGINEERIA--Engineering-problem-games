export interface MonkeyHunterParams {
  targetDistanceX: number; // m, e.g. 40
  targetHeightY: number; // m, e.g. 25
  muzzleSpeed: number; // m/s, e.g. 35
  aimAngleDeg: number; // deg
  gravity: number; // m/s^2, default 9.81
}

export interface MonkeyHunterSnapshot {
  t: number;
  dartX: number;
  dartY: number;
  monkeyX: number;
  monkeyY: number;
  lineOfSightY: number;
  hit: boolean;
  missed: boolean;
}

export function getDirectAimAngleDeg(dx: number, dy: number): number {
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

export function evaluateMonkeyHunterAtTime(
  params: MonkeyHunterParams,
  t: number
): MonkeyHunterSnapshot {
  const rad = (params.aimAngleDeg * Math.PI) / 180;
  const vx = params.muzzleSpeed * Math.cos(rad);
  const vy = params.muzzleSpeed * Math.sin(rad);

  const dartX = vx * t;
  const dartY = vy * t - 0.5 * params.gravity * t * t;
  const monkeyX = params.targetDistanceX;
  const monkeyY = params.targetHeightY - 0.5 * params.gravity * t * t;
  const lineOfSightY = dartX * Math.tan(rad);

  const dist = Math.hypot(dartX - monkeyX, dartY - monkeyY);
  const hit = dist <= 1.2 && dartY >= 0;
  const missed = !hit && (dartY < 0 || monkeyY < 0 || dartX > monkeyX + 3);

  return {
    t,
    dartX,
    dartY,
    monkeyX,
    monkeyY,
    lineOfSightY,
    hit,
    missed,
  };
}

export function simulateMonkeyHunterOutcome(params: MonkeyHunterParams): {
  hit: boolean;
  impactTime: number;
  impactHeight: number;
  trajectory: MonkeyHunterSnapshot[];
} {
  const dt = 0.02;
  const trajectory: MonkeyHunterSnapshot[] = [];
  let t = 0;
  for (let step = 0; step <= 400; step++) {
    const snap = evaluateMonkeyHunterAtTime(params, t);
    trajectory.push(snap);
    if (snap.hit) {
      return { hit: true, impactTime: t, impactHeight: snap.dartY, trajectory };
    }
    if (snap.missed) {
      return { hit: false, impactTime: t, impactHeight: snap.dartY, trajectory };
    }
    t += dt;
  }
  return { hit: false, impactTime: t, impactHeight: 0, trajectory };
}
