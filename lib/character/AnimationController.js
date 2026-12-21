import { AnimationMixer, AnimationUtils, LoopOnce, MathUtils, Vector3 } from "three";
import { Rig, rotation } from "./Rig.js";
import {
  SwingPhysics,
  contact,
  duration,
  ease,
  launch,
  returnDrop,
  seat,
  slope,
  spinUp,
  turnPause,
} from "./SwingPhysics.js";

const sequences = [
  [-launch - spinUp, "PREPARE_JUMP", "PrepareJump"],
  [-launch, "LAUNCH", "JumpLaunch"],
  [-launch + 0.36, "SWING", "RopeSwing"],
  [0, "WEB_RETURN", "WebHang"],
  [duration, "FLIP", "TuckedFlip"],
  [contact, "LAND", "SoftLanding"],
  [contact + 0.24, "RECOVER", "ImpactRecovery"],
  [contact + 0.59, "SIT", "TransitionToSit"],
  [contact + 1.25, "RETURN", "ReturnToIdle"],
];
export const settled = contact + 2.11;
const pitch = 0.113;
const view = rotation(pitch);
const rightPole = new Vector3(-0.72, -0.23, -1);
const leftPole = new Vector3(0.83, -0.18, -1);
const knee = new Vector3();
const target = new Vector3();
const sides = [-1, 1];
const shoes = sides.map((s) => rotation(0, s * 0.21, -0.265));
const planted = rotation(-1.12, 0.15, 0.015);
const handOnKnee = rotation(-1.38, -0.34, -0.15);
const gestures = ["FriendlyWave", "ConfidentGesture"];
const attention = ["LookUp", "LookDown", "LookLeft", "LookRight", "LookAtPortrait", "LookAtVisitor"];
const posture = ["SeatedWeightShift", "RelaxedLegSwing", "ShoulderAdjustment", "HandRestOnKnee"];
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const damp = MathUtils.damp;

// Exact critically damped solution, including the velocity carried through a retarget.
class Spring {
  x = 0;
  v = 0;
  step(to, rate, dt) {
    const decay = Math.exp(-rate * dt);
    const d = this.x - to,
      a = this.v + rate * d;
    this.x = to + (d + a * dt) * decay;
    this.v = (this.v - rate * a * dt) * decay;
    return this.x;
  }
}

export class AnimationController {
  constructor({ scene, animations }) {
    this.scene = scene;
    this.rig = new Rig(scene);
    this.mixer = new AnimationMixer(scene);
    this.actions = {};
    const rest = animations.find((c) => c.name === "SeatedIdle");
    for (const clip of animations) {
      const source =
        clip.name === "Breathing" ? AnimationUtils.makeClipAdditive(clip.clone(), 0, rest) : clip;
      const action = this.mixer.clipAction(source);
      action.setLoop(LoopOnce, 1);
      action.clampWhenFinished = action.paused = true;
      this.actions[clip.name] = action;
    }
    this.breath = this.actions.Breathing;
    this.breath.play();
    this.breath.setEffectiveWeight(0);
    this.elapsed = this.clock = this.time = this.cycle = this.queued = 0;
    this.intro = true;
    this.hangTime = this.actions.WebHang.getClip().duration;
    this.flipTime = this.actions.TuckedFlip.getClip().duration;
    this.introStart = contact - this.hangTime - this.flipTime;
    this.time = this.introStart;
    this.idleAt = 6.4;
    this.expressiveAt = 16;
    this.look = new Vector3();
    this.hand = new Vector3();
    this.yaw = new Spring();
    this.nod = new Spring();
    this.chest = new Spring();
    this.lens = new Spring();
    this.hover = 0;
    this.gazeUntil = this.restUntil = 0;
    this.nextBlink = 3.8;
    this.blinkElapsed = -1;
    this.optics = [];
    scene.traverse((node) => {
      if (node.isMesh && node.morphTargetDictionary?.Smile !== undefined) {
        this.optics.push({ mesh: node, index: node.morphTargetDictionary.Smile });
      }
    });
    this.play("RopeSwing", 0.5);
    this.mixer.update(0);
    this.hip = this.rig.position("Pelvis");
    const release = this.relativeGrip().clone();
    this.play("RopeSwing", 0);
    this.mixer.update(0);
    this.rig.snapshot();
    const takeoff = this.relativeGrip().clone();
    this.path = new SwingPhysics(release, takeoff);
    this.update(0);
  }

  relativeGrip() {
    return this.rig.grip(this.hand).sub(this.hip).applyQuaternion(view);
  }

  play(name, time) {
    const action = this.actions[name];
    if (this.active !== action) {
      const old = this.active;
      this.active = action;
      action.reset().play();
      action.paused = true;
      if (this.blend && old) {
        // Retain the outgoing pose only while yielding to a higher priority.
        this.outgoing = old;
        this.blend = false;
        action.crossFadeFrom(old, 0.24);
      } else old?.stop();
    }
    action.time = Math.min(time, action.getClip().duration);
  }

  get canInteract() {
    return this.time >= contact + 1;
  }

  interact() {
    // Serialize up to one complete cycle. A burst never interrupts a planted pose.
    if (!this.canInteract || this.queued >= 3) return -1;
    const next = (this.cycle + this.queued) % 3;
    this.queued++;
    return next;
  }

  pointer(x, y) {
    if (this.clock >= this.gazeUntil && this.clock < this.restUntil) return;
    if (this.gazeUntil <= this.clock) {
      this.gazeUntil = this.clock + 2.1 + Math.random() * 1.4;
      this.restUntil = this.gazeUntil + 1.3 + Math.random() * 2;
    }
    this.look.set(x * 0.59, y * 0.31, 0);
  }

  chooseMotion(dt) {
    if (this.time < settled) return;
    if (this.behavior) {
      this.elapsed += dt;
      const interrupt =
        !this.direct && !this.outgoing && (this.queued || this.hovering || this.clock < this.gazeUntil);
      if (!interrupt && this.elapsed < this.actions[this.behavior].getClip().duration) return;
      this.blend = !!interrupt;
      this.behavior = null;
      this.direct = false;
    }
    this.elapsed = 0;
    if (this.outgoing) return;
    if (this.queued) {
      this.queued--;
      this.idleAt = this.clock + 6;
      this.expressiveAt = this.clock + 19;
      const step = this.cycle;
      this.cycle = (step + 1) % 3;
      if (step === 2) {
        this.time = -launch - spinUp;
      } else {
        this.direct = true;
        this.behavior = gestures[step];
      }
    } else if (this.clock > this.idleAt && !this.hovering && this.clock >= this.gazeUntil) {
      this.idleAt = this.clock + 3.1 + Math.random() * 3.7;
      const p = Math.random();
      if (p < 0.7) return;
      if (p < 0.85) this.behavior = pick(attention);
      else if (p < 0.95) this.behavior = pick(posture);
      else if (this.clock > this.expressiveAt) {
        this.behavior = pick(["HeadNod", ...gestures]);
        this.expressiveAt = this.clock + 30;
      }
    }
  }

  sampleMotion() {
    if (this.intro) {
      const elapsed = this.time - this.introStart;
      const hanging = elapsed < this.hangTime;
      this.state = hanging ? (elapsed < 0.68 ? "ENTER" : "WEB_HANG") : "FLIP";
      this.play(hanging ? "WebHang" : "TuckedFlip", hanging ? elapsed : elapsed - this.hangTime);
      return;
    }
    if (this.time < settled) {
      let index = sequences.length - 1;
      while (index > 0 && sequences[index][0] > this.time) index--;
      const [start, state, clip] = sequences[index];
      // Smoothly crossfade off-screen between upright zip-out (RopeSwing) and
      // inverted web-drop return (WebHang) so every bone rotates continuously.
      if (clip === "WebHang" && this.active === this.actions.RopeSwing) {
        this.blend = true;
      }
      this.state = state;
      let clipTime = Math.max(0, this.time - start);
      if (clip === "JumpLaunch") {
        // Complete the full JumpLaunch pose cleanly in 0.36s so it meets RopeSwing(0) seamlessly
        clipTime = Math.min(1, clipTime / 0.36) * this.actions.JumpLaunch.getClip().duration;
      } else if (clip === "RopeSwing") {
        // Stretch smoothly across the rapid upward Web-Zip phase
        const zipSpan = launch - 0.36;
        clipTime = Math.min(1, clipTime / zipSpan) * this.actions.RopeSwing.getClip().duration;
      } else if (clip === "WebHang") {
        // Map the crisp return drop smoothly across the full WebHang clip into TuckedFlip
        const dropProgress = Math.max(0, Math.min(1, (this.time - turnPause) / returnDrop));
        clipTime = dropProgress * this.hangTime;
      }
      this.play(clip, clipTime);
    } else {
      this.play(this.behavior || "SeatedIdle", this.elapsed);
      if (this.behavior === "FriendlyWave") this.state = "WAVE";
      else if (this.behavior === "ConfidentGesture") this.state = "GESTURE";
      else if (this.behavior === "LookAtPortrait") this.state = "LOOK_AT_PORTRAIT";
      else if (this.behavior) this.state = "LOOK_AROUND";
      else this.state = this.hovering || this.clock < this.gazeUntil ? "TRACK_CURSOR" : "IDLE";
    }
  }

  gaze(dt, strength) {
    const tracking = !this.behavior && this.clock < this.gazeUntil && !this.hovering;
    this.hover = damp(this.hover, +!!this.hovering, 6, dt);
    const yaw = this.yaw.step(tracking ? this.look.x : this.hover * 0.205, 8, dt);
    const nod = this.nod.step(tracking ? this.look.y : -0.068 * this.hover, 9, dt);
    const chest = this.chest.step(yaw * 0.145, 4, dt);
    const roll = 0.085 * this.hover + yaw * 0.095 + 0.016 * Math.sin(this.clock * 1.14);
    this.rig.offset("Chest", -0.043 * this.hover * strength, chest * strength, 0);
    this.rig.offset("Neck", nod * 0.32 * strength, yaw * 0.29 * strength, roll * 0.25 * strength);
    this.rig.offset(
      "Head",
      (nod * 0.68 + 0.014 * Math.sin(this.clock * 1.85)) * strength,
      (yaw * 0.71 + 0.032 * Math.sin(this.clock * 0.76)) * strength,
      roll * 0.75 * strength,
    );
  }

  // Smooth procedural mechanical-lens expression: athletic focus during replay
  // launch & swing, gentle natural blinks when seated, warm eye-smile on hover,
  // and focused squint during Thwip!.
  expressLenses(dt, seated, gesture, reduced) {
    if (!this.optics.length) return;
    if (reduced || this.intro) {
      this.lens.x = 0;
      this.lens.v = 0;
      this.blinkElapsed = -1;
      return;
    }

    // Dynamic athletic focus & wind squint across Web-Shooter Zip Over & Back
    let targetSmile = 0;
    if (!seated) {
      this.blinkElapsed = -1;
      const launchFocus =
        ease((this.time + launch + spinUp) / 0.24) * (1 - ease((this.time + 0.16) / 0.2));
      const zipSquint =
        ease((this.time + launch - 0.14) / 0.18) * (1 - ease((this.time + 0.04) / 0.12));
      targetSmile = Math.max(0.38 * launchFocus, 0.28 * zipSquint);
    } else {
      let blink = 0;
      if (this.blinkElapsed >= 0) {
        this.blinkElapsed += dt;
        const p = this.blinkElapsed / 0.19;
        if (p >= 1) {
          this.blinkElapsed = -1;
          this.nextBlink = this.clock + 4.6 + Math.random() * 2.8;
        } else {
          blink = 0.48 * Math.sin(Math.PI * p) ** 2;
        }
      } else if (this.clock >= this.nextBlink && !this.behavior) {
        this.blinkElapsed = 0;
      }

      const focus =
        this.behavior === "ConfidentGesture"
          ? 0.36 * gesture
          : this.behavior === "LookAtPortrait"
            ? 0.22
            : 0;
      targetSmile = Math.min(0.84, Math.max(blink, 0.26 * this.hover, focus));
    }

    const smoothSmile = this.lens.step(targetSmile, 12, dt);

    for (const { mesh, index } of this.optics) {
      const baked = mesh.morphTargetInfluences[index] || 0;
      mesh.morphTargetInfluences[index] = Math.max(baked, smoothSmile);
    }
  }

  // Acrobatic follow-through for "Web-Shooter Over & Back":
  // 1) Crisp "Thwip!" wrist shot on Hand_L right as silk fires overhead
  // 2) Upward-looking streamline posture while zipping up & over off-screen
  // 3) Confident eye-contact lift as he recovers from the landing crouch
  polishReplaySwing() {
    if (this.intro || this.time >= settled) return;
    const t = this.time;

    // 1. Crisp "Thwip!" finger flash on raised Hand_L right as silk fires (-0.64s -> -0.36s)
    const shootFlash =
      ease((t + launch - 0.12) / 0.08) * (1 - ease((t + launch - 0.34) / 0.12));
    if (shootFlash > 0.001) {
      this.articulateThwip(shootFlash * 0.92);
    }

    // 2. Dynamic upward gaze & streamline leg/arm tuck during high-speed Web-Zip Over
    const zip = ease((t + launch - 0.28) / 0.16) * (1 - ease((t + 0.08) / 0.12));
    if (zip > 0.001) {
      // Look up cleanly along the taut silk strand while accelerating upward
      this.rig.offset("Neck", -0.14 * zip, 0.08 * zip, 0);
      this.rig.offset("Head", -0.22 * zip, 0.12 * zip, -0.06 * zip);
      this.rig.offset("UpperArm_R", 0.16 * zip, 0, -0.14 * zip);
      this.rig.offset("Shin_L", 0.16 * zip, 0, 0);
      this.rig.offset("Shin_R", 0.22 * zip, 0, 0);
    }

    // 3. Confident eye-contact lift as he recovers from the three-point landing crouch
    const rise = ease((t - (contact + 0.28)) / 0.26) * (1 - ease((t - (contact + 0.95)) / 0.42));
    if (rise > 0.001) {
      this.rig.offset("Neck", -0.08 * rise, 0.06 * rise, 0);
      this.rig.offset("Head", -0.14 * rise, 0.1 * rise, 0.04 * rise);
    }
  }

  // Layer Spider-Man's iconic "Thwip!" finger silhouette (index, pinky & thumb
  // cleanly extended with clear separation; middle & ring curled into palm).
  articulateThwip(weight) {
    if (weight <= 0.001) return;
    const uncurl = [0.96, 1.16, 0.76];
    for (let j = 0; j < 3; j++) {
      this.rig.offset("Pinky_0" + (j + 1) + "_L", -uncurl[j] * weight, 0, j === 0 ? -0.25 * weight : 0);
      this.rig.offset("Thumb_0" + (j + 1) + "_L", -uncurl[j] * 0.58 * weight, 0, j === 0 ? 0.3 * weight : 0);
    }
    this.rig.offset("Index_01_L", 0, 0, 0.2 * weight);
    this.rig.offset("Hand_L", 0.14 * weight, 0.14 * weight, 0);
  }

  lockContacts(gesture) {
    const { center, feet, pressure } = this.path;
    if (feet) {
      for (let i = 0; i < 2; i++) {
        const x = sides[i] * 0.17;
        target.set(x - center.x, 0.094 - slope * x - center.y, 0.085).add(this.hip);
        knee.set(sides[i] * 0.44, 0, 1);
        this.rig.solve(i ? "_L" : "_R", true, target, knee, feet, shoes[i]);
      }
    }
    const rest = pressure * (this.time < 0 ? 1 - ease((this.time + launch + 0.17) / 0.175) : 1);
    if (rest > 0) {
      this.rig.position("Shin_R", target);
      target.x += 0.012;
      target.y += 0.098;
      target.z -= 0.081;
      this.rig.solve("_R", false, target, rightPole, rest, handOnKnee);
      // The heel of the glove and fingertips share the jacket slope.
      target.set(0.234 - center.x, -0.106 - center.y + seat, 0.079).add(this.hip);
      this.rig.solve("_L", false, target, leftPole, rest * (1 - gesture), planted);
    }
  }

  update(dt, reduced = false) {
    this.clock += dt;
    this.time += dt;
    if (this.outgoing && this.outgoing.getEffectiveWeight() === 0) {
      this.outgoing.stop();
      this.outgoing = null;
    }
    if (reduced) {
      this.outgoing?.stop();
      this.outgoing = null;
      this.active.stopFading().setEffectiveWeight(1);
      this.direct = this.blend = false;
      this.time = settled;
      this.queued = this.cycle = this.gazeUntil = this.hover = 0;
      this.behavior = null;
      this.hovering = false;
      this.idleAt = this.clock + 4;
    } else this.chooseMotion(dt);
    if (this.time >= contact) this.intro = false;
    this.scene.position.setScalar(0);
    this.scene.quaternion.identity();
    this.rig.snapshot(true);
    this.sampleMotion();
    const sitting = this.intro
      ? 0
      : this.time < 0
        ? 1 - ease((this.time + launch + spinUp) / spinUp)
        : ease((this.time - contact - 0.95) / 1.1);
    const expressive = gestures.includes(this.behavior);
    const gesture = expressive
      ? ease(this.elapsed / 0.18) * ease((this.active.getClip().duration - this.elapsed) / 0.27)
      : 0;
    this.breath.time = (this.clock + 0.17 * Math.sin(this.clock * 0.74)) % 4.5;
    this.breath.setEffectiveWeight(reduced ? 0 : sitting * (1 - gesture * 0.72));
    this.mixer.update(dt);
    this.rig.snapshot();
    if (!reduced) {
      this.gaze(dt, sitting * (1 - gesture));
      const sway = sitting * (0.5 + 0.5 * Math.sin(0.76 * this.clock)) * (1 - 0.55 * gesture);
      const breathWave = sitting * (1 - gesture * 0.6) * Math.sin(this.clock * 1.4);
      this.rig.offset("Clavicle_L", 0, 0, 0.018 * breathWave);
      this.rig.offset("Clavicle_R", 0, 0, -0.018 * breathWave);
      this.rig.offset("Shin_L", 0.056 * sway * Math.sin(2.85 * this.clock), 0, 0);
      this.rig.offset("Foot_R", 0.042 * sway * Math.sin(2.1 * this.clock + 0.42), 0, 0);
      this.rig.offset("Index_01_R", 0.036 * sway * Math.sin(this.clock * 1.95), 0, 0);
      if (this.behavior === "ConfidentGesture") this.articulateThwip(gesture);
      this.polishReplaySwing();
    }
    this.expressLenses(dt, this.time >= settled, gesture, reduced);
    const path = this.intro
      ? this.path.lower(this.time - this.introStart, this.hangTime, this.flipTime, this.relativeGrip())
      : this.path.sample(this.time, this.relativeGrip());
    if (!reduced && this.time >= settled) {
      path.center.x += 0.006 * Math.sin(this.clock * 0.91) - gesture * 0.017;
      path.center.y -= path.center.x * slope;
    }
    const fading = this.outgoing?.getEffectiveWeight() || 0;
    this.lockContacts(Math.max(gesture, fading));
    this.scene.quaternion.copy(view);
    this.scene.position.copy(this.hip).applyQuaternion(view).negate().add(path.center);
    this.scene.updateMatrixWorld(true);
    return this.state;
  }

  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.scene);
  }
}
