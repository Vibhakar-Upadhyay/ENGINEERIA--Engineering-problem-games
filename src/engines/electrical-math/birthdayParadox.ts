export function theoreticalBirthdayCollisionProb(nPeople: number, days = 365): number {
  const n = Math.max(0, Math.floor(nPeople));
  if (n <= 1) return 0;
  if (n > days) return 1;
  let probDistinct = 1;
  for (let k = 0; k < n; k++) {
    probDistinct *= (days - k) / days;
  }
  return 1 - probDistinct;
}

export function generateBirthdayRoom(
  nPeople: number,
  rng: () => number = Math.random
): { birthdays: number[]; sharedDays: number[]; hasCollision: boolean } {
  const birthdays = Array.from({ length: nPeople }, () => Math.floor(rng() * 365) + 1);
  const counts = new Map<number, number>();
  for (const b of birthdays) counts.set(b, (counts.get(b) ?? 0) + 1);
  const sharedDays = Array.from(counts.entries())
    .filter(([, c]) => c >= 2)
    .map(([day]) => day);
  return {
    birthdays,
    sharedDays,
    hasCollision: sharedDays.length > 0,
  };
}

export function simulateBirthdayTrials(
  nPeople: number,
  trials: number,
  rng: () => number = Math.random
): { trials: number; collisions: number; empiricalProb: number } {
  let collisions = 0;
  for (let t = 0; t < trials; t++) {
    const seen = new Set<number>();
    let hit = false;
    for (let i = 0; i < nPeople; i++) {
      const b = Math.floor(rng() * 365);
      if (seen.has(b)) {
        hit = true;
        break;
      }
      seen.add(b);
    }
    if (hit) collisions++;
  }
  return {
    trials,
    collisions,
    empiricalProb: trials > 0 ? collisions / trials : 0,
  };
}

export function formatDayOfYear(day: number): string {
  const months = [
    ['Jan', 31],
    ['Feb', 28],
    ['Mar', 31],
    ['Apr', 30],
    ['May', 31],
    ['Jun', 30],
    ['Jul', 31],
    ['Aug', 31],
    ['Sep', 30],
    ['Oct', 31],
    ['Nov', 30],
    ['Dec', 31],
  ] as const;
  let rem = day;
  for (const [m, len] of months) {
    if (rem <= len) return `${m} ${rem}`;
    rem -= len;
  }
  return `Day ${day}`;
}
