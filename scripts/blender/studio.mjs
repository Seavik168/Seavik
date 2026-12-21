import { Euler, Quaternion } from "three";

// Keep the Blender timeline and the 60 fps studio render on the same path.
export function loopPlacement(t, hip) {
  const p = 2 * Math.PI * t;
  const rot = new Quaternion().setFromEuler(
    new Euler(0.113, 0.128 * Math.sin(p), 0.035 * Math.cos(p), "YXZ"),
  );
  const pos = hip.clone().applyQuaternion(rot).negate();
  pos.x += 0.032 * Math.sin(p);
  pos.y += 0.362 + 0.028 * Math.sin(2 * p + 0.4);
  return { rot, pos };
}
