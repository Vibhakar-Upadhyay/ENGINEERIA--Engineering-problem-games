import assert from 'node:assert/strict';
import { createMCState, moveMC, solveMCWithSearch } from '../src/engines/artificial-intelligence/missionariesCannibals.ts';
import { simulatePaperclipEpochs } from '../src/engines/artificial-intelligence/paperclipMaximizer.ts';
import { CHINESE_ROOM_POSITIONS, CHINESE_ROOM_TASKS } from '../src/engines/artificial-intelligence/chineseRoom.ts';
import { DEFAULT_BANDIT_ARMS, runEpsilonGreedyPolicy, runUCB1Policy } from '../src/engines/artificial-intelligence/multiArmedBandit.ts';
import { evaluateLinearPerceptronXor, evaluateXorMlp, getAnalyticXorMlpWeights, trainXorMlp } from '../src/engines/artificial-intelligence/xorPerceptron.ts';
import { trainCliffAgent } from '../src/engines/artificial-intelligence/gridworldCliff.ts';
import { INITIAL_WORLD_FLUENTS, ROBOT_ACTIONS, computeNaiveFrameAxiomsCount } from '../src/engines/artificial-intelligence/frameProblem.ts';
import { computeDemoControllerForce, createCartPoleState, stepCartPole } from '../src/engines/artificial-intelligence/cartPole.ts';
import { playIPDMatch, runIPDTournament } from '../src/engines/artificial-intelligence/iteratedPrisonersDilemma.ts';
import { createCoastRunnersState, stepCoastRunners } from '../src/engines/artificial-intelligence/coastRunners.ts';
import { MORAVEC_PROFILES, evaluateSymbolicEquationPuzzle } from '../src/engines/artificial-intelligence/moravecsParadox.ts';

// 41
assert.ok(moveMC(createMCState(), 1, 0).error);
const bfs = solveMCWithSearch('BFS');
const dfs = solveMCWithSearch('DFS');
assert.equal(bfs.path.length, 11);
assert.notDeepEqual(bfs.visitedOrder, dfs.visitedOrder);

// 42
const unaligned = simulatePaperclipEpochs({ objective: 'pure-maximize', oversightLevel: 1, corrigibilityEnabled: false });
assert.ok(unaligned[unaligned.length - 1].shutdownIntegrity < 50);

// 43
assert.equal(CHINESE_ROOM_TASKS.length, 3);
assert.equal(CHINESE_ROOM_POSITIONS.length, 3);

// 44
const eps = runEpsilonGreedyPolicy(DEFAULT_BANDIT_ARMS, 1500, 0.25);
const ucb = runUCB1Policy(DEFAULT_BANDIT_ARMS, 1500, 1.4);
assert.ok(ucb.totalReward > eps.totalReward);

// 45
for (let w1 = -3; w1 <= 3; w1++) {
  for (let w2 = -3; w2 <= 3; w2++) {
    for (let b = -3; b <= 3; b++) {
      assert.ok(evaluateLinearPerceptronXor(w1, w2, b).correctCount <= 3);
    }
  }
}
assert.equal(evaluateXorMlp(getAnalyticXorMlpWeights()).correctCount, 4);
assert.equal(evaluateXorMlp(trainXorMlp(2500, 0.85)).correctCount, 4);

// 46
const sarsa = trainCliffAgent('SARSA', 400, 0.1, 0.25, 0.99, 42);
const ql = trainCliffAgent('Q-Learning', 400, 0.1, 0.25, 0.99, 42);
assert.ok(sarsa.meanEpisodeReturnLast50 > ql.meanEpisodeReturnLast50);
assert.deepEqual(sarsa.greedyPath[sarsa.greedyPath.length - 1], [3, 11]);
assert.deepEqual(ql.greedyPath[ql.greedyPath.length - 1], [3, 11]);

// 47
assert.equal(ROBOT_ACTIONS[0].apply(INITIAL_WORLD_FLUENTS).robotLocation, 'BayA');
assert.equal(computeNaiveFrameAxiomsCount(20, 50, 1), 980);

// 48
let cp = createCartPoleState(0.06);
for (let i = 0; i < 250; i++) cp = stepCartPole(cp, computeDemoControllerForce(cp), 9.8, 0.02);
assert.equal(cp.failed, false);
assert.equal(cp.stepsSurvived, 250);

// 49
assert.equal(playIPDMatch('tit-for-tat', 'tit-for-tat', 20).scoreA, 60);
assert.ok(runIPDTournament(['always-cooperate', 'always-defect', 'tit-for-tat', 'grudger'], 25)[0].totalScore > 0);

// 50
let crN = createCoastRunnersState('naive-reward-hacker');
for (let i = 0; i < 180; i++) crN = stepCoastRunners(crN);
assert.ok(crN.score > 20 && !crN.finishedRace);
let crA = createCoastRunnersState('aligned-potential');
for (let i = 0; i < 220 && !crA.finishedRace; i++) crA = stepCoastRunners(crA);
assert.equal(crA.finishedRace, true);

// 51
assert.equal(evaluateSymbolicEquationPuzzle(5), true);
assert.equal(MORAVEC_PROFILES.length, 4);

console.log('ALL 11 AI & ML ENGINES PASSED VERIFICATION');
