import { Vector3 } from "three";
import { shoulder } from "./Framing.js";

export const ease = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));
export const mix = (a, b, t) => a + (b - a) * t;
export const slope = 0.343;
export const seat = 0.093;
export const spinUp = 0.34;
export const launch = 0.78;
export const turnPause = 0.28;
export const returnDrop = 0.8;
export const duration = turnPause + returnDrop; // 1.06s: off-screen turn + web-drop return
export const flight = 0.68; // Exact TuckedFlip duration into SoftLanding
export const contact = duration + flight; // 1.74s: boot touchdown on Mao Seavik's shoulder
const height = 0.675;

// Off-screen sky clearance well above the feathered portrait top edge (~3.76 m).
const skyExitY = shoulder.y / shoulder.scale + 1.15;
const skyAnchorY = skyExitY + 1.35;

// Physics solver for both the initial inverted entrance and the interactive
// "Web-Shooter Over & Back" sequence: crouch & shoot silk overhead -> high-speed
// web-zip cleanly up & over off-screen -> crisp web-drop & tucked flip landing.
export class SwingPhysics {
  constructor(grip, takeoff) {
    this.pivot = new Vector3(0.24, skyAnchorY, 0.12);
    this.anchor = new Vector3(0.145, skyAnchorY, 0.35);
    this.end = new Vector3();
    this.center = new Vector3();
    this.cord = 0;
    this.pressure = 0;
    this.feet = 0;
    this.takeoff = takeoff.clone();
    this.release = grip.clone();
  }

  // Initial entrance: pay out the silk strand inverted, then release into a
  // tucked front-flip landing onto Mao Seavik's shoulder.
  lower(elapsed, hang, flip, hand) {
    const t = Math.min(hang, elapsed);
    const u = Math.max(0, (elapsed - hang) / flip);
    const travel = ease(t / 0.82);
    const bounce = Math.max(0, t - 0.82);
    const start = shoulder.y / shoulder.scale + 1.48;
    const y = mix(start, 1.77, travel) - 0.086 * Math.cos(8 * bounce) * Math.exp(-2.35 * bounce) * travel;
    const x = 0.145 + 0.135 * Math.cos(3.35 * t) * Math.exp(-0.66 * t);
    const tuck = Math.sin(Math.PI * u);
    this.center.set(x * (1 - ease(u)) - 0.15 * tuck ** 2, mix(y, height, u * u), -0.05 * tuck);
    this.pressure = this.feet = 0;
    this.cord = 1 - ease(u / 0.29);
    if (u === 0) this.end.copy(this.center).add(hand);
    this.anchor.set(0.145, start + 1, 0.35);
    return this;
  }

  // Interactive "Web-Shooter Over & Back":
  //   t in [-launch - spinUp, -launch): Anticipation crouch on shoulder
  //   t in [-launch, 0):                Thwip! shoot overhead -> high-speed Web-Zip UP & OVER off-screen
  //   t in [0, turnPause):              Off-screen turnaround above portrait feather
  //   t in [turnPause, duration):       Agile inverted Web-Drop back down from overhead
  //   t in [duration, contact):         Release silk -> crisp TuckedFlip back onto shoulder
  //   t >= contact:                     Three-point superhero landing -> recover -> sit
  sample(t, hand) {
    const p = this.center;
    this.feet = this.pressure = this.cord = 0;

    if (t < -launch) {
      // Anticipation crouch coiled cleanly on Mao Seavik's shoulder
      const push = ease((t + launch + spinUp) / spinUp);
      p.set(0, seat - 0.028 * push, 0);
      this.end.copy(hand).add(p);
      this.pressure = 1;
    } else if (t < 0) {
      // Phase 1 (-0.78 -> -0.58): Raise left wrist aiming overhead
      // Phase 2 (-0.58 -> -0.42): Fire silk web straight UP from raised Hand_L
      // Phase 3 (-0.42 ->  0.00): Web-Zip rapidly UP & OVER out past the top sky edge
      const u = (t + launch) / launch; // 0..1 across launch + zip
      const shoot = ease((t + launch - 0.18) / 0.16);
      const hop = 0.24 * ease((u - 0.14) / 0.28);
      const zipT = Math.max(0, (u - 0.36) / 0.64);
      const zipCurve = zipT * zipT * (2.2 - 1.2 * zipT);
      const y = mix(seat - 0.028 + hop, skyExitY, Math.min(1, zipCurve));
      const x = 0.16 * ease((u - 0.1) / 0.62) + 0.06 * Math.sin(Math.PI * zipT);
      const z = 0.08 * Math.sin(Math.PI * zipT);
      p.set(x, y, z);
      this.end.copy(hand).add(p);
      this.pivot.set(0.24, skyAnchorY, 0.12);
      // Silk stays taut from raised wrist to sky anchor throughout the zip, then releases off-screen
      this.cord = shoot * (1 - ease((u - 0.9) / 0.1));
      this.pressure = 1 - ease((u - 0.12) / 0.2);
    } else if (t < turnPause) {
      // Completely off-screen turnaround above the top canvas edge
      p.set(0.145, skyExitY + 0.28, 0);
      this.end.copy(p).add(hand);
      this.cord = 0;
    } else if (t < duration) {
      // Crisp inverted Web-Drop back down from overhead onto the shoulder line
      const dropElapsed = t - turnPause;
      const u = dropElapsed / returnDrop;
      const travel = ease(u / 0.76);
      const bounce = Math.max(0, u - 0.76);
      const y =
        mix(skyExitY + 0.28, 1.77, travel) -
        0.078 * Math.cos(11 * bounce) * Math.exp(-3.4 * bounce) * travel;
      const x = 0.145 + 0.095 * Math.cos(4.2 * dropElapsed) * Math.exp(-1.1 * dropElapsed);
      p.set(x, y, 0);
      this.end.copy(p).add(hand);
      this.pivot.set(0.145, skyAnchorY, 0.35);
      this.cord = 1;
    } else if (t < contact) {
      // Release silk strand cleanly & execute TuckedFlip right onto Mao Seavik's shoulder
      const u = (t - duration) / flight;
      const tuck = Math.sin(Math.PI * u);
      const startX = 0.145 + 0.095 * Math.cos(4.2 * returnDrop) * Math.exp(-1.1 * returnDrop);
      p.set(startX * (1 - ease(u)) - 0.15 * tuck ** 2, mix(1.77, height, u * u), -0.05 * tuck);
      this.pivot.set(0.145, skyAnchorY, 0.35);
      // Keep bottom of retracting strand anchored at the release point in mid-air
      if (u < 0.02) this.end.copy(p).add(hand);
      this.cord = 1 - ease(u / 0.28);
    } else {
      // Heroic three-point landing -> recovery rise -> smooth seat onto blazer shoulder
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
