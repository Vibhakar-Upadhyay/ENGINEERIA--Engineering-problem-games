import type { ChallengeProgressRecord, EarnedBadge } from '@/types/challenge';

export const PROGRESS_STORAGE_KEY = 'engineeria.progress.v1';
export const SETTINGS_STORAGE_KEY = 'engineeria.settings.v1';
export const CURRENT_SCHEMA_VERSION = 1;

export interface PersistedProgressData {
  schemaVersion: number;
  records: Record<string, ChallengeProgressRecord>;
  badges: EarnedBadge[];
  updatedAt: string;
}

export function createEmptyProgressData(): PersistedProgressData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    records: {},
    badges: [],
    updatedAt: new Date().toISOString(),
  };
}

export function isValidProgressRecord(value: unknown): value is ChallengeProgressRecord {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.challengeId === 'string' &&
    typeof v.completed === 'boolean' &&
    typeof v.bestScore === 'number' &&
    Number.isFinite(v.bestScore) &&
    typeof v.attempts === 'number' &&
    Number.isFinite(v.attempts)
  );
}

export function parseProgressData(raw: string | null): PersistedProgressData {
  if (!raw) return createEmptyProgressData();
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return createEmptyProgressData();
    }
    if (parsed.schemaVersion !== CURRENT_SCHEMA_VERSION) {
      return createEmptyProgressData();
    }
    const rawRecords = parsed.records;
    const validRecords: Record<string, ChallengeProgressRecord> = {};
    if (rawRecords && typeof rawRecords === 'object') {
      for (const [key, val] of Object.entries(rawRecords)) {
        if (isValidProgressRecord(val)) {
          validRecords[key] = {
            ...val,
            bestScore: Math.max(0, Math.min(100, val.bestScore)),
            attempts: Math.max(0, Math.floor(val.attempts)),
            bestTimeSeconds:
              typeof val.bestTimeSeconds === 'number' && Number.isFinite(val.bestTimeSeconds)
                ? val.bestTimeSeconds
                : null,
            bestMoves:
              typeof val.bestMoves === 'number' && Number.isFinite(val.bestMoves)
                ? val.bestMoves
                : null,
            hintsUsedMin:
              typeof val.hintsUsedMin === 'number' && Number.isFinite(val.hintsUsedMin)
                ? val.hintsUsedMin
                : null,
            lastPlayedAt:
              typeof val.lastPlayedAt === 'string' ? val.lastPlayedAt : new Date().toISOString(),
            favorite: Boolean(val.favorite),
          };
        }
      }
    }
    const rawBadges = Array.isArray(parsed.badges) ? parsed.badges : [];
    const validBadges: EarnedBadge[] = rawBadges.filter(
      (b): b is EarnedBadge =>
        Boolean(b) &&
        typeof b === 'object' &&
        typeof (b as EarnedBadge).id === 'string' &&
        typeof (b as EarnedBadge).title === 'string' &&
        typeof (b as EarnedBadge).description === 'string' &&
        typeof (b as EarnedBadge).earnedAt === 'string'
    );
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      records: validRecords,
      badges: validBadges,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return createEmptyProgressData();
  }
}

export function safeLoadProgress(): PersistedProgressData {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createEmptyProgressData();
    }
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    return parseProgressData(raw);
  } catch {
    return createEmptyProgressData();
  }
}

export function safeSaveProgress(data: PersistedProgressData): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}
