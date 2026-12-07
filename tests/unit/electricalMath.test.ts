import { describe, expect, it } from 'vitest';
import { solveResistorGrid } from '@/engines/electrical-math/infiniteResistorGrid';
import { CLASSIC_BRIDGES, analyzeEulerianWalk } from '@/engines/electrical-math/sevenBridges';
import { analyzeTwoCapacitorParadox } from '@/engines/electrical-math/twoCapacitorParadox';
import { auditMissingDollarLedger } from '@/engines/electrical-math/missingDollar';
import {
  computeAntArrivalTime,
  evaluateAntOnRope,
} from '@/engines/electrical-math/antRubberRope';
import { evaluateVarleyBridge } from '@/engines/electrical-math/wireFault100Mile';
import {
  simulateBirthdayTrials,
  theoreticalBirthdayCollisionProb,
} from '@/engines/electrical-math/birthdayParadox';
import { evaluateHilbertMapping } from '@/engines/electrical-math/hilbertsHotel';
import { solveResistorCube } from '@/engines/electrical-math/cubeOfResistors';
import {
  PLANAR_MAPS,
  isMapProperlyColored,
  solveFourColorBacktracking,
} from '@/engines/electrical-math/fourColorMap';

describe('Domain D: Electrical & Mathematical Engineering Engines (31-40)', () => {
  it('31. Infinite Resistor Grid: finite grids converge monotonically toward R/2', () => {
    const r3 = solveResistorGrid(3, 1).equivalentResistance;
    const r7 = solveResistorGrid(7, 1).equivalentResistance;
    const r11 = solveResistorGrid(11, 1).equivalentResistance;
    expect(r3).toBeGreaterThan(r7);
    expect(r7).toBeGreaterThan(r11);
    expect(r11).toBeGreaterThan(0.5);
    expect(r11).toBeLessThan(0.55);
  });

  it('32. Seven Bridges of Königsberg: all 4 vertices have odd degree (5,3,3,3), no Euler path', () => {
    const res = analyzeEulerianWalk(CLASSIC_BRIDGES);
    expect(res.degrees).toEqual({ N: 3, S: 3, E: 3, I: 5 });
    expect(res.oddCount).toBe(4);
    expect(res.hasEulerPath).toBe(false);
  });

  it('33. Two-Capacitor Paradox: charge conserved, 50% ΔE accounted for by heat + EM transient', () => {
    const rc = analyzeTwoCapacitorParadox({
      c1uF: 10,
      c2uF: 10,
      v0Volts: 12,
      resistanceOhms: 20,
      inductanceUH: 5,
    });
    expect(rc.finalVoltageVolts).toBeCloseTo(6, 5);
    expect(rc.dissipatedEnergyMJ).toBeCloseTo(rc.initialEnergyMJ * 0.5, 5);
    expect(rc.heatFraction + rc.emTransientRadiationFraction).toBeCloseTo(1, 6);
  });

  it('34. Missing Dollar: reconciles true $30 conservation vs double-counted $29 narrative', () => {
    const audit = auditMissingDollarLedger({
      guestsCount: 3,
      initialPerGuest: 10,
      hotelDiscountedTotal: 25,
      bellboyKept: 2,
    });
    expect(audit.trueAccountingCheck).toBe(30);
    expect(audit.misleadingSum).toBe(29);
  });

  it('35. Ant on a Rubber Rope: reaches 100% in finite time even when rope stretches faster than ant', () => {
    const params = { initialLengthM: 1, stretchSpeedMps: 2, antSpeedMps: 1 };
    const tEnd = computeAntArrivalTime(params);
    expect(Number.isFinite(tEnd)).toBe(true);
    expect(tEnd).toBeCloseTo(0.5 * (Math.exp(2) - 1), 5);
    expect(evaluateAntOnRope(params, tEnd).reachedEnd).toBe(true);
  });

  it('36. 100-Mile Wire Fault: Varley bridge null is invariant to Rf and recovers exact fault mile', () => {
    const base = {
      lineLengthMiles: 100,
      ohmsPerMile: 4,
      trueFaultMile: 37,
      ratioR1Ohms: 1000,
      ratioR2Ohms: 1000,
      faultContactOhms: 20,
      sourceVolts: 12,
    };
    const r0 = evaluateVarleyBridge(base, 0);
    const balanced = evaluateVarleyBridge({ ...base, faultContactOhms: 200 }, r0.exactBalanceRVarOhms);
    expect(balanced.balanced).toBe(true);
    expect(balanced.estimatedFaultMile).toBeCloseTo(37, 4);
  });

  it('37. Birthday Paradox: theoretical P(23) > 0.50 and empirical Monte Carlo matches closely', () => {
    expect(theoreticalBirthdayCollisionProb(22)).toBeLessThan(0.5);
    expect(theoreticalBirthdayCollisionProb(23)).toBeGreaterThan(0.5);
    expect(theoreticalBirthdayCollisionProb(23)).toBeCloseTo(0.507297, 4);
    const sim = simulateBirthdayTrials(23, 3000);
    expect(Math.abs(sim.empiricalProb - 0.5073)).toBeLessThan(0.05);
  });

  it('38. Hilbert Hotel: n+1 fails infinite bus while 2n succeeds with 0 collisions', () => {
    expect(evaluateHilbertMapping('infinite-bus', 'n+1').validForScenario).toBe(false);
    const ok = evaluateHilbertMapping('infinite-bus', '2n');
    expect(ok.validForScenario).toBe(true);
    expect(ok.collisions).toBe(0);
  });

  it('39. Cube of Resistors: opposite corners = 5R/6, face diagonal = 3R/4, adjacent = 7R/12', () => {
    const body = solveResistorCube('body-diagonal', 6);
    expect(body.equivalentResistance).toBeCloseTo(5, 5);
    const face = solveResistorCube('face-diagonal', 4);
    expect(face.equivalentResistance).toBeCloseTo(3, 5);
    const adj = solveResistorCube('adjacent-edge', 12);
    expect(adj.equivalentResistance).toBeCloseTo(7, 5);
  });

  it('40. Four-Color Map: backtracking validly 4-colors all planar map presets', () => {
    for (const preset of PLANAR_MAPS) {
      const coloring = solveFourColorBacktracking(preset.regions);
      expect(coloring).not.toBeNull();
      expect(isMapProperlyColored(preset.regions, coloring!)).toBe(true);
    }
  });
});
