export type SwitchId = 'A' | 'B' | 'C';

export interface LightSwitchesState {
  switches: Record<SwitchId, boolean>;
  secretSwitch: SwitchId;
  elapsedMinutes: number;
  /** Temperature of the hidden bulb in °C (ambient 22°C, energized up to 78°C) */
  bulbTempC: number;
  enteredRoom: boolean;
  observedLit: boolean | null;
  observedWarm: boolean | null;
  guessedSwitch: SwitchId | null;
  solved: boolean | null;
  /** Track whether each switch was energized enough to heat up */
  switchHeatC: Record<SwitchId, number>;
}

const AMBIENT_C = 22;
const MAX_BULB_C = 78;
const WARM_THRESHOLD_C = 32;

export function createLightSwitchesState(secretSwitch?: SwitchId): LightSwitchesState {
  const ids: SwitchId[] = ['A', 'B', 'C'];
  const secret = secretSwitch ?? ids[Math.floor(Math.random() * 3)];
  return {
    switches: { A: false, B: false, C: false },
    secretSwitch: secret,
    elapsedMinutes: 0,
    bulbTempC: AMBIENT_C,
    enteredRoom: false,
    observedLit: null,
    observedWarm: null,
    guessedSwitch: null,
    solved: null,
    switchHeatC: { A: AMBIENT_C, B: AMBIENT_C, C: AMBIENT_C },
  };
}

export function toggleSwitch(state: LightSwitchesState, id: SwitchId): LightSwitchesState {
  if (state.enteredRoom) return state;
  return {
    ...state,
    switches: {
      ...state.switches,
      [id]: !state.switches[id],
    },
  };
}

export function advanceSwitchTime(state: LightSwitchesState, minutes: number): LightSwitchesState {
  if (state.enteredRoom || minutes <= 0) return state;
  const tauHeat = 4.0;
  const tauCool = 8.0;
  const nextHeat = { ...state.switchHeatC };

  (['A', 'B', 'C'] as SwitchId[]).forEach((id) => {
    const t0 = nextHeat[id];
    if (state.switches[id]) {
      nextHeat[id] = MAX_BULB_C - (MAX_BULB_C - t0) * Math.exp(-minutes / tauHeat);
    } else {
      nextHeat[id] = AMBIENT_C + (t0 - AMBIENT_C) * Math.exp(-minutes / tauCool);
    }
  });

  return {
    ...state,
    elapsedMinutes: state.elapsedMinutes + minutes,
    switchHeatC: nextHeat,
    bulbTempC: nextHeat[state.secretSwitch],
  };
}

export function enterBulbRoom(state: LightSwitchesState): LightSwitchesState {
  if (state.enteredRoom) return state;
  const lit = state.switches[state.secretSwitch];
  const temp = state.switchHeatC[state.secretSwitch];
  return {
    ...state,
    enteredRoom: true,
    bulbTempC: temp,
    observedLit: lit,
    observedWarm: temp >= WARM_THRESHOLD_C,
  };
}

export function submitSwitchGuess(
  state: LightSwitchesState,
  guess: SwitchId
): LightSwitchesState {
  if (!state.enteredRoom) return state;
  return {
    ...state,
    guessedSwitch: guess,
    solved: guess === state.secretSwitch,
  };
}
