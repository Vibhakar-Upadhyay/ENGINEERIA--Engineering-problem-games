import assert from 'node:assert/strict';
import { computeCriticalFlutterMph, createTacomaState, stepTacomaPhysics } from '../src/engines/mechanical-physics/tacomaNarrows.ts';
import { computeSteadyBalloonAngles } from '../src/engines/mechanical-physics/heliumBalloonCar.ts';
import { computeBicycleStringKinematics } from '../src/engines/mechanical-physics/bicycleString.ts';
import { calculateBoatAnchorEquilibrium } from '../src/engines/mechanical-physics/boatAndAnchor.ts';
import { computeBrickBlockEquilibrium } from '../src/engines/mechanical-physics/brickFloatingBlock.ts';
import { buildOptimalHarmonicStack, evaluateLireStability } from '../src/engines/mechanical-physics/leaningTowerLire.ts';
import { getDirectAimAngleDeg, simulateMonkeyHunterOutcome } from '../src/engines/mechanical-physics/monkeyAndHunter.ts';
import { compareAllBrachistochroneTracks } from '../src/engines/mechanical-physics/brachistochrone.ts';
import { computeSprinklerTorques } from '../src/engines/mechanical-physics/feynmanSprinkler.ts';
import { createSpinningEgg, spinEggImpulse, stepSpinningEgg, tapStopEgg } from '../src/engines/mechanical-physics/spinningEgg.ts';

// 21
const tp = { windMph: 50, stiffness: 1.0, damping: 0.1, aerodynamicFairing: false };
assert.ok(50 > computeCriticalFlutterMph(tp));
let ts = createTacomaState();
for (let i = 0; i < 400; i++) ts = stepTacomaPhysics(ts, tp, 0.03);
assert.ok(ts.maxTwistDeg > 15);

// 22
const b = computeSteadyBalloonAngles(4.9);
assert.ok(b.heliumTiltDeg > 20 && b.airPendulumTiltDeg < -20);

// 23
assert.ok(computeBicycleStringKinematics({ outerRadiusM: 0.35, spoolRadiusM: 0.14, gearRatio: 1, pullForceN: 10 }).linearVelocityMps > 0);

// 24
assert.ok(calculateBoatAnchorEquilibrium({ boatMassKg: 400, anchorMassKg: 100, anchorDensityKgM3: 7800, tankAreaM2: 10 }, false).deltaWaterlineCm < 0);

// 25
const br1 = computeBrickBlockEquilibrium({ blockMassKg: 10, blockVolumeL: 20, brickMassKg: 4, brickDensityKgM3: 2400, tankAreaM2: 0.5 }, 'on-block');
const br2 = computeBrickBlockEquilibrium({ blockMassKg: 10, blockVolumeL: 20, brickMassKg: 4, brickDensityKgM3: 2400, tankAreaM2: 0.5 }, 'in-water');
assert.ok(br2.waterlineMm < br1.waterlineMm);

// 26
const lire = evaluateLireStability(buildOptimalHarmonicStack(4));
assert.equal(lire.stable, true);
assert.ok(lire.maxOverhangL > 1.0);

// 27
const mh = simulateMonkeyHunterOutcome({ targetDistanceX: 40, targetHeightY: 25, muzzleSpeed: 35, aimAngleDeg: getDirectAimAngleDeg(40, 25), gravity: 9.81 });
assert.equal(mh.hit, true);

// 28
const tr = compareAllBrachistochroneTracks(10, 5);
const st = tr.find((t) => t.id === 'straight')!;
const cy = tr.find((t) => t.id === 'cycloid')!;
assert.ok(cy.descentTimeSeconds < st.descentTimeSeconds && st.lengthMeters < cy.lengthMeters);

// 29
assert.ok(Math.abs(computeSprinklerTorques({ mode: 'suction', flowRate: 1, bearingFriction: 0.1, viscousElbowAsymmetry: 0 }).netFluidTorque) < 1e-6);

// 30
let raw = tapStopEgg(spinEggImpulse(createSpinningEgg('raw'), 18));
let boiled = tapStopEgg(spinEggImpulse(createSpinningEgg('boiled'), 18));
for (let i = 0; i < 10; i++) { raw = stepSpinningEgg(raw, 0.04); boiled = stepSpinningEgg(boiled, 0.04); }
assert.ok(raw.shellOmega > 0.5 && boiled.shellOmega === 0);

console.log('ALL 10 MECHANICAL & PHYSICS ENGINES PASSED VERIFICATION');
