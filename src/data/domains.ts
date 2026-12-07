import type { DomainInfo } from '@/types/challenge';

export const DOMAINS: DomainInfo[] = [
  {
    id: 'logic-systems',
    code: 'DOMAIN A',
    name: 'Logic & Systems Engineering',
    shortName: 'Logic & Systems',
    description:
      'Decision trees, minimax optimization, state-space constraints, indirect observation, and probabilistic inference under strict resource budgets.',
    accentColor: '#1474e0',
    challengeCount: 10,
    iconName: 'Cpu',
  },
  {
    id: 'computer-science',
    code: 'DOMAIN B',
    name: 'Computer Science & Software Engineering',
    shortName: 'Computer Science',
    description:
      'Combinatorial optimization, concurrency & synchronization primitives, distributed consensus, computability limits, and recursion.',
    accentColor: '#2589ff',
    challengeCount: 10,
    iconName: 'Binary',
  },
  {
    id: 'mechanical-physics',
    code: 'DOMAIN C',
    name: 'Mechanical, Civil & Physics Engineering',
    shortName: 'Mechanical & Physics',
    description:
      'Aeroelasticity, buoyancy & Archimedes equilibrium, centre-of-mass statics, variational calculus, kinematics, and rotational fluid dynamics.',
    accentColor: '#d97706',
    challengeCount: 10,
    iconName: 'Cog',
  },
  {
    id: 'electrical-math',
    code: 'DOMAIN D',
    name: 'Electrical & Mathematical Engineering',
    shortName: 'Electrical & Math',
    description:
      'Resistor networks & nodal analysis, capacitive energy transients, Eulerian graph theory, countable infinities, and planar coloring.',
    accentColor: '#3ea80d',
    challengeCount: 10,
    iconName: 'Zap',
  },
  {
    id: 'artificial-intelligence',
    code: 'DOMAIN E',
    name: 'Artificial Intelligence & Machine Learning',
    shortName: 'AI & Machine Learning',
    description:
      'State-space search, reinforcement learning, neural decision boundaries, game theory, AI alignment, reward hacking, and cognitive philosophy.',
    accentColor: '#40436c',
    challengeCount: 11,
    iconName: 'BrainCircuit',
  },
];

export const DOMAIN_MAP = Object.fromEntries(DOMAINS.map((d) => [d.id, d])) as Record<
  DomainInfo['id'],
  DomainInfo
>;
