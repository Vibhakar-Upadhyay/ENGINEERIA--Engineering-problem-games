export type SprinklerFlowMode = 'outflow' | 'suction';

export interface SprinklerParams {
  mode: SprinklerFlowMode;
  flowRate: number; // 0.2..2.0
  bearingFriction: number; // 0.01..0.4
  viscousElbowAsymmetry: number; // 0..0.3 (qualitative internal separation factor)
}

export interface SprinklerState {
  angleRad: number;
  angularVelocity: number; // rad/s (+ = CCW, - = CW relative to arm bend)
  nozzleMomentumTorque: number;
  internalElbowTorque: number;
  netFluidTorque: number;
}

/**
 * Qualitative educational control-volume model (explicitly NOT a quantitative CFD solver).
 * - In OUTFLOW mode: nozzles expel tangential jets carrying angular momentum out of the control volume,
 *   generating clear recoil torque (-direction of jet).
 * - In SUCTION mode: external inflow enters roughly radially/isotropically, while internal jets entering
 *   the S-bend exert opposing torque on internal elbows — yielding near-cancellation in ideal inviscid flow,
 *   and weak, friction-sensitive motion only when viscous boundary-layer asymmetry is nonzero.
 */
export function computeSprinklerTorques(params: SprinklerParams): {
  nozzleMomentumTorque: number;
  internalElbowTorque: number;
  netFluidTorque: number;
} {
  const q = params.flowRate;
  if (params.mode === 'outflow') {
    const nozzleTorque = 1.6 * q * q;
    return {
      nozzleMomentumTorque: nozzleTorque,
      internalElbowTorque: 0,
      netFluidTorque: nozzleTorque,
    };
  }

  // Suction mode: inward jet torque at nozzles vs opposing impingement on internal hub/elbows
  const incomingTorque = -1.1 * q * q;
  const elbowImpingement = 1.1 * q * q;
  // Qualitative viscous / curvature asymmetry residual (smaller than outflow, opposes or weakly reverses)
  const viscousResidual = -params.viscousElbowAsymmetry * q * q;
  const net = incomingTorque + elbowImpingement + viscousResidual;

  return {
    nozzleMomentumTorque: incomingTorque,
    internalElbowTorque: elbowImpingement,
    netFluidTorque: net,
  };
}

export function createSprinklerState(): SprinklerState {
  return {
    angleRad: 0,
    angularVelocity: 0,
    nozzleMomentumTorque: 0,
    internalElbowTorque: 0,
    netFluidTorque: 0,
  };
}

export function stepSprinkler(
  state: SprinklerState,
  params: SprinklerParams,
  dt = 0.04
): SprinklerState {
  const torques = computeSprinklerTorques(params);
  const inertia = 0.45;
  const frictionTorque = -params.bearingFriction * state.angularVelocity;
  // Coulomb stiction deadband when net fluid torque is tiny relative to bearing friction
  const stictionThreshold = params.bearingFriction * 0.35;
  const effectiveNet =
    Math.abs(state.angularVelocity) < 0.02 && Math.abs(torques.netFluidTorque) < stictionThreshold
      ? 0
      : torques.netFluidTorque + frictionTorque;

  const alpha = effectiveNet / inertia;
  const nextOmega = state.angularVelocity + alpha * dt;
  const clampedOmega = Math.abs(nextOmega) < 0.002 && effectiveNet === 0 ? 0 : nextOmega;

  return {
    angleRad: state.angleRad + clampedOmega * dt,
    angularVelocity: clampedOmega,
    ...torques,
  };
}
