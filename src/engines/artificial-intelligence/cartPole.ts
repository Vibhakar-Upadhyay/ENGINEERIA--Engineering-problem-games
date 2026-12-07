export interface CartPoleState {
  x: number; // cart position (m), fail |x| > 2.4
  xDot: number; // cart velocity (m/s)
  theta: number; // pole angle from vertical (rad), fail |theta| > 12 deg (0.2094 rad)
  thetaDot: number; // angular velocity (rad/s)
  time: number;
  stepsSurvived: number;
  failed: boolean;
}

export const CARTPOLE_MAX_X = 2.4;
export const CARTPOLE_MAX_THETA_RAD = (12 * Math.PI) / 180;

export function createCartPoleState(initialThetaRad = 0.04): CartPoleState {
  return {
    x: 0,
    xDot: 0,
    theta: initialThetaRad,
    thetaDot: 0,
    time: 0,
    stepsSurvived: 0,
    failed: false,
  };
}

/**
 * Documented Barto, Sutton & Anderson (1983) / Gym CartPole-v1 ODE equations
 * integrated via semi-implicit Euler at dt = 0.02s.
 */
export function stepCartPole(
  state: CartPoleState,
  forceNewtons: number,
  gravity = 9.8,
  dt = 0.02
): CartPoleState {
  if (state.failed) return state;

  const massCart = 1.0;
  const massPole = 0.1;
  const totalMass = massCart + massPole;
  const halfPoleLen = 0.5;
  const poleMassLength = massPole * halfPoleLen;

  const cosTheta = Math.cos(state.theta);
  const sinTheta = Math.sin(state.theta);

  const temp =
    (forceNewtons + poleMassLength * state.thetaDot * state.thetaDot * sinTheta) /
    totalMass;

  const thetaAcc =
    (gravity * sinTheta - cosTheta * temp) /
    (halfPoleLen * (4 / 3 - (massPole * cosTheta * cosTheta) / totalMass));

  const xAcc = temp - (poleMassLength * thetaAcc * cosTheta) / totalMass;

  const nextXDot = state.xDot + dt * xAcc;
  const nextX = state.x + dt * nextXDot;
  const nextThetaDot = state.thetaDot + dt * thetaAcc;
  const nextTheta = state.theta + dt * nextThetaDot;

  const failed =
    Math.abs(nextX) > CARTPOLE_MAX_X || Math.abs(nextTheta) > CARTPOLE_MAX_THETA_RAD;

  return {
    x: nextX,
    xDot: nextXDot,
    theta: nextTheta,
    thetaDot: nextThetaDot,
    time: state.time + dt,
    stepsSurvived: state.stepsSurvived + (failed ? 0 : 1),
    failed,
  };
}

/**
 * Linear state-feedback PD demo controller: u = k1*x + k2*xDot + k3*theta + k4*thetaDot
 */
export function computeDemoControllerForce(state: CartPoleState): number {
  const raw = 2.0 * state.x + 3.2 * state.xDot + 28.0 * state.theta + 6.5 * state.thetaDot;
  return raw >= 0 ? 10 : -10;
}
