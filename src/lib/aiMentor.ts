import { ChallengeMeta, HintStages } from '@/types/challenge';

export type HintLevel = 0 | 1 | 2 | 3 | 4;

export interface MentorStageInfo {
  level: 1 | 2 | 3 | 4;
  label: string;
  key: keyof HintStages;
}

export const MENTOR_STAGES: MentorStageInfo[] = [
  { level: 1, label: 'Stage 1: Conceptual Clue', key: 'conceptual' },
  { level: 2, label: 'Stage 2: Strategic Direction', key: 'direction' },
  { level: 3, label: 'Stage 3: Specific Guidance', key: 'specific' },
  { level: 4, label: 'Stage 4: Full Explanation', key: 'fullExplanation' },
];

/**
 * Clean optional AI-provider interface for future server-side integration.
 * No API keys or external calls are used in the offline-first v1 platform.
 */
export interface MentorProvider {
  readonly id: string;
  readonly isExternal: boolean;
  getHint(challenge: ChallengeMeta, stage: 1 | 2 | 3 | 4): Promise<string>;
}

export class DeterministicLocalMentor implements MentorProvider {
  readonly id = 'local-deterministic-mentor';
  readonly isExternal = false;

  async getHint(challenge: ChallengeMeta, stage: 1 | 2 | 3 | 4): Promise<string> {
    const info = MENTOR_STAGES.find((s) => s.level === stage) ?? MENTOR_STAGES[0];
    return challenge.hints[info.key];
  }
}

export const localMentor = new DeterministicLocalMentor();
