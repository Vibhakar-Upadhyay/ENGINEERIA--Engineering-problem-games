export interface WireFaultParams {
  lineLengthMiles: number; // default 100
  ohmsPerMile: number; // default 4
  trueFaultMile: number; // 1..99
  ratioR1Ohms: number; // e.g. 1000
  ratioR2Ohms: number; // e.g. 1000 (equal ratio arms)
  faultContactOhms: number; // unknown shunt fault resistance Rf (does not shift null!)
  sourceVolts: number; // e.g. 12V
}

/**
 * Varley-loop Wheatstone bridge educational variant across a 100-mile looped conductor pair:
 * Leg A (to fault): R_faultLeg = R_var + ohmsPerMile * x
 * Leg B (return via far-end loop): R_returnLeg = ohmsPerMile * (2*L - x)
 * Bridge balance occurs when R1 / R2 = R_faultLeg / R_returnLeg.
 * With R1 === R2, null balance gives R_var = ohmsPerMile * 2 * (L - x) => x = L - R_var / (2 * ohmsPerMile).
 */
export function evaluateVarleyBridge(
  params: WireFaultParams,
  rVarOhms: number
): {
  galvanometerCurrentMa: number;
  balanced: boolean;
  exactBalanceRVarOhms: number;
  estimatedFaultMile: number;
} {
  const {
    lineLengthMiles: L,
    ohmsPerMile: r,
    trueFaultMile: xTrue,
    ratioR1Ohms: R1,
    ratioR2Ohms: R2,
    faultContactOhms: Rf,
    sourceVolts: Vs,
  } = params;

  const rxFault = r * xTrue;
  const rxReturn = r * (2 * L - xTrue);

  // Exact balance R_var where (R_var + rxFault) / rxReturn = R1 / R2
  const exactBalanceRVarOhms = (R1 / R2) * rxReturn - rxFault;

  // Approximate bridge bridge-node potentials with series fault resistance Rf in return path
  const legLeftTotal = R1 + R2;
  const legRightTotal = rVarOhms + rxFault + rxReturn;
  const iSource = Vs / (Rf + (legLeftTotal * legRightTotal) / (legLeftTotal + legRightTotal));
  const vBridge = Vs - iSource * Rf;

  const vLeft = vBridge * (R2 / (R1 + R2));
  const vRight = vBridge * (rxReturn / Math.max(1e-6, rVarOhms + rxFault + rxReturn));
  const galvImpedance = 50; // 50 ohm galvanometer
  const galvanometerCurrentMa = ((vLeft - vRight) / galvImpedance) * 1000;

  // Estimated fault distance from current rVarOhms setting assuming equal-arm or general ratio
  const ratio = R1 / R2;
  const estimatedFaultMile = (ratio * 2 * L * r - rVarOhms) / (r * (1 + ratio));

  return {
    galvanometerCurrentMa,
    balanced: Math.abs(galvanometerCurrentMa) < 0.15,
    exactBalanceRVarOhms,
    estimatedFaultMile,
  };
}
