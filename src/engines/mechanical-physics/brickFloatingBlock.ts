export type BrickPlacement = 'on-block' | 'in-water' | 'removed';

export interface BrickBlockParams {
  blockMassKg: number; // e.g. 10 kg
  blockVolumeL: number; // e.g. 20 L (0.02 m^3, density 500 kg/m^3)
  brickMassKg: number; // e.g. 4 kg
  brickDensityKgM3: number; // e.g. 2400 kg/m^3
  tankAreaM2: number; // e.g. 0.5 m^2
}

export interface BrickBlockState {
  placement: BrickPlacement;
  blockSunk: boolean;
  blockSubmergedFraction: number; // 0..1
  displacedLiters: number;
  waterlineMm: number;
  deltaFromOnBlockMm: number;
}

export function computeBrickBlockEquilibrium(
  params: BrickBlockParams,
  placement: BrickPlacement
): BrickBlockState {
  const maxBlockDispL = params.blockVolumeL;
  const loadMassOnBlock =
    params.blockMassKg + (placement === 'on-block' ? params.brickMassKg : 0);

  const blockSunk = loadMassOnBlock > maxBlockDispL; // 1 L water = 1 kg
  const blockDispL = blockSunk ? maxBlockDispL : loadMassOnBlock;

  const brickDispL =
    placement === 'in-water'
      ? Math.min(
          params.brickMassKg,
          (params.brickMassKg / params.brickDensityKgM3) * 1000
        )
      : 0;

  const displacedLiters = blockDispL + brickDispL;

  // Baseline for comparison (on-block)
  const onBlockMass = params.blockMassKg + params.brickMassKg;
  const baselineDispL = Math.min(maxBlockDispL, onBlockMass);

  const baseTankMm = 200;
  const mmPerLiter = 1 / params.tankAreaM2; // 1L = 0.001 m^3 => 0.001 / area * 1000 mm = 1 / area mm

  return {
    placement,
    blockSunk,
    blockSubmergedFraction: blockDispL / maxBlockDispL,
    displacedLiters,
    waterlineMm: baseTankMm + displacedLiters * mmPerLiter,
    deltaFromOnBlockMm: (displacedLiters - baselineDispL) * mmPerLiter,
  };
}
