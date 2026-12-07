export interface MontyHallRound {
  prizeDoor: number; // 0, 1, 2 (or 0..N-1)
  initialPick: number;
  hostOpened: number;
  finalPick: number;
  switched: boolean;
  won: boolean;
}

export interface MontyHallStats {
  stayPlayed: number;
  stayWins: number;
  switchPlayed: number;
  switchWins: number;
}

/**
 * Host ALWAYS knows the prize location and NEVER opens the player's door or the prize door.
 */
export function selectHostDoor(
  doorCount: number,
  prizeDoor: number,
  playerPick: number,
  rng: () => number = Math.random
): number {
  const candidates: number[] = [];
  for (let d = 0; d < doorCount; d++) {
    if (d !== playerPick && d !== prizeDoor) {
      candidates.push(d);
    }
  }
  if (candidates.length === 0) {
    throw new Error('No valid goat door available for host to open.');
  }
  return candidates[Math.floor(rng() * candidates.length)];
}

/**
 * For N doors where host opens (N-2) goat doors leaving 1 unchosen closed door,
 * theoretical probability of winning on Switch is (N-1)/N, Stay is 1/N.
 */
export function theoreticalSwitchWinProb(doorCount = 3): number {
  return (doorCount - 1) / doorCount;
}

export function theoreticalStayWinProb(doorCount = 3): number {
  return 1 / doorCount;
}

export function simulateMontyHallBatch(
  trials: number,
  doorCount = 3,
  rng: () => number = Math.random
): MontyHallStats {
  let stayPlayed = 0;
  let stayWins = 0;
  let switchPlayed = 0;
  let switchWins = 0;

  for (let i = 0; i < trials; i++) {
    const prize = Math.floor(rng() * doorCount);
    const pick = Math.floor(rng() * doorCount);
    // Host opens N-2 goat doors, leaving 1 alternate door
    let alternateDoor = -1;
    if (pick === prize) {
      const others = Array.from({ length: doorCount }, (_, d) => d).filter((d) => d !== pick);
      alternateDoor = others[Math.floor(rng() * others.length)];
    } else {
      alternateDoor = prize;
    }

    // Half stay, half switch (or evaluate both strategies cleanly across trials)
    if (i % 2 === 0) {
      stayPlayed++;
      if (pick === prize) stayWins++;
    } else {
      switchPlayed++;
      if (alternateDoor === prize) switchWins++;
    }
  }

  return { stayPlayed, stayWins, switchPlayed, switchWins };
}
