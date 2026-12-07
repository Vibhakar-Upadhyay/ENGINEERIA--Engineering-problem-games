export type EggType = 'boiled' | 'raw';

export interface SpinningEggModel {
  type: EggType;
  shellAngleRad: number;
  shellOmega: number; // rad/s
  fluidOmega: number; // rad/s (locked to shell if boiled)
  wobbleAmplitude: number;
}

export function createSpinningEgg(type: EggType): SpinningEggModel {
  return {
    type,
    shellAngleRad: 0,
    shellOmega: 0,
    fluidOmega: 0,
    wobbleAmplitude: 0,
  };
}

export function spinEggImpulse(egg: SpinningEggModel, omega0 = 18): SpinningEggModel {
  return {
    ...egg,
    shellOmega: omega0,
    fluidOmega: egg.type === 'boiled' ? omega0 : omega0 * 0.25,
    wobbleAmplitude: egg.type === 'raw' ? 0.32 : 0.06,
  };
}

/**
 * Brief finger tap arrests ONLY the outer rigid shell (omega_shell -> 0).
 * For a raw egg, internal viscous fluid retains angular momentum and spins the shell back up!
 */
export function tapStopEgg(egg: SpinningEggModel): SpinningEggModel {
  return {
    ...egg,
    shellOmega: 0,
    fluidOmega: egg.type === 'boiled' ? 0 : egg.fluidOmega,
  };
}

/**
 * Simplified 2-body coaxial viscous coupling model (educational dynamics).
 */
export function stepSpinningEgg(egg: SpinningEggModel, dt = 0.04): SpinningEggModel {
  if (egg.type === 'boiled') {
    const damped = Math.max(0, egg.shellOmega - 0.55 * dt);
    return {
      ...egg,
      shellAngleRad: egg.shellAngleRad + damped * dt,
      shellOmega: damped,
      fluidOmega: damped,
      wobbleAmplitude: damped > 1 ? 0.04 : 0,
    };
  }

  // Raw egg: viscous shear torque transfers angular momentum between shell and inner liquid
  const iShell = 0.35;
  const iFluid = 0.65;
  const coupling = 2.4;
  const tableDrag = 0.45;

  const viscousTorque = coupling * (egg.fluidOmega - egg.shellOmega);
  const nextShell = Math.max(
    0,
    egg.shellOmega + ((viscousTorque - tableDrag * Math.sign(egg.shellOmega)) / iShell) * dt
  );
  const nextFluid = Math.max(0, egg.fluidOmega - (viscousTorque / iFluid) * dt);

  return {
    ...egg,
    shellAngleRad: egg.shellAngleRad + nextShell * dt,
    shellOmega: nextShell,
    fluidOmega: nextFluid,
    wobbleAmplitude: nextShell > 0.5 ? Math.min(0.45, 0.1 + Math.abs(nextFluid - nextShell) * 0.04) : 0,
  };
}
