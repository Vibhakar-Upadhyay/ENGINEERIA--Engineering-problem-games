export interface CarBalloonState {
  accelMps2: number; // -6 .. +6 m/s^2
  velocityMps: number;
  positionM: number;
  /** Tilt angle in degrees (+ = leans forward toward windshield, - = leans backward) */
  heliumTiltDeg: number;
  airPendulumTiltDeg: number;
  effectiveGravityDeg: number;
}

const G = 9.81;

export function computeSteadyBalloonAngles(accelMps2: number): {
  heliumTiltDeg: number;
  airPendulumTiltDeg: number;
  effectiveGravityDeg: number;
} {
  // Effective gravity vector g_eff = (-a, -g) tilts backward by atan(a/g)
  // Heavy air/pendulum aligns WITH g_eff (backward when a > 0)
  // Buoyant helium (rho_He < rho_air) aligns OPPOSITE g_eff (forward when a > 0)
  const rad = Math.atan2(accelMps2, G);
  const deg = (rad * 180) / Math.PI;
  return {
    heliumTiltDeg: deg, // +deg = forward
    airPendulumTiltDeg: -deg, // -deg = backward
    effectiveGravityDeg: -deg,
  };
}

export function createCarBalloonState(): CarBalloonState {
  return {
    accelMps2: 0,
    velocityMps: 0,
    positionM: 0,
    heliumTiltDeg: 0,
    airPendulumTiltDeg: 0,
    effectiveGravityDeg: 0,
  };
}

export function stepCarBalloon(
  state: CarBalloonState,
  targetAccelMps2: number,
  dt = 0.04
): CarBalloonState {
  const { heliumTiltDeg, airPendulumTiltDeg, effectiveGravityDeg } =
    computeSteadyBalloonAngles(targetAccelMps2);

  // Smooth first-order relaxation toward steady equivalence-principle equilibrium
  const alpha = Math.min(1, dt * 6);
  const nextHe = state.heliumTiltDeg + (heliumTiltDeg - state.heliumTiltDeg) * alpha;
  const nextAir = state.airPendulumTiltDeg + (airPendulumTiltDeg - state.airPendulumTiltDeg) * alpha;
  const nextVel = Math.max(-25, Math.min(25, state.velocityMps + targetAccelMps2 * dt));

  return {
    accelMps2: targetAccelMps2,
    velocityMps: nextVel,
    positionM: state.positionM + nextVel * dt,
    heliumTiltDeg: nextHe,
    airPendulumTiltDeg: nextAir,
    effectiveGravityDeg,
  };
}
