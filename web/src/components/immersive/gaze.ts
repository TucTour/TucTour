// Where Tuc is looking, from the point of interest relative to his head.

export interface Gaze {
  facingRight: boolean;
  /** In the rig's own coordinates, -1 to 1 (the artwork faces right). */
  x: number;
  y: number;
  /** Whole-body tilt in degrees, so the beak points up or down at the target. */
  lean: number;
}

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** Dead zone so he does not flip back and forth when the pointer sits right above him. */
const TURN_AT = 40;

export function gazeAt(dx: number, dy: number, facingRight: boolean): Gaze {
  const right = dx > TURN_AT ? true : dx < -TURN_AT ? false : facingRight;
  const x = clamp(dx / 320);
  const y = clamp(dy / 260);
  return { facingRight: right, x: right ? x : -x, y, lean: Math.round((right ? 1 : -1) * y * 12) };
}
