import assert from 'node:assert/strict';
import { computeMinimaxDP, dropEggAtFloor, createEggDropState } from '../src/engines/logic-systems/twoEggDrop.ts';
import { createLightSwitchesState, toggleSwitch, advanceSwitchTime, enterBulbRoom, submitSwitchGuess } from '../src/engines/logic-systems/threeLightSwitches.ts';
import { solveOptimalBridgeTime, createBridgeState, crossBridge } from '../src/engines/logic-systems/bridgeAndTorch.ts';
import { createTwentyFiveHorsesState, runHorseRace, submitTopThreeHorses } from '../src/engines/logic-systems/twentyFiveHorses.ts';
import { countAmbiguousSignatures, createPoisonedWineState, runWinePoolTest, decodeStripMask } from '../src/engines/logic-systems/poisonedWine.ts';
import { createTwelveCoinsState, weighTwelveCoins, runOptimalAdaptiveTwelveCoinsSolver } from '../src/engines/logic-systems/twelveCoins.ts';
import { createBurningRopesState, igniteRopeEnd, jumpToNextRopeEvent, stopRopeTimer } from '../src/engines/logic-systems/burningRopes.ts';
import { selectHostDoor, simulateMontyHallBatch } from '../src/engines/logic-systems/montyHall.ts';
import { solveWaterJugBFS, isWaterJugSolvable } from '../src/engines/logic-systems/waterJug.ts';
import { solveFoxGooseBFS, createFoxGooseState, moveFoxGooseCrossing } from '../src/engines/logic-systems/foxGooseBeans.ts';

// 1. Two-Egg Drop
assert.equal(computeMinimaxDP(2, 100).dp[2][100], 14);
assert.equal(dropEggAtFloor(createEggDropState(100, 50), 51).broke, true);

// 2. Three Light Switches
for (const secret of ['A', 'B', 'C'] as const) {
  let s = toggleSwitch(createLightSwitchesState(secret), 'A');
  s = advanceSwitchTime(s, 5);
  s = toggleSwitch(s, 'A');
  s = toggleSwitch(s, 'B');
  s = enterBulbRoom(s);
  const g = s.observedLit ? 'B' : s.observedWarm ? 'A' : 'C';
  assert.equal(submitSwitchGuess(s, g).solved, true);
}

// 3. Bridge and Torch
assert.equal(solveOptimalBridgeTime([1, 2, 5, 10]), 17);
let bs = createBridgeState([1, 2, 5, 10]);
bs = crossBridge(bs, [0, 1]).state;
bs = crossBridge(bs, [0]).state;
bs = crossBridge(bs, [2, 3]).state;
bs = crossBridge(bs, [1]).state;
bs = crossBridge(bs, [0, 1]).state;
assert.equal(bs.solved && bs.totalTime === 17, true);

// 4. 25 Horses
const speeds = Array.from({ length: 25 }, (_, i) => ((i * 7 + 3) % 25) + 1);
let hs = createTwentyFiveHorsesState(speeds);
const heats: number[][] = [];
for (let g = 0; g < 5; g++) {
  const r = runHorseRace(hs, [g * 5, g * 5 + 1, g * 5 + 2, g * 5 + 3, g * 5 + 4]);
  hs = r.state;
  heats.push(r.race!.order);
}
const rw = runHorseRace(hs, heats.map((h) => h[0]));
hs = rw.state;
const sh = rw.race!.order.map((w) => heats.find((h) => h[0] === w)!);
const r7 = runHorseRace(hs, [sh[0][1], sh[0][2], sh[1][0], sh[1][1], sh[2][0]]);
assert.equal(submitTopThreeHorses(r7.state, [sh[0][0], r7.race!.order[0], r7.race!.order[1]]).state.solved, true);

// 5. Poisoned Wine
const pw = createPoisonedWineState(1000, 10, 731);
assert.equal(countAmbiguousSignatures(pw.bottleAssignments), 0);
assert.equal(decodeStripMask(runWinePoolTest(pw).stripResults), 731);

// 6. 12 Coins (all 24 cases)
for (let coin = 0; coin < 12; coin++) {
  for (const pol of ['heavy', 'light'] as const) {
    let cs = createTwelveCoinsState(coin, pol);
    const ans = runOptimalAdaptiveTwelveCoinsSolver((l, r) => {
      const res = weighTwelveCoins(cs, l, r);
      cs = res.state;
      return res.outcome!;
    });
    assert.deepEqual(ans, { coin, polarity: pol });
  }
}

// 7. Burning Ropes
let rs = createBurningRopesState(45);
rs = igniteRopeEnd(rs, 'A', 'left');
rs = igniteRopeEnd(rs, 'A', 'right');
rs = igniteRopeEnd(rs, 'B', 'left');
rs = jumpToNextRopeEvent(rs);
assert.equal(rs.elapsedMinutes, 30);
rs = igniteRopeEnd(rs, 'B', 'right');
rs = jumpToNextRopeEvent(rs);
assert.equal(stopRopeTimer(rs).solved, true);

// 8. Monty Hall
for (let p = 0; p < 3; p++) {
  for (let k = 0; k < 3; k++) {
    const o = selectHostDoor(3, p, k);
    assert.notEqual(o, p);
    assert.notEqual(o, k);
  }
}
const mh = simulateMontyHallBatch(2000, 3);
assert.equal(mh.switchWins / mh.switchPlayed > 0.6, true);

// 9. Water Jug
assert.equal(isWaterJugSolvable(3, 5, 4), true);
assert.equal(solveWaterJugBFS(3, 5, 4)!.length, 6);

// 10. Fox, Goose & Beans
assert.ok(moveFoxGooseCrossing(createFoxGooseState(), 'fox').error);
assert.equal(solveFoxGooseBFS().length, 7);

console.log('ALL 10 LOGIC & SYSTEMS ENGINES PASSED VERIFICATION');
