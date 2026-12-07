import { describe, expect, it } from 'vitest';
import {
  computeMinimaxDP,
  createEggDropState,
  dropEggAtFloor,
  getOptimalTwoEggStepSequence,
} from '@/engines/logic-systems/twoEggDrop';
import {
  advanceSwitchTime,
  createLightSwitchesState,
  enterBulbRoom,
  submitSwitchGuess,
  toggleSwitch,
} from '@/engines/logic-systems/threeLightSwitches';
import {
  createBridgeState,
  crossBridge,
  solveOptimalBridgeTime,
} from '@/engines/logic-systems/bridgeAndTorch';
import {
  createTwentyFiveHorsesState,
  getTrueTopThree,
  runHorseRace,
  submitTopThreeHorses,
} from '@/engines/logic-systems/twentyFiveHorses';
import {
  countAmbiguousSignatures,
  createPoisonedWineState,
  decodeStripMask,
  runWinePoolTest,
  submitWineGuess,
} from '@/engines/logic-systems/poisonedWine';
import {
  createTwelveCoinsState,
  runOptimalAdaptiveTwelveCoinsSolver,
  weighTwelveCoins,
} from '@/engines/logic-systems/twelveCoins';
import {
  createBurningRopesState,
  igniteRopeEnd,
  jumpToNextRopeEvent,
  stopRopeTimer,
} from '@/engines/logic-systems/burningRopes';
import {
  selectHostDoor,
  simulateMontyHallBatch,
  theoreticalStayWinProb,
  theoreticalSwitchWinProb,
} from '@/engines/logic-systems/montyHall';
import {
  createWaterJugState,
  executeJugOperation,
  isWaterJugSolvable,
  solveWaterJugBFS,
} from '@/engines/logic-systems/waterJug';
import {
  createFoxGooseState,
  moveFoxGooseCrossing,
  solveFoxGooseBFS,
} from '@/engines/logic-systems/foxGooseBeans';

describe('Domain A: Logic & Systems Engineering Engines (1-10)', () => {
  it('1. Two-Egg Drop: minimax DP gives 14 for 100 floors and solves step sequence', () => {
    const { dp } = computeMinimaxDP(2, 100);
    expect(dp[2][100]).toBe(14);
    const seq = getOptimalTwoEggStepSequence(100);
    expect(seq[0]).toBe(14);
    expect(seq[seq.length - 1]).toBe(100);

    let state = createEggDropState(100, 39);
    const r1 = dropEggAtFloor(state, 14);
    expect(r1.broke).toBe(false);
    state = r1.state;
    const r2 = dropEggAtFloor(state, 40);
    expect(r2.broke).toBe(true);
    expect(r2.state.eggsRemaining).toBe(1);
    const invalid = dropEggAtFloor(r2.state, 101);
    expect(invalid.error).toBeTruthy();
  });

  it('2. Three Light Switches: thermal + optical encoding distinguishes all 3 switches in 1 entry', () => {
    for (const secret of ['A', 'B', 'C'] as const) {
      let s = createLightSwitchesState(secret);
      s = toggleSwitch(s, 'A');
      s = advanceSwitchTime(s, 5);
      s = toggleSwitch(s, 'A');
      s = toggleSwitch(s, 'B');
      s = enterBulbRoom(s);
      const deduced = s.observedLit ? 'B' : s.observedWarm ? 'A' : 'C';
      s = submitSwitchGuess(s, deduced);
      expect(s.solved).toBe(true);
    }
  });

  it('3. Bridge and Torch: optimal time for [1,2,5,10] is 17 minutes', () => {
    expect(solveOptimalBridgeTime([1, 2, 5, 10])).toBe(17);
    let s = createBridgeState([1, 2, 5, 10]);
    s = crossBridge(s, [0, 1]).state;
    s = crossBridge(s, [0]).state;
    s = crossBridge(s, [2, 3]).state;
    s = crossBridge(s, [1]).state;
    s = crossBridge(s, [0, 1]).state;
    expect(s.solved).toBe(true);
    expect(s.totalTime).toBe(17);
  });

  it('4. 25 Horses: classic 7-race elimination finds exact top 3 across arbitrary speeds', () => {
    const speeds = Array.from({ length: 25 }, (_, i) => (i * 7 + 3) % 25 + 1);
    let s = createTwentyFiveHorsesState(speeds);
    const heats: number[][] = [];
    for (let g = 0; g < 5; g++) {
      const res = runHorseRace(s, [g * 5, g * 5 + 1, g * 5 + 2, g * 5 + 3, g * 5 + 4]);
      s = res.state;
      heats.push(res.race!.order);
    }
    const winnersRace = runHorseRace(
      s,
      heats.map((h) => h[0])
    );
    s = winnersRace.state;
    const sortedHeats = winnersRace.race!.order.map((w) => heats.find((h) => h[0] === w)!);
    const top1 = sortedHeats[0][0];
    const r7 = runHorseRace(s, [
      sortedHeats[0][1],
      sortedHeats[0][2],
      sortedHeats[1][0],
      sortedHeats[1][1],
      sortedHeats[2][0],
    ]);
    s = r7.state;
    expect(s.races.length).toBe(7);
    const finalRes = submitTopThreeHorses(s, [top1, r7.race!.order[0], r7.race!.order[1]]);
    expect(finalRes.state.solved).toBe(true);
    expect([top1, r7.race!.order[0], r7.race!.order[1]]).toEqual(getTrueTopThree(s));
  });

  it('5. Poisoned Wine: 10 strips uniquely decode every bottle 0..999 in 1 round', () => {
    const sampleState = createPoisonedWineState(1000, 10, 731);
    expect(countAmbiguousSignatures(sampleState.bottleAssignments)).toBe(0);
    const tested = runWinePoolTest(sampleState);
    expect(decodeStripMask(tested.stripResults)).toBe(731);
    expect(submitWineGuess(tested, 731).solved).toBe(true);
  });

  it('6. 12 Coins: adaptive 3-weighing solver identifies ALL 24 (coin, polarity) cases', () => {
    for (let coin = 0; coin < 12; coin++) {
      for (const polarity of ['heavy', 'light'] as const) {
        let s = createTwelveCoinsState(coin, polarity);
        let count = 0;
        const found = runOptimalAdaptiveTwelveCoinsSolver((l, r) => {
          count++;
          const res = weighTwelveCoins(s, l, r);
          expect(res.error).toBeUndefined();
          s = res.state;
          return res.outcome!;
        });
        expect(count).toBeLessThanOrEqual(3);
        expect(found).toEqual({ coin, polarity });
      }
    }
  });

  it('7. Burning Ropes: non-uniform ropes measure exact 45 minutes', () => {
    let s = createBurningRopesState(45);
    s = igniteRopeEnd(s, 'A', 'left');
    s = igniteRopeEnd(s, 'A', 'right');
    s = igniteRopeEnd(s, 'B', 'left');
    s = jumpToNextRopeEvent(s);
    expect(s.elapsedMinutes).toBe(30);
    expect(s.ropes.A.finished).toBe(true);
    s = igniteRopeEnd(s, 'B', 'right');
    s = jumpToNextRopeEvent(s);
    expect(s.elapsedMinutes).toBe(45);
    s = stopRopeTimer(s);
    expect(s.solved).toBe(true);
  });

  it('8. Monty Hall: host never opens prize door and switch beats stay ~2/3 vs ~1/3', () => {
    expect(theoreticalSwitchWinProb(3)).toBeCloseTo(2 / 3, 6);
    expect(theoreticalStayWinProb(3)).toBeCloseTo(1 / 3, 6);
    for (let prize = 0; prize < 3; prize++) {
      for (let pick = 0; pick < 3; pick++) {
        const opened = selectHostDoor(3, prize, pick);
        expect(opened).not.toBe(prize);
        expect(opened).not.toBe(pick);
      }
    }
    const sim = simulateMontyHallBatch(4000, 3);
    expect(sim.switchWins / sim.switchPlayed).toBeGreaterThan(0.6);
    expect(sim.stayWins / sim.stayPlayed).toBeLessThan(0.4);
  });

  it('9. Water Jug: 3L & 5L BFS reaches 4L in exactly 6 steps', () => {
    expect(isWaterJugSolvable(3, 5, 4)).toBe(true);
    expect(isWaterJugSolvable(2, 4, 3)).toBe(false);
    const path = solveWaterJugBFS(3, 5, 4)!;
    expect(path.length).toBe(6);
    let s = createWaterJugState(3, 5, 4);
    for (const step of path) {
      s = executeJugOperation(s, step.op).state;
    }
    expect(s.solved).toBe(true);
  });

  it('10. Fox, Goose & Beans: rejects unsafe states and BFS solves in 7 crossings', () => {
    const start = createFoxGooseState();
    const bad = moveFoxGooseCrossing(start, 'fox');
    expect(bad.error).toBeTruthy();
    const path = solveFoxGooseBFS();
    expect(path.length).toBe(7);
    let s = start;
    for (const p of path) {
      s = moveFoxGooseCrossing(s, p).state;
    }
    expect(s.solved).toBe(true);
  });
});
