import type { ChallengeMeta, ChallengeProgressRecord, DomainId } from '@/types/challenge';
import { DOMAINS } from '@/data/domains';

export interface DomainMasteryStats {
  domainId: DomainId;
  completed: number;
  total: number;
  averageScore: number;
  masteryPercent: number;
  levelLabel: 'Novice' | 'Apprentice' | 'Engineer' | 'Principal';
}

export function getMasteryLevelLabel(percent: number): DomainMasteryStats['levelLabel'] {
  if (percent >= 90) return 'Principal';
  if (percent >= 65) return 'Engineer';
  if (percent >= 30) return 'Apprentice';
  return 'Novice';
}

/**
 * Transparent mastery formula:
 * 70% completion ratio within the domain + 30% quality (average best score on completed challenges).
 */
export function calculateDomainMastery(
  domainId: DomainId,
  challenges: ChallengeMeta[],
  records: Record<string, ChallengeProgressRecord>
): DomainMasteryStats {
  const domainChallenges = challenges.filter((c) => c.domain === domainId);
  const total = domainChallenges.length;
  const completedRecords = domainChallenges
    .map((c) => records[c.id])
    .filter((r): r is ChallengeProgressRecord => Boolean(r?.completed));

  const completed = completedRecords.length;
  const averageScore =
    completed > 0
      ? Math.round(completedRecords.reduce((acc, r) => acc + r.bestScore, 0) / completed)
      : 0;

  const completionRatio = total > 0 ? completed / total : 0;
  const masteryPercent =
    completed === 0 ? 0 : Math.round(completionRatio * 70 + (averageScore / 100) * 30 * completionRatio);

  return {
    domainId,
    completed,
    total,
    averageScore,
    masteryPercent,
    levelLabel: getMasteryLevelLabel(masteryPercent),
  };
}

export function calculateOverallMastery(
  challenges: ChallengeMeta[],
  records: Record<string, ChallengeProgressRecord>
) {
  const domainStats = DOMAINS.map((d) => calculateDomainMastery(d.id, challenges, records));
  const totalChallenges = challenges.length;
  const totalCompleted = domainStats.reduce((sum, s) => sum + s.completed, 0);
  const overallPercent =
    totalChallenges > 0
      ? Math.round(domainStats.reduce((sum, s) => sum + s.masteryPercent, 0) / domainStats.length)
      : 0;

  return {
    totalChallenges,
    totalCompleted,
    overallPercent,
    domainStats,
  };
}
