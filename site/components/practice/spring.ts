/** Where a model is between closed (0) and open (1), and how fast it is moving. */
export type Swing = { at: number; speed: number };

// Damping is twice the root of the stiffness, so the model comes to rest without passing its goal.
const stiffness = 90, damping = 2 * Math.sqrt(stiffness);
// A page that was in the background reports one long step. Cap it, or the spring would overshoot.
const longestStep = 0.032;

/** One animation frame of a swing towards a goal. It starts from any position and speed, so it can turn back half way. */
export function swingTowards({ at, speed }: Swing, goal: number, seconds: number): Swing {
  const step = Math.min(longestStep, Math.max(0, seconds));
  const nextSpeed = speed + ((goal - at) * stiffness - speed * damping) * step;
  const next = at + nextSpeed * step;
  return Math.abs(goal - next) < 0.002 && Math.abs(nextSpeed) < 0.01 ? { at: goal, speed: 0 } : { at: next, speed: nextSpeed };
}
