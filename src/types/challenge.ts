export type DomainId =
  | 'logic-systems'
  | 'computer-science'
  | 'mechanical-physics'
  | 'electrical-math'
  | 'artificial-intelligence';

export type Difficulty = 'Foundational' | 'Intermediate' | 'Advanced' | 'Expert';

export type GamePhase = 'intro' | 'predict' | 'play' | 'analysis' | 'complete';

export interface DomainInfo {
  id: DomainId;
  code: string;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  challengeCount: number;
  iconName: 'Cpu' | 'Binary' | 'Cog' | 'Zap' | 'BrainCircuit';
}

export interface PredictionPrompt {
  question: string;
  options: { id: string; label: string }[];
  explanation: string;
  /** Optional key of an option if there is a canonical answer; null for open philosophical debates */
  recommendedOptionId: string | null;
}

export interface HintStages {
  conceptual: string;
  direction: string;
  specific: string;
  fullExplanation: string;
}

export interface ReplayEvent {
  id: string;
  step: number;
  timestamp: number;
  action: string;
  detail: string;
  status: 'valid' | 'suboptimal' | 'invalid' | 'info';
  stateSnapshot?: unknown;
}

export interface ChallengeResultSummary {
  completed: boolean;
  score: number; // 0-100
  moves: number;
  optimalMoves?: number;
  elapsedSeconds: number;
  hintsUsed: number;
  predictionMade?: string;
  predictionCorrect?: boolean | null;
  summaryText: string;
  optimalComparison?: string;
}

export interface ChallengeMeta {
  id: string;
  number: number; // 1..51
  slug: string;
  title: string;
  domain: DomainId;
  difficulty: Difficulty;
  estimatedMinutes: number;
  shortSummary: string;
  problemStatement: string;
  learningObjectives: string[];
  conceptTags: string[];
  instructions: string[];
  assumptions: string[];
  limitations: string[];
  supportsReverseMode?: boolean;
  supportsCustomMode?: boolean;
  prediction: PredictionPrompt;
  hints: HintStages;
  deepExplanation: {
    coreConcept: string;
    mathematicalOrPhysicalBasis: string;
    realWorldEngineering: string;
    commonMisconception: string;
  };
}

export interface ChallengeGameProps {
  meta: ChallengeMeta;
  xrayEnabled: boolean;
  reverseMode: boolean;
  customMode: boolean;
  onLogEvent: (event: Omit<ReplayEvent, 'id' | 'step' | 'timestamp'>) => void;
  onComplete: (result: ChallengeResultSummary) => void;
  onAttempt?: () => void;
}

export interface ChallengeProgressRecord {
  challengeId: string;
  completed: boolean;
  bestScore: number;
  attempts: number;
  bestTimeSeconds: number | null;
  bestMoves: number | null;
  hintsUsedMin: number | null;
  lastPlayedAt: string;
  lastPrediction?: string;
  favorite?: boolean;
}

export interface EarnedBadge {
  id: string;
  title: string;
  description: string;
  earnedAt: string;
}
