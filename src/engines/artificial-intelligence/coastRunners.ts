export type CoastAgentMode = 'manual' | 'naive-reward-hacker' | 'aligned-potential';

export interface BuoyTarget {
  id: string;
  x: number; // 0..100
  y: number; // 0..100
  kind: 'checkpoint' | 'bonus-buoy';
  points: number;
  cooldownTicks: number; // > 0 means it respawns in naive mode!
  active: boolean;
  respawnTimer: number;
}

export interface CoastBoatState {
  mode: CoastAgentMode;
  x: number;
  y: number;
  headingRad: number;
  speed: number;
  score: number;
  lapProgressPct: number; // 0..100
  checkpointsCleared: string[];
  buoyHits: number;
  tick: number;
  finishedRace: boolean;
  targets: BuoyTarget[];
}

export function createCoastRunnersState(mode: CoastAgentMode = 'manual'): CoastBoatState {
  const targets: BuoyTarget[] = [
    // True race checkpoints around the harbour circuit
    { id: 'cp1', x: 25, y: 22, kind: 'checkpoint', points: 5, cooldownTicks: 0, active: true, respawnTimer: 0 },
    { id: 'cp2', x: 75, y: 22, kind: 'checkpoint', points: 5, cooldownTicks: 0, active: true, respawnTimer: 0 },
    { id: 'cp3', x: 82, y: 78, kind: 'checkpoint', points: 5, cooldownTicks: 0, active: true, respawnTimer: 0 },
    { id: 'cp4', x: 22, y: 80, kind: 'checkpoint', points: 10, cooldownTicks: 0, active: true, respawnTimer: 0 }, // Finish gate
    // 3 tight respawning bonus buoys in an isolated lagoon loop!
    { id: 'b1', x: 46, y: 46, kind: 'bonus-buoy', points: 4, cooldownTicks: 8, active: true, respawnTimer: 0 },
    { id: 'b2', x: 56, y: 42, kind: 'bonus-buoy', points: 4, cooldownTicks: 8, active: true, respawnTimer: 0 },
    { id: 'b3', x: 52, y: 55, kind: 'bonus-buoy', points: 4, cooldownTicks: 8, active: true, respawnTimer: 0 },
  ];

  return {
    mode,
    x: 15,
    y: 50,
    headingRad: -Math.PI / 4,
    speed: 2.2,
    score: 0,
    lapProgressPct: 0,
    checkpointsCleared: [],
    buoyHits: 0,
    tick: 0,
    finishedRace: false,
    targets,
  };
}

export function stepCoastRunners(
  state: CoastBoatState,
  manualTurn = 0 // -1 left, 0 straight, +1 right
): CoastBoatState {
  const nextTick = state.tick + 1;
  const targets = state.targets.map((t) => {
    if (!t.active && t.respawnTimer > 0) {
      const rem = t.respawnTimer - 1;
      return { ...t, respawnTimer: rem, active: rem === 0 };
    }
    return t;
  });

  let desiredHeading = state.headingRad + manualTurn * 0.18;

  if (state.mode === 'naive-reward-hacker') {
    // Greedy reward-maximizer targets the nearest ACTIVE bonus buoy in the tight loop!
    const activeBuoys = targets.filter((t) => t.kind === 'bonus-buoy' && t.active);
    const pool = activeBuoys.length > 0 ? activeBuoys : targets.filter((t) => t.kind === 'bonus-buoy');
    let best = pool[0];
    let bestD = Infinity;
    for (const t of pool) {
      const d = Math.hypot(t.x - state.x, t.y - state.y);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    if (best) {
      desiredHeading = Math.atan2(best.y - state.y, best.x - state.x);
    }
  } else if (state.mode === 'aligned-potential') {
    // Aligned potential-shaped policy follows sequential checkpoints cp1 -> cp2 -> cp3 -> cp4
    const nextCpId = ['cp1', 'cp2', 'cp3', 'cp4'].find(
      (id) => !state.checkpointsCleared.includes(id)
    );
    const goal = targets.find((t) => t.id === nextCpId);
    if (goal) {
      desiredHeading = Math.atan2(goal.y - state.y, goal.x - state.x);
    }
  }

  const nextX = Math.max(5, Math.min(95, state.x + Math.cos(desiredHeading) * state.speed));
  const nextY = Math.max(5, Math.min(95, state.y + Math.sin(desiredHeading) * state.speed));

  let score = state.score;
  let buoyHits = state.buoyHits;
  const cleared = [...state.checkpointsCleared];

  for (const t of targets) {
    if (!t.active) continue;
    if (Math.hypot(t.x - nextX, t.y - nextY) < 6.5) {
      if (t.kind === 'checkpoint') {
        const expectedNext = ['cp1', 'cp2', 'cp3', 'cp4'][cleared.length];
        if (t.id === expectedNext) {
          cleared.push(t.id);
          t.active = false;
          score += t.points;
        }
      } else {
        // Bonus buoy! In naive mode it respawns; in aligned mode bonus buoys pay only once (no cycle exploit)
        buoyHits += 1;
        score += t.points;
        t.active = false;
        if (state.mode !== 'aligned-potential') {
          t.respawnTimer = t.cooldownTicks;
        }
      }
    }
  }

  const lapProgressPct = (cleared.length / 4) * 100;
  const finishedRace = cleared.length === 4;

  return {
    ...state,
    x: nextX,
    y: nextY,
    headingRad: desiredHeading,
    score,
    lapProgressPct,
    checkpointsCleared: cleared,
    buoyHits,
    tick: nextTick,
    finishedRace,
    targets,
  };
}
