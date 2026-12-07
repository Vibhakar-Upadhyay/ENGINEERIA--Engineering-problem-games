import type { ChallengeMeta, DomainId } from '@/types/challenge';
import { LOGIC_SYSTEMS_CHALLENGES } from './challenges/logicSystems';
import { COMPUTER_SCIENCE_CHALLENGES } from './challenges/computerScience';
import { MECHANICAL_PHYSICS_CHALLENGES } from './challenges/mechanicalPhysics';
import { ELECTRICAL_MATH_CHALLENGES } from './challenges/electricalMath';
import { ARTIFICIAL_INTELLIGENCE_CHALLENGES } from './challenges/artificialIntelligence';

export const CHALLENGE_REGISTRY: ChallengeMeta[] = [
  ...LOGIC_SYSTEMS_CHALLENGES,
  ...COMPUTER_SCIENCE_CHALLENGES,
  ...MECHANICAL_PHYSICS_CHALLENGES,
  ...ELECTRICAL_MATH_CHALLENGES,
  ...ARTIFICIAL_INTELLIGENCE_CHALLENGES,
];

export const CHALLENGE_BY_ID: Record<string, ChallengeMeta> = Object.fromEntries(
  CHALLENGE_REGISTRY.map((c) => [c.id, c])
);

export const CHALLENGE_BY_SLUG: Record<string, ChallengeMeta> = Object.fromEntries(
  CHALLENGE_REGISTRY.map((c) => [c.slug, c])
);

export function getChallengeByIdOrSlug(idOrSlug: string | undefined): ChallengeMeta | undefined {
  if (!idOrSlug) return undefined;
  return CHALLENGE_BY_ID[idOrSlug] ?? CHALLENGE_BY_SLUG[idOrSlug];
}

export function getChallengesByDomain(domain: DomainId): ChallengeMeta[] {
  return CHALLENGE_REGISTRY.filter((c) => c.domain === domain);
}

export function getNextChallenge(currentId: string): ChallengeMeta | undefined {
  const idx = CHALLENGE_REGISTRY.findIndex((c) => c.id === currentId);
  if (idx < 0 || idx + 1 >= CHALLENGE_REGISTRY.length) return undefined;
  return CHALLENGE_REGISTRY[idx + 1];
}
