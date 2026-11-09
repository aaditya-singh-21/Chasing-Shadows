import { TROLLEY } from '../data/rooms.ts';

const accelerationDistance = (TROLLEY.speed * TROLLEY.accelerationSeconds) / 2;
const cruiseDistance =
  TROLLEY.stopX - TROLLEY.startX - accelerationDistance - TROLLEY.brakingDistance;
const cruiseSeconds = cruiseDistance / TROLLEY.speed;
const brakingSeconds = (2 * TROLLEY.brakingDistance) / TROLLEY.speed;

/** Analytic motion stays deterministic under pause, variable frame time and safe retry. */
export function trolleyPosition(elapsed: number): number {
  const t = Math.max(0, elapsed - TROLLEY.warningSeconds);
  if (t < TROLLEY.accelerationSeconds)
    return TROLLEY.startX + (TROLLEY.speed * t * t) / (2 * TROLLEY.accelerationSeconds);
  const cruising = t - TROLLEY.accelerationSeconds;
  if (cruising < cruiseSeconds)
    return TROLLEY.startX + accelerationDistance + cruising * TROLLEY.speed;
  if (cruising >= cruiseSeconds + brakingSeconds) return TROLLEY.stopX;
  const braking = Math.min(brakingSeconds, cruising - cruiseSeconds);
  const travel =
    TROLLEY.speed * braking - (TROLLEY.speed * braking * braking) / (2 * brakingSeconds);
  return Math.min(TROLLEY.stopX, TROLLEY.stopX - TROLLEY.brakingDistance + travel);
}
