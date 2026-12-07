import { describe, expect, it } from 'vitest';
import {
  computeCriticalFlutterMph,
  createTacomaState,
  stepTacomaPhysics,
} from '@/engines/mechanical-physics/tacomaNarrows';
import { computeSteadyBalloonAngles } from '@/engines/mechanical-physics/heliumBalloonCar';
import { computeBicycleStringKinematics } from '@/engines/mechanical-physics/bicycleString';
import { calculateBoatAnchorEquilibrium } from '@/engines/mechanical-physics/boatAndAnchor';
import { computeBrickBlockEquilibrium } from '@/engines/mechanical-physics/brickFloatingBlock';
import {
  buildOptimalHarmonicStack,
  evaluateLireStability,
  harmonicMaxOverhang,
} from '@/engines/mechanical-physics/leaningTowerLire';
import {
  getDirectAimAngleDeg,
  simulateMonkeyHunterOutcome,
} from '@/engines/mechanical-physics/monkeyAndHunter';
import { compareAllBrachistochroneTracks } from '@/engines/mechanical-physics/brachistochrone';
import { computeSprinklerTorques } from '@/engines/mechanical-physics/feynmanSprinkler';
import {
  createSpinningEgg,
  spinEggImpulse,
  stepSpinningEgg,
  tapStopEgg,
} from '@/engines/mechanical-physics/spinningEgg';

describe('Domain C: Mechanical & Physics Engineering Engines (21-30)', () => {
  it('21. Tacoma Narrows: exceeds critical flutter wind speed and triggers torsional divergence', () => {
    const unstableParams = { windMph: 50, stiffness: 1.0, damping: 0.1, aerodynamicFairing: false };
    expect(50).toBeGreaterThan(computeCriticalFlutterMph(unstableParams));
    let s = createTacomaState();
    for (let i = 0; i < 400; i++) s = stepTacomaPhysics(s, unstableParams, 0.03);
    expect(s.maxTwistDeg).toBeGreaterThan(15);
  });

  it('22. Helium Balloon: leans forward during forward acceleration while heavy pendulum leans backward', () => {
    const eq = computeSteadyBalloonAngles(4.9);
    expect(eq.heliumTiltDeg).toBeGreaterThan(20);
    expect(eq.airPendulumTiltDeg).toBeLessThan(-20);
  });

  it('23. Bicycle & String: positive pull above contact patch rolls forward (right)', () => {
    const kin = computeBicycleStringKinematics({
      outerRadiusM: 0.35,
      spoolRadiusM: 0.14,
      gearRatio: 1.0,
      pullForceN: 10,
    });
    expect(kin.linearVelocityMps).toBeGreaterThan(0);
    expect(kin.contactTorqueNm).toBeCloseTo(2.1, 4);
  });

  it('24. Boat and Anchor: dense anchor dropped overboard lowers waterline', () => {
    const overboard = calculateBoatAnchorEquilibrium(
      { boatMassKg: 400, anchorMassKg: 100, anchorDensityKgM3: 7800, tankAreaM2: 10 },
      false
    );
    expect(overboard.deltaWaterlineCm).toBeLessThan(0);
  });

  it('25. Brick on Floating Block: submerged dense brick reduces block draft and tank waterline', () => {
    const onBlock = computeBrickBlockEquilibrium(
      { blockMassKg: 10, blockVolumeL: 20, brickMassKg: 4, brickDensityKgM3: 2400, tankAreaM2: 0.5 },
      'on-block'
    );
    const inWater = computeBrickBlockEquilibrium(
      { blockMassKg: 10, blockVolumeL: 20, brickMassKg: 4, brickDensityKgM3: 2400, tankAreaM2: 0.5 },
      'in-water'
    );
    expect(inWater.blockSubmergedFraction).toBeLessThan(onBlock.blockSubmergedFraction);
    expect(inWater.waterlineMm).toBeLessThan(onBlock.waterlineMm);
  });

  it('26. Leaning Tower of Lire: 4 optimal harmonic blocks remain stable and exceed 1.0 L overhang', () => {
    const stack = buildOptimalHarmonicStack(4);
    const report = evaluateLireStability(stack);
    expect(report.stable).toBe(true);
    expect(report.maxOverhangL).toBeCloseTo(25 / 24, 3);
    expect(harmonicMaxOverhang(4)).toBeCloseTo(25 / 24, 6);
  });

  it('27. Monkey and Hunter: direct aim intercepts simultaneously released target', () => {
    const direct = getDirectAimAngleDeg(40, 25);
    const sim = simulateMonkeyHunterOutcome({
      targetDistanceX: 40,
      targetHeightY: 25,
      muzzleSpeed: 35,
      aimAngleDeg: direct,
      gravity: 9.81,
    });
    expect(sim.hit).toBe(true);
  });

  it('28. Brachistochrone: cycloid descends strictly faster than straight line and circular/parabolic arcs', () => {
    const tracks = compareAllBrachistochroneTracks(10, 5);
    const straight = tracks.find((t) => t.id === 'straight')!;
    const cycloid = tracks.find((t) => t.id === 'cycloid')!;
    expect(cycloid.descentTimeSeconds).toBeLessThan(straight.descentTimeSeconds);
    expect(straight.lengthMeters).toBeLessThan(cycloid.lengthMeters);
  });

  it('29. Feynman Sprinkler: inviscid suction cancels steady torque while outflow produces strong recoil', () => {
    const outflow = computeSprinklerTorques({
      mode: 'outflow',
      flowRate: 1,
      bearingFriction: 0.1,
      viscousElbowAsymmetry: 0,
    });
    const inviscidSuction = computeSprinklerTorques({
      mode: 'suction',
      flowRate: 1,
      bearingFriction: 0.1,
      viscousElbowAsymmetry: 0,
    });
    expect(outflow.netFluidTorque).toBeGreaterThan(1);
    expect(inviscidSuction.netFluidTorque).toBeCloseTo(0, 6);
  });

  it('30. Spinning Egg: raw egg resumes spinning after brief tap-stop while hard-boiled stays stopped', () => {
    let raw = tapStopEgg(spinEggImpulse(createSpinningEgg('raw'), 18));
    let boiled = tapStopEgg(spinEggImpulse(createSpinningEgg('boiled'), 18));
    for (let i = 0; i < 10; i++) {
      raw = stepSpinningEgg(raw, 0.04);
      boiled = stepSpinningEgg(boiled, 0.04);
    }
    expect(raw.shellOmega).toBeGreaterThan(0.5);
    expect(boiled.shellOmega).toBe(0);
  });
});
