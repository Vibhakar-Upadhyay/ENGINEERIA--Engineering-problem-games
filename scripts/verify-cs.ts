import assert from 'node:assert/strict';
import { computeTourLength, generateCities, nearestNeighborTour, solveExactTSP, twoOptImprove } from '../src/engines/computer-science/travellingSalesman.ts';
import { createDiningState, stepDiningSimulation } from '../src/engines/computer-science/diningPhilosophers.ts';
import { runByzantineSimulation } from '../src/engines/computer-science/byzantineGenerals.ts';
import { HALTING_SAMPLE_PROGRAMS, evaluateDiagonalParadox } from '../src/engines/computer-science/haltingProblem.ts';
import { DEFAULT_KNAPSACK_ITEMS, solveKnapsackDP, solveKnapsackGreedyByRatio } from '../src/engines/computer-science/knapsackProblem.ts';
import { createHanoiState, generateHanoiSolution, moveHanoiDisk } from '../src/engines/computer-science/towerOfHanoi.ts';
import { createBarberShopState, stepBarberShop } from '../src/engines/computer-science/sleepingBarber.ts';
import { createTwoGeneralsState, hasGuaranteedCommonKnowledge, sendGeneralMessenger } from '../src/engines/computer-science/twoGenerals.ts';
import { consumeItem, createProducerConsumerState, produceItem } from '../src/engines/computer-science/producerConsumer.ts';
import { findQueenConflicts, isValidNQueensSolution, solveNQueensBacktracking } from '../src/engines/computer-science/nQueens.ts';

// 11. TSP
const cities = generateCities(7, 2);
const nn = nearestNeighborTour(cities, 0);
const opt2 = twoOptImprove(cities, nn);
const exact = solveExactTSP(cities)!;
assert.ok(exact.length <= computeTourLength(cities, opt2) + 1e-6);

// 12. Dining Philosophers
let naive = createDiningState('naive');
for (let i = 0; i < 6; i++) naive = stepDiningSimulation(naive, true);
assert.equal(naive.deadlocked, true);
let hier = createDiningState('hierarchy');
for (let i = 0; i < 30; i++) hier = stepDiningSimulation(hier, false);
assert.equal(hier.deadlocked, false);

// 13. Byzantine Generals
assert.equal(runByzantineSimulation(3, [0], 'ATTACK').loyalConsensusReached, false);
assert.equal(runByzantineSimulation(4, [0], 'ATTACK').loyalConsensusReached, true);

// 14. Halting Problem
for (const p of HALTING_SAMPLE_PROGRAMS) {
  assert.equal(p.execute(p.stepLimit).halted, p.expectedBehavior === 'halts');
}
assert.equal(evaluateDiagonalParadox('halts').actualDBehavior, 'loops');
assert.equal(evaluateDiagonalParadox('loops').actualDBehavior, 'halts');

// 15. Knapsack
const dp = solveKnapsackDP(DEFAULT_KNAPSACK_ITEMS, 10);
const greedy = solveKnapsackGreedyByRatio(DEFAULT_KNAPSACK_ITEMS, 10);
assert.equal(dp.optimalValue, 90);
assert.ok(greedy.totalValue < dp.optimalValue);

// 16. Tower of Hanoi
const plan = generateHanoiSolution(4);
assert.equal(plan.length, 15);
let hs = createHanoiState(4);
for (const step of plan) hs = moveHanoiDisk(hs, step.from, step.to).state;
assert.equal(hs.solved, true);

// 17. Sleeping Barber
let shop = createBarberShopState(3, 3, 3);
for (let i = 0; i < 40; i++) shop = stepBarberShop(shop);
assert.ok(shop.servedCount > 10 && shop.missedCount === 0);

// 18. Two Generals
let tg = createTwoGeneralsState(0.2);
for (let i = 0; i < 5; i++) tg = sendGeneralMessenger(tg, () => 0.99).state;
assert.equal(hasGuaranteedCommonKnowledge(tg.knowledgeDepth), false);

// 19. Producer-Consumer
let pc = createProducerConsumerState(2, 'semaphore');
pc = produceItem(produceItem(produceItem(pc)));
assert.equal(pc.count, 2);
assert.equal(pc.overflowViolations, 0);
pc = consumeItem(consumeItem(consumeItem(pc)));
assert.equal(pc.underflowViolations, 0);

// 20. N-Queens
assert.equal(findQueenConflicts([{ row: 0, col: 0 }, { row: 1, col: 1 }]).size, 2);
const nq = solveNQueensBacktracking(8);
assert.equal(isValidNQueensSolution(8, nq.solution!), true);

console.log('ALL 10 COMPUTER SCIENCE ENGINES PASSED VERIFICATION');
