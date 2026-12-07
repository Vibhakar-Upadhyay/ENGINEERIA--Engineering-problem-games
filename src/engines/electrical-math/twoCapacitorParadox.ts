export interface CapacitorParadoxParams {
  c1uF: number; // microfarads, e.g. 10
  c2uF: number; // microfarads, e.g. 10
  v0Volts: number; // initial voltage on C1, e.g. 12
  resistanceOhms: number; // 0.05..100
  inductanceUH: number; // parasitic inductance in microhenries (e.g. 5 uH)
}

export interface CapacitorEnergySummary {
  initialChargeMC: number; // millicoulombs
  finalVoltageVolts: number;
  initialEnergyMJ: number; // millijoules
  finalStoredEnergyMJ: number;
  dissipatedEnergyMJ: number;
  heatFraction: number;
  emTransientRadiationFraction: number;
  peakCurrentAmps: number;
  regime: 'overdamped-rc' | 'underdamped-rlc-radiation';
}

export function analyzeTwoCapacitorParadox(
  params: CapacitorParadoxParams
): CapacitorEnergySummary {
  const c1 = params.c1uF * 1e-6;
  const c2 = params.c2uF * 1e-6;
  const v0 = params.v0Volts;
  const R = Math.max(0.01, params.resistanceOhms);
  const L = Math.max(0.5, params.inductanceUH) * 1e-6;

  const qInit = c1 * v0;
  const vFinal = qInit / (c1 + c2);

  const eInit = 0.5 * c1 * v0 * v0;
  const eFinal = 0.5 * (c1 + c2) * vFinal * vFinal;
  const eLost = eInit - eFinal; // = 0.5 * (c1*c2/(c1+c2)) * v0^2

  const cSeries = (c1 * c2) / (c1 + c2);
  // Critical damping resistance R_crit = 2 * sqrt(L / C_series)
  const rCrit = 2 * Math.sqrt(L / cSeries);
  const underdamped = R < rCrit;

  // In high-R (RC) regime, essentially 100% of ΔE dissipates as Joule heat in R.
  // In very-low-R with parasitic L, rapid di/dt radiates a small EM fraction while wire/radiation resistance damps the oscillation.
  const emFrac = underdamped ? Math.min(0.35, 0.08 * (rCrit / Math.max(0.05, R)) * 0.25) : 0;
  const heatFrac = 1 - emFrac;

  const peakCurrentAmps = underdamped
    ? v0 / Math.max(R, Math.sqrt(L / cSeries))
    : v0 / R;

  return {
    initialChargeMC: qInit * 1e3,
    finalVoltageVolts: vFinal,
    initialEnergyMJ: eInit * 1e3,
    finalStoredEnergyMJ: eFinal * 1e3,
    dissipatedEnergyMJ: eLost * 1e3,
    heatFraction: heatFrac,
    emTransientRadiationFraction: emFrac,
    peakCurrentAmps,
    regime: underdamped ? 'underdamped-rlc-radiation' : 'overdamped-rc',
  };
}
