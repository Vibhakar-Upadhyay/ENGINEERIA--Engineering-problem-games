export interface BoatAnchorParams {
  boatMassKg: number; // 200..800
  anchorMassKg: number; // 20..200
  anchorDensityKgM3: number; // 500 (wood) .. 7800 (iron) .. 11340 (lead)
  tankAreaM2: number; // e.g. 10 m^2
}

export interface BoatAnchorResult {
  anchorInBoat: boolean;
  displacedVolumeM3: number;
  waterlineCm: number;
  baselineWaterlineCm: number;
  deltaWaterlineCm: number;
  anchorFloats: boolean;
}

const RHO_WATER = 1000;

export function calculateBoatAnchorEquilibrium(
  params: BoatAnchorParams,
  anchorInBoat: boolean
): BoatAnchorResult {
  const dispAboard = (params.boatMassKg + params.anchorMassKg) / RHO_WATER;
  const anchorFloats = params.anchorDensityKgM3 <= RHO_WATER;

  const anchorDispOverboard = anchorFloats
    ? params.anchorMassKg / RHO_WATER
    : params.anchorMassKg / params.anchorDensityKgM3;

  const dispOverboard = params.boatMassKg / RHO_WATER + anchorDispOverboard;
  const activeDisp = anchorInBoat ? dispAboard : dispOverboard;

  const baseHeightM = 1.0 + dispAboard / params.tankAreaM2;
  const activeHeightM = 1.0 + activeDisp / params.tankAreaM2;

  return {
    anchorInBoat,
    displacedVolumeM3: activeDisp,
    waterlineCm: activeHeightM * 100,
    baselineWaterlineCm: baseHeightM * 100,
    deltaWaterlineCm: (activeHeightM - baseHeightM) * 100,
    anchorFloats,
  };
}
