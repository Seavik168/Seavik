import { Euler, Quaternion, Vector3 } from "three";

const down = new Vector3(0, -1, 0);
const euler = new Euler();
const delta = new Quaternion(),
  parent = new Quaternion(),
  goal = new Quaternion();
const line = new Vector3(),
  bend = new Vector3(),
  elbow = new Vector3(),
  start = new Vector3();
const upper = new Quaternion(),
  lower = new Quaternion(),
  tip = new Quaternion();
const twist = new Quaternion(),
  origin = new Vector3();

export function rotation(x = 0, y = 0, z = 0, order = "YXZ") {
  return new Quaternion().setFromEuler(euler.set(x, y, z, order));
}

// Directions and targets are expressed in model space (+Z forward) before the
// actor is placed on the portrait. Keep Blender's actual roll and inverse binds.
export class Rig {
  constructor(scene) {
    this.bones = {};
    this.bind = {};
    this.local = {};
    this.saved = {};
    scene.updateMatrixWorld(true);
    scene.traverse((b) => {
      if (!b.isBone) return;
      this.bones[b.name] = b;
      this.bind[b.name] = b.getWorldQuaternion(new Quaternion());
      this.local[b.name] = b.quaternion.clone();
      this.saved[b.name] = b.quaternion.clone();
    });
    this.names = Object.keys(this.bones);
  }

  // PropertyMixer can skip unchanged tracks. Undo procedural offsets first.
  snapshot(restore = false) {
    for (const name of this.names) {
      const q = this.bones[name].quaternion;
      if (restore) q.copy(this.saved[name]);
      else this.saved[name].copy(q);
    }
  }

  position(name, target = new Vector3()) {
    return this.bones[name].getWorldPosition(target);
  }

  offset(name, x, y, z) {
    const axes = this.bind[name];
    delta
      .copy(axes)
      .invert()
      .multiply(goal.setFromEuler(euler.set(x, y, z, "YXZ")))
      .multiply(axes);
    this.bones[name].quaternion.multiply(delta);
  }

  orient(name, q, weight = 1) {
    const b = this.bones[name];
    b.parent.getWorldQuaternion(parent).invert();
    goal.copy(parent).multiply(q).multiply(this.bind[name]);
    b.quaternion.slerp(goal, weight);
  }

  world(name, target = new Quaternion()) {
    return this.bones[name].getWorldQuaternion(target).multiply(delta.copy(this.bind[name]).invert());
  }

  // Analytic two-link solve. Projection onto the pole plane chooses a consistent
  // bend; the cosine rule only changes angles, even for unreachable targets.
  solve(side, leg, target, pole, weight = 1, orientation = null) {
    if (weight <= 0) return;
    const a = (leg ? "Thigh" : "UpperArm") + side;
    const b = (leg ? "Shin" : "Forearm") + side;
    const c = (leg ? "Foot" : "Hand") + side;
    const l1 = this.bones[b].position.length(),
      l2 = this.bones[c].position.length();
    this.position(a, start);
    line.subVectors(target, start);
    // The shorter legs fold deeply when the uphill boot is planted.
    const distance = Math.max(leg ? 0.205 : 0.19, Math.min(l1 + l2 - 0.001, line.length()));
    if (line.lengthSq() < 1e-10) line.copy(down);
    line.normalize();
    bend.copy(pole).addScaledVector(line, -line.dot(pole));
    if (bend.lengthSq() < 1e-8) bend.set(1, 0, 0).cross(line);
    bend.normalize();
    const along = (l1 * l1 - l2 * l2 + distance * distance) / (2 * distance);
    elbow
      .copy(line)
      .multiplyScalar(along)
      .addScaledVector(bend, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
    lower.setFromUnitVectors(down, line.multiplyScalar(distance).sub(elbow).normalize());
    upper.setFromUnitVectors(down, elbow.normalize());
    if (!orientation) this.world(c, tip);
    this.orient(a, upper, weight);
    this.orient(b, lower, weight);
    this.orient(c, orientation || tip, orientation ? weight : 1);
    this.deform(side, leg);
  }

  deform(side, leg) {
    this.world((leg ? "Thigh" : "UpperArm") + side, upper);
    this.world((leg ? "Shin" : "Forearm") + side, lower);
    // Half-angle skinning at flexion creases retains more volume than linearly
    // averaging the two segment matrices at the elbow or kneecap.
    this.orient((leg ? "Knee" : "Elbow") + side, upper.slerp(lower, 0.5));
    if (!leg) {
      this.world("Hand" + side, tip);
      twist.copy(lower).invert().multiply(tip);
      twist.set(0, twist.y, 0, twist.w).normalize();
      this.orient("ForearmTwist" + side, lower.multiply(delta.identity().slerp(twist, 0.55)));
    }
  }

  grip(target, name = "Hand_L") {
    const hand = this.bones[name];
    hand.getWorldQuaternion(parent);
    goal.copy(this.bind[name]).invert();
    return target
      .set(0, -0.094, -0.026)
      .applyQuaternion(goal)
      .applyQuaternion(parent)
      .add(this.position(name, origin));
  }
}
