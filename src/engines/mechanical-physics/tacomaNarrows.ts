export interface TacomaParams {
  windMph: number; // 10..70
  stiffness: number; // 0.6..2.5
  damping: number; // 0.05..0.6
  aerodynamicFairing: boolean;
}

export interface TacomaState {
  time: number;
  thetaRad: number; // torsional twist angle
  thetaDot: number;
  heave: number; // vertical displacement
  heaveDot: number;
  maxTwistDeg: number;
  fluttering: boolean;
  collapsed: boolean;
}

export function computeCriticalFlutterMph(params: TacomaParams): number {
  const fairingBonus = params.aerodynamicFairing ? 18 : 0;
  return 28 * Math.sqrt(params.stiffness) + 26 * params.damping + fairingBonus;
}

export function createTacomaState(): TacomaState {
  return {
    time: 0,
    thetaRad: 0.03,
    thetaDot: 0,
    heave: 0.02,
    heaveDot: 0,
    maxTwistDeg: (0.03 * 180) / Math.PI,
    fluttering: false,
    collapsed: false,
  };
}

/**
 * Simplified 2-DOF educational aeroelastic model (NOT a CFD or structural certification tool).
 * Above critical wind speed, self-excited aerodynamic torque creates negative net torsional damping.
 */
export function stepTacomaPhysics(
  state: TacomaState,
  params: TacomaParams,
  dt = 0.03
): TacomaState {
  if (state.collapsed) return state;

  const vCrit = computeCriticalFlutterMph(params);
  const excessWind = params.windMph - vCrit;
  const omegaSq = 12 * params.stiffness;

  // Net damping: positive below V_crit, negative (self-exciting) above V_crit, bounded by cubic nonlinear saturation
  const aeroDamp = excessWind > 0 ? 0.045 * excessWind : -0.015 * Math.abs(excessWind);
  const netDamping = params.damping - aeroDamp + 2.2 * state.thetaRad * state.thetaRad;

  const thetaAcc = -omegaSq * state.thetaRad - netDamping * state.thetaDot;
  const nextThetaDot = state.thetaDot + thetaAcc * dt;
  const nextTheta = state.thetaRad + nextThetaDot * dt;

  // Coupled vertical heave mode
  const heaveAcc = -8.5 * params.stiffness * state.heave - 0.35 * state.heaveDot + 1.8 * state.thetaRad;
  const nextHeaveDot = state.heaveDot + heaveAcc * dt;
  const nextHeave = state.heave + nextHeaveDot * dt;

  const twistDeg = Math.abs((nextTheta * 180) / Math.PI);
  const maxTwistDeg = Math.max(state.maxTwistDeg, twistDeg);
  const collapsed = twistDeg >= 38;

  return {
    time: state.time + dt,
    thetaRad: nextTheta,
    thetaDot: nextThetaDot,
    heave: nextHeave,
    heaveDot: nextHeaveDot,
    maxTwistDeg,
    fluttering: excessWind > 0,
    collapsed,
  };
}
