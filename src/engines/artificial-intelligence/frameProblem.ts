export interface WorldFluents {
  robotLocation: 'Dock' | 'BayA' | 'BayB';
  holdingBox: boolean;
  boxAColor: 'Red' | 'Blue';
  boxBColor: 'Green' | 'Yellow';
  lightsOn: boolean;
  doorLocked: boolean;
}

export type FluentKey = keyof WorldFluents;

export interface RobotActionSpec {
  id: string;
  label: string;
  changedFluents: FluentKey[];
  apply: (w: WorldFluents) => WorldFluents;
}

export const INITIAL_WORLD_FLUENTS: WorldFluents = {
  robotLocation: 'Dock',
  holdingBox: false,
  boxAColor: 'Red',
  boxBColor: 'Green',
  lightsOn: true,
  doorLocked: false,
};

export const ROBOT_ACTIONS: RobotActionSpec[] = [
  {
    id: 'move-bay-a',
    label: 'Move(Robot, BayA)',
    changedFluents: ['robotLocation'],
    apply: (w) => ({ ...w, robotLocation: 'BayA' }),
  },
  {
    id: 'paint-box-a-blue',
    label: 'Paint(BoxA, Blue)',
    changedFluents: ['boxAColor'],
    apply: (w) => ({ ...w, boxAColor: 'Blue' }),
  },
  {
    id: 'pickup-box',
    label: 'PickUp(Box)',
    changedFluents: ['holdingBox'],
    apply: (w) => ({ ...w, holdingBox: true }),
  },
  {
    id: 'toggle-lights',
    label: 'FlipSwitch(Lights)',
    changedFluents: ['lightsOn'],
    apply: (w) => ({ ...w, lightsOn: !w.lightsOn }),
  },
];

export function computeNaiveFrameAxiomsCount(
  numActions: number,
  numFluents: number,
  avgChangedPerAction = 1
): number {
  return numActions * Math.max(0, numFluents - avgChangedPerAction);
}
