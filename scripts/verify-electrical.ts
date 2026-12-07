import assert from 'node:assert/strict';
import { solveResistorGrid } from '../src/engines/electrical-math/infiniteResistorGrid.ts';
import { CLASSIC_BRIDGES, analyzeEulerianWalk } from '../src/engines/electrical-math/sevenBridges.ts';
import { analyzeTwoCapacitorParadox } from '../src/engines/electrical-math/twoCapacitorParadox.ts';
import { auditMissingDollarLedger } from '../src/engines/electrical-math/missingDollar.ts';
import { computeAntArrivalTime, evaluateAntOnRope } from '../src/engines/electrical-math/antRubberRope.ts';
import { evaluateVarleyBridge } from '../src/engines/electrical-math/wireFault100Mile.ts';
import { simulateBirthdayTrials, theoreticalBirthdayCollisionProb } from '../src/engines/electrical-math/birthdayParadox.ts';
import { evaluateHilbertMapping } from '../src/engines/electrical-math/hilbertsHotel.ts';
import { solveResistorCube } from '../src/engines/electrical-math/cubeOfResistors.ts';
import { PLANAR_MAPS, isMapProperlyColored, solveFourColorBacktracking } from '../src/engines/electrical-math/fourColorMap.ts';

// 31
const g11 = solveResistorGrid(11, 1).equivalentResistance;
assert.ok(g11 > 0.5 && g11 < 0.55);

// 32
const eb = analyzeEulerianWalk(CLASSIC_BRIDGES);
assert.equal(eb.oddCount, 4);
assert.equal(eb.hasEulerPath, false);

// 33
const cap = analyzeTwoCapacitorParadox({ c1uF: 10, c2uF: 10, v0Volts: 12, resistanceOhms: 20, inductanceUH: 5 });
assert.ok(Math.abs(cap.finalVoltageVolts - 6) < 1e-5);
assert.ok(Math.abs(cap.dissipatedEnergyMJ - cap.initialEnergyMJ * 0.5) < 1e-5);

// 34
const md = auditMissingDollarLedger({ guestsCount: 3, initialPerGuest: 10, hotelDiscountedTotal: 25, bellboyKept: 2 });
assert.equal(md.trueAccountingCheck, 30);
assert.equal(md.misleadingSum, 29);

// 35
const ap = { initialLengthM: 1, stretchSpeedMps: 2, antSpeedMps: 1 };
assert.equal(evaluateAntOnRope(ap, computeAntArrivalTime(ap)).reachedEnd, true);

// 36
const wfBase = { lineLengthMiles: 100, ohmsPerMile: 4, trueFaultMile: 37, ratioR1Ohms: 1000, ratioR2Ohms: 1000, faultContactOhms: 20, sourceVolts: 12 };
const rNull = evaluateVarleyBridge(wfBase, 0).exactBalanceRVarOhms;
const wfBal = evaluateVarleyBridge({ ...wfBase, faultContactOhms: 200 }, rNull);
assert.equal(wfBal.balanced, true);
assert.ok(Math.abs(wfBal.estimatedFaultMile - 37) < 1e-4);

// 37
assert.ok(theoreticalBirthdayCollisionProb(22) < 0.5 && theoreticalBirthdayCollisionProb(23) > 0.5);
assert.ok(Math.abs(simulateBirthdayTrials(23, 2500).empiricalProb - 0.5073) < 0.05);

// 38
assert.equal(evaluateHilbertMapping('infinite-bus', 'n+1').validForScenario, false);
assert.equal(evaluateHilbertMapping('infinite-bus', '2n').validForScenario, true);

// 39
assert.ok(Math.abs(solveResistorCube('body-diagonal', 6).equivalentResistance - 5) < 1e-5);
assert.ok(Math.abs(solveResistorCube('face-diagonal', 4).equivalentResistance - 3) < 1e-5);
assert.ok(Math.abs(solveResistorCube('adjacent-edge', 12).equivalentResistance - 7) < 1e-5);

// 40
for (const m of PLANAR_MAPS) {
  const c = solveFourColorBacktracking(m.regions)!;
  assert.equal(isMapProperlyColored(m.regions, c), true);
}

console.log('ALL 10 ELECTRICAL & MATH ENGINES PASSED VERIFICATION');
