export interface BicycleStringParams {
  outerRadiusM: number; // R: 0.25..0.5
  spoolRadiusM: number; // r: 0.05..0.45
  gearRatio: number; // 0.5..3.0
  pullForceN: number; // -20..+20 N
}

export interface BicycleStringState {
  xMeters: number;
  wheelAngleRad: number;
  linearVelocityMps: number;
  angularVelocityRadS: number;
  stringPayOutMps: number;
  contactTorqueNm: number;
  directionLabel: 'Forward (Right)' | 'Backward (Left)' | 'Stationary';
}

/**
 * Educational rolling-without-slipping spool/wheel kinematics variant.
 * String wrapped around bottom of inner spool (height R - r above ground contact patch P).
 * Pulling right gives clockwise torque tau_P = F * (R - r) around instantaneous center P.
 */
export function computeBicycleStringKinematics(
  params: BicycleStringParams
): Omit<BicycleStringState, 'xMeters' | 'wheelAngleRad'> {
  const R = Math.max(0.15, params.outerRadiusM);
  const r = Math.max(0.03, Math.min(R - 0.02, params.spoolRadiusM));
  const leverArm = R - r;
  const contactTorqueNm = params.pullForceN * leverArm * params.gearRatio;

  // Effective rotational inertia about contact patch P: I_P ≈ 1.5 * m * R^2 (with m = 2 kg)
  const inertiaP = 1.5 * 2 * R * R;
  const omega = contactTorqueNm / inertiaP;
  const vCm = omega * R;
  // String attachment point speed relative to ground: v_string = omega * (R - r)
  const stringPayOutMps = omega * (R - r);

  const directionLabel =
    Math.abs(vCm) < 0.01
      ? 'Stationary'
      : vCm > 0
      ? 'Forward (Right)'
      : 'Backward (Left)';

  return {
    linearVelocityMps: vCm,
    angularVelocityRadS: omega,
    stringPayOutMps,
    contactTorqueNm,
    directionLabel,
  };
}

export function stepBicycleString(
  state: BicycleStringState,
  params: BicycleStringParams,
  dt = 0.04
): BicycleStringState {
  const kin = computeBicycleStringKinematics(params);
  return {
    ...kin,
    xMeters: (state.xMeters + kin.linearVelocityMps * dt + 10) % 10,
    wheelAngleRad: state.wheelAngleRad + kin.angularVelocityRadS * dt,
  };
}
