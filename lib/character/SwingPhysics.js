import { Vector3 } from "three";
import { shoulder } from "./Framing.js";

export const ease = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));
export const mix = (a, b, t) => a + (b - a) * t;
export const slope = 0.343;
export const seat = 0.093;
export const flight = 0.32;
export const duration = 1.2;
export const spinUp = 0.36;
export const launch = 0.54;
export const contact = duration + flight;
const height = 0.675;
const radius = 2.08,
  projection = 0.192;
const direction = new Vector3(projection, 0, -Math.sqrt(1 - projection ** 2));
const up = new Vector3(0, 1, 0);

// Integrate once at 240 Hz. The mostly depthwise arc keeps the swing clear
// of the portrait. Gravity is in miniature stage units per second squared.
export class SwingPhysics {
  constructor(grip, takeoff) {
    this.pivot = new Vector3();
    this.anchor = new Vector3();
    this.end = new Vector3();
    this.center = new Vector3();
    this.cord = 0;
    this.pressure = 0;
    this.feet = 0;
    const count = duration * 240;
    this.samples = new Float64Array(count + 1);
    this.gravity = 3.46;
    let angle = 0.69;
    let omega = 0;
    for (let i = 0; i <= count; i++) {
      this.samples[i] = angle;
      if (i === count) break;
      omega -= ((this.gravity / radius) * Math.sin(angle) + 0.045 * omega) / 240;
      angle += omega / 240;
    }
    // Match the release velocity to a free flight ending at the boot soles.
    this.velocity = direction.clone().multiplyScalar(radius * Math.cos(angle) * omega);
    this.velocity.y = radius * Math.sin(angle) * omega;
    this.release = new Vector3(0, height, 0)
      .addScaledVector(this.velocity, -flight)
      .addScaledVector(up, 0.5 * this.gravity * flight * flight);
    this.pivot
      .copy(this.release)
      .add(grip)
      .addScaledVector(direction, -radius * Math.sin(angle))
      .addScaledVector(up, radius * Math.cos(angle));
    this.apex = this.pivot
      .clone()
      .sub(takeoff)
      .addScaledVector(direction, radius * Math.sin(this.samples[0]))
      .addScaledVector(up, -radius * Math.cos(this.samples[0]));
  }

  // Pay out the strand on entry, then let the body rotate freely after
  // release. A small damped rebound removes the hard stop at full extension.
  lower(elapsed, hang, flip, hand) {
    const t = Math.min(hang, elapsed);
    const u = Math.max(0, (elapsed - hang) / flip);
    const travel = ease(t / 0.82);
    const bounce = Math.max(0, t - 0.82);
    // Start the entire inverted mask above the portrait at any display size.
    const start = shoulder.y / shoulder.scale + 1.48;
    const y = mix(start, 1.77, travel) - 0.086 * Math.cos(8 * bounce) * Math.exp(-2.35 * bounce) * travel;
    const x = 0.145 + 0.135 * Math.cos(3.35 * t) * Math.exp(-0.66 * t);
    // Tuck the hips inward during the roll to make room for the broad mask.
    const tuck = Math.sin(Math.PI * u);
    this.center.set(x * (1 - ease(u)) - 0.15 * tuck ** 2, mix(y, height, u * u), -0.05 * tuck);
    this.pressure = this.feet = 0;
    this.cord = 1 - ease(u / 0.29);
    if (u === 0) this.end.copy(this.center).add(hand);
    this.anchor.set(0.145, start + 1, 0.35);
    return this;
  }

  sample(t, hand) {
    const p = this.center;
    const s = Math.min(duration, Math.max(0, t)) * 240;
    const i = Math.min(this.samples.length - 2, Math.floor(s));
    const theta = mix(this.samples[i], this.samples[i + 1], s - i);
    this.end
      .copy(this.pivot)
      .addScaledVector(direction, radius * Math.sin(theta))
      .addScaledVector(up, -radius * Math.cos(theta));
    this.feet = this.pressure = 0;
    this.cord = ease((t + 0.34) / 0.32) * (1 - ease((t - duration) / 0.25));
    if (t < 0) {
      const push = ease((t + launch + spinUp) / spinUp);
      const a = Math.max(0, 1 + t / launch);
      p.copy(this.apex)
        .multiplyScalar(a * (2 - a))
        .addScaledVector(up, (seat - 0.028 * push) * (1 - a) ** 2);
      this.end.copy(hand).add(p);
      this.pressure = 1 - ease(a * 5);
    } else if (t < duration) {
      p.subVectors(this.end, hand);
    } else if (t < contact) {
      const dt = t - duration;
      p.copy(this.release)
        .addScaledVector(this.velocity, dt)
        .addScaledVector(up, -0.5 * this.gravity * dt * dt);
    } else {
      const dt = t - contact;
      const hit = Math.min(1, dt / 0.24);
      const spring = ease((dt - 0.24) / 0.35);
      const sit = ease((dt - 0.59) / 0.66);
      const absorb = 0.29 * (1 - (1 - hit) ** 2);
      const lean = -0.041 * Math.sin(Math.PI * hit) - 0.016 * Math.sin(Math.PI * spring);
      p.set(lean, height - absorb + 0.072 * spring, 0);
      p.y = mix(p.y, seat, sit);
      this.feet = 1 - ease((dt - 0.57) / 0.38);
      this.pressure = ease((dt - 0.91) / 0.32);
    }
    return this;
  }
}
