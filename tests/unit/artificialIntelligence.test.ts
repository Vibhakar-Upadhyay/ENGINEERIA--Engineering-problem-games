import { describe, expect, it } from 'vitest';
import {
  createMCState,
  moveMC,
  solveMCWithSearch,
} from '@/engines/artificial-intelligence/missionariesCannibals';
import { simulatePaperclipEpochs } from '@/engines/artificial-intelligence/paperclipMaximizer';
import {
  CHINESE_ROOM_POSITIONS,
  CHINESE_ROOM_TASKS,
} from '@/engines/artificial-intelligence/chineseRoom';
import {
  DEFAULT_BANDIT_ARMS,
  runEpsilonGreedyPolicy,
  runUCB1Policy,
} from '@/engines/artificial-intelligence/multiArmedBandit';
import {
  evaluateLinearPerceptronXor,
  evaluateXorMlp,
  getAnalyticXorMlpWeights,
  trainXorMlp,
} from '@/engines/artificial-intelligence/xorPerceptron';
import { trainCliffAgent } from '@/engines/artificial-intelligence/gridworldCliff';
import {
  INITIAL_WORLD_FLUENTS,
  ROBOT_ACTIONS,
  computeNaiveFrameAxiomsCount,
} from '@/engines/artificial-intelligence/frameProblem';
import {
  computeDemoControllerForce,
  createCartPoleState,
  stepCartPole,
} from '@/engines/artificial-intelligence/cartPole';
import {
  playIPDMatch,
  runIPDTournament,
} from '@/engines/artificial-intelligence/iteratedPrisonersDilemma';
import {
  createCoastRunnersState,
  stepCoastRunners,
} from '@/engines/artificial-intelligence/coastRunners';
import {
  MORAVEC_PROFILES,
  evaluateSymbolicEquationPuzzle,
} from '@/engines/artificial-intelligence/moravecsParadox';

describe('Domain E: Artificial Intelligence & ML Engines (41-51)', () => {
  it('41. Missionaries & Cannibals: BFS produces exact 11-crossing path distinct from DFS', () => {
    const bad = moveMC(createMCState(), 1, 0);
    expect(bad.error).toBeTruthy();
    const bfs = solveMCWithSearch('BFS');
    const dfs = solveMCWithSearch('DFS');
    expect(bfs.path.length).toBe(11);
    expect(dfs.path.length).toBeGreaterThanOrEqual(11);
    expect(bfs.visitedOrder).not.toEqual(dfs.visitedOrder);
  });

  it('42. Paperclip Maximizer: unbounded objective degrades shutdown/biosphere vs impact-regularized', () => {
    const unaligned = simulatePaperclipEpochs({
      objective: 'pure-maximize',
      oversightLevel: 1,
      corrigibilityEnabled: false,
    });
    const aligned = simulatePaperclipEpochs({
      objective: 'impact-regularized',
      oversightLevel: 8,
      corrigibilityEnabled: true,
    });
    expect(unaligned[unaligned.length - 1].shutdownIntegrity).toBeLessThan(50);
    expect(aligned[aligned.length - 1].biosphereIntegrity).toBeGreaterThanOrEqual(85);
  });

  it('43. Chinese Room: syntactic rule tasks and multi-stance debate models present', () => {
    expect(CHINESE_ROOM_TASKS.length).toBe(3);
    expect(CHINESE_ROOM_POSITIONS.length).toBe(3);
  });

  it('44. Multi-Armed Bandit: UCB1 achieves lower regret than high-epsilon exploration over 1500 rounds', () => {
    const makeRng = (seedInit: number) => {
      let s = seedInit;
      return () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
    };
    const eps = runEpsilonGreedyPolicy(DEFAULT_BANDIT_ARMS, 1500, 0.25, makeRng(101));
    const ucb = runUCB1Policy(DEFAULT_BANDIT_ARMS, 1500, 1.4, makeRng(101));
    expect(ucb.totalReward).toBeGreaterThan(eps.totalReward);
  });

  it('45. XOR Perceptron: single linear boundary never reaches 4/4, while 2-layer MLP achieves 4/4', () => {
    for (let w1 = -4; w1 <= 4; w1++) {
      for (let w2 = -4; w2 <= 4; w2++) {
        for (let b = -4; b <= 4; b++) {
          expect(evaluateLinearPerceptronXor(w1, w2, b).correctCount).toBeLessThanOrEqual(3);
        }
      }
    }
    expect(evaluateXorMlp(getAnalyticXorMlpWeights()).correctCount).toBe(4);
    expect(evaluateXorMlp(trainXorMlp(2500, 0.85)).correctCount).toBe(4);
  });

  it('46. Cliff Walking: SARSA earns higher online training return than Q-Learning under epsilon=0.1', () => {
    const sarsa = trainCliffAgent('SARSA', 400, 0.1, 0.25, 0.99, 42);
    const ql = trainCliffAgent('Q-Learning', 400, 0.1, 0.25, 0.99, 42);
    expect(sarsa.meanEpisodeReturnLast50).toBeGreaterThan(ql.meanEpisodeReturnLast50);
    expect(sarsa.greedyPath[sarsa.greedyPath.length - 1]).toEqual([3, 11]);
    expect(ql.greedyPath[ql.greedyPath.length - 1]).toEqual([3, 11]);
  });

  it('47. Frame Problem: STRIPS actions mutate only declared fluents and avoid O(A*F) axiom blowup', () => {
    const next = ROBOT_ACTIONS[0].apply(INITIAL_WORLD_FLUENTS);
    expect(next.robotLocation).toBe('BayA');
    expect(next.boxAColor).toBe(INITIAL_WORLD_FLUENTS.boxAColor);
    expect(computeNaiveFrameAxiomsCount(20, 50, 1)).toBe(980);
  });

  it('48. Cart-Pole: demo feedback controller balances inverted pendulum for 250+ steps', () => {
    let s = createCartPoleState(0.06);
    for (let i = 0; i < 250; i++) {
      s = stepCartPole(s, computeDemoControllerForce(s), 9.8, 0.02);
    }
    expect(s.failed).toBe(false);
    expect(s.stepsSurvived).toBe(250);
  });

  it('49. Iterated Prisoner Dilemma: mutual cooperation beats mutual defection and tournament ranks strategies', () => {
    const coop = playIPDMatch('tit-for-tat', 'tit-for-tat', 20);
    const def = playIPDMatch('always-defect', 'always-defect', 20);
    expect(coop.scoreA).toBe(60);
    expect(def.scoreA).toBe(20);
    const ranking = runIPDTournament(
      ['always-cooperate', 'always-defect', 'tit-for-tat', 'grudger', 'pavlov'],
      25
    );
    expect(ranking[0].totalScore).toBeGreaterThan(0);
  });

  it('50. CoastRunners Glitch: naive agent farms high buoy score without finishing race; aligned finishes race', () => {
    let naive = createCoastRunnersState('naive-reward-hacker');
    for (let i = 0; i < 180; i++) naive = stepCoastRunners(naive);
    expect(naive.score).toBeGreaterThan(20);
    expect(naive.finishedRace).toBe(false);

    let aligned = createCoastRunnersState('aligned-potential');
    for (let i = 0; i < 220 && !aligned.finishedRace; i++) aligned = stepCoastRunners(aligned);
    expect(aligned.finishedRace).toBe(true);
    expect(aligned.lapProgressPct).toBe(100);
  });

  it('51. Moravec Paradox: evaluates symbolic puzzle and profiles distinct human/AI bottlenecks', () => {
    expect(evaluateSymbolicEquationPuzzle(5)).toBe(true);
    expect(evaluateSymbolicEquationPuzzle(4)).toBe(false);
    expect(MORAVEC_PROFILES.length).toBe(4);
  });
});
