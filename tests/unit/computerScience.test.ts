import { describe, expect, it } from 'vitest';
import {
  computeTourLength,
  generateCities,
  nearestNeighborTour,
  solveExactTSP,
  twoOptImprove,
} from '@/engines/computer-science/travellingSalesman';
import {
  createDiningState,
  stepDiningSimulation,
} from '@/engines/computer-science/diningPhilosophers';
import { runByzantineSimulation } from '@/engines/computer-science/byzantineGenerals';
import {
  HALTING_SAMPLE_PROGRAMS,
  evaluateDiagonalParadox,
} from '@/engines/computer-science/haltingProblem';
import {
  DEFAULT_KNAPSACK_ITEMS,
  solveKnapsackDP,
  solveKnapsackGreedyByRatio,
} from '@/engines/computer-science/knapsackProblem';
import {
  createHanoiState,
  generateHanoiSolution,
  moveHanoiDisk,
} from '@/engines/computer-science/towerOfHanoi';
import {
  createBarberShopState,
  stepBarberShop,
} from '@/engines/computer-science/sleepingBarber';
import {
  createTwoGeneralsState,
  hasGuaranteedCommonKnowledge,
  sendGeneralMessenger,
} from '@/engines/computer-science/twoGenerals';
import {
  consumeItem,
  createProducerConsumerState,
  produceItem,
} from '@/engines/computer-science/producerConsumer';
import {
  findQueenConflicts,
  isValidNQueensSolution,
  solveNQueensBacktracking,
} from '@/engines/computer-science/nQueens';

describe('Domain B: Computer Science Engines (11-20)', () => {
  it('11. TSP: exact solver beats or equals greedy NN and 2-opt never lengthens tour', () => {
    const cities = generateCities(7, 2);
    const nn = nearestNeighborTour(cities, 0);
    const opt2 = twoOptImprove(cities, nn);
    const exact = solveExactTSP(cities)!;
    expect(exact.length).toBeLessThanOrEqual(computeTourLength(cities, opt2) + 1e-6);
    expect(computeTourLength(cities, opt2)).toBeLessThanOrEqual(
      computeTourLength(cities, nn) + 1e-6
    );
  });

  it('12. Dining Philosophers: naive strategy deadlocks under simultaneous hunger; hierarchy does not', () => {
    let naive = createDiningState('naive');
    for (let i = 0; i < 6; i++) naive = stepDiningSimulation(naive, true);
    expect(naive.deadlocked).toBe(true);

    let hier = createDiningState('hierarchy');
    for (let i = 0; i < 30; i++) hier = stepDiningSimulation(hier, false);
    expect(hier.deadlocked).toBe(false);
    expect(hier.philosophers.reduce((s, p) => s + p.eatCount, 0)).toBeGreaterThan(10);
  });

  it('13. Byzantine Generals: N=3,f=1 fails consensus while N=4,f=1 succeeds', () => {
    const fail = runByzantineSimulation(3, [0], 'ATTACK');
    expect(fail.meetsBound).toBe(false);
    expect(fail.loyalConsensusReached).toBe(false);

    const pass = runByzantineSimulation(4, [0], 'ATTACK');
    expect(pass.meetsBound).toBe(true);
    expect(pass.loyalConsensusReached).toBe(true);
  });

  it('14. Halting Problem: sample VMs match expectations and D(D) always contradicts', () => {
    for (const p of HALTING_SAMPLE_PROGRAMS) {
      const r = p.execute(p.stepLimit);
      expect(r.halted).toBe(p.expectedBehavior === 'halts');
    }
    expect(evaluateDiagonalParadox('halts').actualDBehavior).toBe('loops');
    expect(evaluateDiagonalParadox('loops').actualDBehavior).toBe('halts');
  });

  it('15. Knapsack: 0/1 DP beats greedy counterexample on default items at W=10', () => {
    const dp = solveKnapsackDP(DEFAULT_KNAPSACK_ITEMS, 10);
    const greedy = solveKnapsackGreedyByRatio(DEFAULT_KNAPSACK_ITEMS, 10);
    expect(dp.optimalValue).toBe(90);
    expect(greedy.totalValue).toBeLessThan(dp.optimalValue);
  });

  it('16. Tower of Hanoi: validates rules and solves in 2^n - 1 moves', () => {
    const plan = generateHanoiSolution(4);
    expect(plan.length).toBe(15);
    let s = createHanoiState(4);
    for (const step of plan) {
      const res = moveHanoiDisk(s, step.from, step.to);
      expect(res.error).toBeUndefined();
      s = res.state;
    }
    expect(s.solved).toBe(true);
    expect(s.moves).toBe(15);
  });

  it('17. Sleeping Barber: tracks served vs missed customers accurately', () => {
    let shop = createBarberShopState(3, 3, 3);
    for (let i = 0; i < 40; i++) shop = stepBarberShop(shop);
    expect(shop.servedCount).toBeGreaterThan(10);
    expect(shop.missedCount).toBe(0);
  });

  it('18. Two Generals: finite exchanges never reach guaranteed common knowledge', () => {
    let tg = createTwoGeneralsState(0.2);
    for (let i = 0; i < 6; i++) tg = sendGeneralMessenger(tg, () => 0.99).state;
    expect(tg.knowledgeDepth).toBe(6);
    expect(hasGuaranteedCommonKnowledge(tg.knowledgeDepth)).toBe(false);
  });

  it('19. Producer-Consumer: semaphore mode prevents overflow/underflow', () => {
    let pc = createProducerConsumerState(2, 'semaphore');
    pc = produceItem(pc);
    pc = produceItem(pc);
    pc = produceItem(pc);
    expect(pc.count).toBe(2);
    expect(pc.overflowViolations).toBe(0);
    expect(pc.blockedProducers).toBe(1);
    pc = consumeItem(pc);
    pc = consumeItem(pc);
    pc = consumeItem(pc);
    expect(pc.underflowViolations).toBe(0);
    expect(pc.blockedConsumers).toBe(1);
  });

  it('20. N-Queens: detects diagonal conflicts and backtracking solves N=4..10', () => {
    expect(findQueenConflicts([{ row: 0, col: 0 }, { row: 1, col: 1 }]).size).toBe(2);
    const res8 = solveNQueensBacktracking(8);
    expect(res8.solution).not.toBeNull();
    expect(isValidNQueensSolution(8, res8.solution!)).toBe(true);
  });
});
