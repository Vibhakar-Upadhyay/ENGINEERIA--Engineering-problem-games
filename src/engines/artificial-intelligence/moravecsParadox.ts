export interface MoravecTaskProfile {
  id: 'symbolic' | 'vision' | 'navigation' | 'dexterity';
  title: string;
  humanEase: number; // 1..10
  classicalSymbolicAiEase: number; // 1..10
  bottleneckNote: string;
}

export const MORAVEC_PROFILES: MoravecTaskProfile[] = [
  {
    id: 'symbolic',
    title: '1. Formal Logic & Tic-Tac-Toe / Algebra',
    humanEase: 5,
    classicalSymbolicAiEase: 10,
    bottleneckNote: 'Compact discrete state space; deterministic tree search solves effortlessly.',
  },
  {
    id: 'vision',
    title: '2. Occluded Noisy Object Recognition',
    humanEase: 10,
    classicalSymbolicAiEase: 2,
    bottleneckNote: '500M years of visual cortex parallel evolution vs brittle pixel-rule matching.',
  },
  {
    id: 'navigation',
    title: '3. Dynamic Cluttered Room Navigation',
    humanEase: 9,
    classicalSymbolicAiEase: 3,
    bottleneckNote: 'Requires continuous partial-observability fusion and real-time obstacle anticipation.',
  },
  {
    id: 'dexterity',
    title: '4. Continuous Fine Sensorimotor Tracking',
    humanEase: 9,
    classicalSymbolicAiEase: 2,
    bottleneckNote: 'High-frequency closed-loop inverse dynamics & tactile feedback loops.',
  },
];

export function evaluateSymbolicEquationPuzzle(answer: number): boolean {
  // 3x + 7 = 22 => x = 5
  return answer === 5;
}
