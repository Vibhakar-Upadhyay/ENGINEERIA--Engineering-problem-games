import { create } from 'zustand';
import { ChallengeProgressRecord, ChallengeResultSummary, EarnedBadge } from '@/types/challenge';
import {
  CURRENT_SCHEMA_VERSION,
  PersistedProgressData,
  createEmptyProgressData,
  parseProgressData,
  safeLoadProgress,
  safeSaveProgress,
} from '@/lib/validation/storage';
import { CHALLENGE_REGISTRY } from '@/data/challengeRegistry';

export interface ProgressState {
  records: Record<string, ChallengeProgressRecord>;
  badges: EarnedBadge[];
  lastResult: { challengeId: string; result: ChallengeResultSummary } | null;
  recordAttempt: (challengeId: string, prediction?: string) => void;
  recordCompletion: (challengeId: string, result: ChallengeResultSummary) => void;
  toggleFavorite: (challengeId: string) => void;
  resetProgress: () => void;
  exportJson: () => string;
  importJson: (jsonText: string) => { ok: boolean; error?: string };
}

function evaluateBadges(
  records: Record<string, ChallengeProgressRecord>,
  existing: EarnedBadge[]
): EarnedBadge[] {
  const map = new Map(existing.map((b) => [b.id, b]));
  const now = new Date().toISOString();
  const completedIds = Object.values(records)
    .filter((r) => r.completed)
    .map((r) => r.challengeId);

  const award = (id: string, title: string, description: string) => {
    if (!map.has(id)) {
      map.set(id, { id, title, description, earnedAt: now });
    }
  };

  if (completedIds.length >= 1) {
    award('first-spark', 'First Experiment', 'Completed your first engineering challenge.');
  }
  if (completedIds.length >= 10) {
    award('lab-apprentice', 'Lab Apprentice', 'Completed 10 distinct engineering challenges.');
  }
  if (completedIds.length >= 25) {
    award('senior-analyst', 'Senior Systems Analyst', 'Completed 25 distinct engineering challenges.');
  }
  if (completedIds.length >= 51) {
    award('master-architect', 'Grand Engineer of Engineeria', 'Completed all 51 challenges across all five domains.');
  }

  const zeroHintHighScores = Object.values(records).filter(
    (r) => r.completed && r.bestScore >= 95 && r.hintsUsedMin === 0
  );
  if (zeroHintHighScores.length >= 5) {
    award('independent-mind', 'Independent Theorist', 'Scored 95+ without hints on 5 challenges.');
  }

  const domainsCovered = new Set(
    completedIds
      .map((id) => CHALLENGE_REGISTRY.find((c) => c.id === id)?.domain)
      .filter(Boolean)
  );
  if (domainsCovered.size === 5) {
    award('polymath', 'Cross-Domain Polymath', 'Completed at least one challenge in every domain.');
  }

  return Array.from(map.values());
}

const initialData = safeLoadProgress();

export const useProgressStore = create<ProgressState>((set, get) => ({
  records: initialData.records,
  badges: initialData.badges,
  lastResult: null,

  recordAttempt: (challengeId, prediction) => {
    const prev = get().records[challengeId];
    const nextRecord: ChallengeProgressRecord = {
      challengeId,
      completed: prev?.completed ?? false,
      bestScore: prev?.bestScore ?? 0,
      attempts: (prev?.attempts ?? 0) + 1,
      bestTimeSeconds: prev?.bestTimeSeconds ?? null,
      bestMoves: prev?.bestMoves ?? null,
      hintsUsedMin: prev?.hintsUsedMin ?? null,
      lastPlayedAt: new Date().toISOString(),
      lastPrediction: prediction ?? prev?.lastPrediction,
      favorite: prev?.favorite ?? false,
    };
    const nextRecords = { ...get().records, [challengeId]: nextRecord };
    set({ records: nextRecords });
    safeSaveProgress({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      records: nextRecords,
      badges: get().badges,
      updatedAt: new Date().toISOString(),
    });
  },

  recordCompletion: (challengeId, result) => {
    const prev = get().records[challengeId];
    const bestScore = Math.max(prev?.bestScore ?? 0, result.score);
    const bestTimeSeconds =
      prev?.bestTimeSeconds != null
        ? Math.min(prev.bestTimeSeconds, result.elapsedSeconds)
        : result.elapsedSeconds;
    const bestMoves =
      prev?.bestMoves != null ? Math.min(prev.bestMoves, result.moves) : result.moves;
    const hintsUsedMin =
      prev?.hintsUsedMin != null ? Math.min(prev.hintsUsedMin, result.hintsUsed) : result.hintsUsed;

    const nextRecord: ChallengeProgressRecord = {
      challengeId,
      completed: (prev?.completed ?? false) || result.completed,
      bestScore,
      attempts: prev?.attempts ? prev.attempts : 1,
      bestTimeSeconds,
      bestMoves,
      hintsUsedMin,
      lastPlayedAt: new Date().toISOString(),
      lastPrediction: result.predictionMade ?? prev?.lastPrediction,
      favorite: prev?.favorite ?? false,
    };

    const nextRecords = { ...get().records, [challengeId]: nextRecord };
    const nextBadges = evaluateBadges(nextRecords, get().badges);

    set({
      records: nextRecords,
      badges: nextBadges,
      lastResult: { challengeId, result },
    });

    safeSaveProgress({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      records: nextRecords,
      badges: nextBadges,
      updatedAt: new Date().toISOString(),
    });
  },

  toggleFavorite: (challengeId) => {
    const prev = get().records[challengeId];
    const nextRecord: ChallengeProgressRecord = prev
      ? { ...prev, favorite: !prev.favorite }
      : {
          challengeId,
          completed: false,
          bestScore: 0,
          attempts: 0,
          bestTimeSeconds: null,
          bestMoves: null,
          hintsUsedMin: null,
          lastPlayedAt: new Date().toISOString(),
          favorite: true,
        };
    const nextRecords = { ...get().records, [challengeId]: nextRecord };
    set({ records: nextRecords });
    safeSaveProgress({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      records: nextRecords,
      badges: get().badges,
      updatedAt: new Date().toISOString(),
    });
  },

  resetProgress: () => {
    const empty = createEmptyProgressData();
    set({ records: empty.records, badges: empty.badges, lastResult: null });
    safeSaveProgress(empty);
  },

  exportJson: () => {
    const payload: PersistedProgressData = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      records: get().records,
      badges: get().badges,
      updatedAt: new Date().toISOString(),
    };
    return JSON.stringify(payload, null, 2);
  },

  importJson: (jsonText) => {
    try {
      const parsed = JSON.parse(jsonText) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== CURRENT_SCHEMA_VERSION) {
        return { ok: false, error: 'Invalid backup format or unsupported schema version.' };
      }
      const validated = parseProgressData(jsonText);
      set({ records: validated.records, badges: validated.badges });
      safeSaveProgress(validated);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Malformed JSON file.' };
    }
  },
}));
