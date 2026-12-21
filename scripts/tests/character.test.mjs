import assert from "node:assert/strict";
import { test } from "node:test";
import { AnimationMixer, Vector3 } from "three";
import { loadCharacter } from "./loadCharacter.mjs";
import { AnimationController, settled } from "../../lib/character/AnimationController.js";
import { contact, duration, launch, seat, slope, turnPause } from "../../lib/character/SwingPhysics.js";
import { shoulder } from "../../lib/character/Framing.js";

const expected = `NeutralIdle Breathing SeatedIdle SeatedWeightShift LookLeft LookRight LookUp LookDown
  LookAtPortrait LookAtVisitor RelaxedLegSwing HandRestOnKnee FriendlyWave ConfidentGesture HeadNod
  ShoulderAdjustment PrepareJump JumpLaunch RopeSwing MidAirBalance LandingPreparation SoftLanding
  ImpactRecovery TransitionToSit ReturnToIdle WebHang TuckedFlip`.split(/\s+/);
const near = (actual, expected, tol = 0.00001) =>
  assert.ok(Math.abs(actual - expected) < tol, `${actual} should be near ${expected}`);
const point = new Vector3();

for (const file of ["character.glb", "character-mobile.glb"]) {
  test(file + " skins, bind pose, texture channels and sampled deformation", async () => {
    const { model, gltf } = await loadCharacter(file);
    const skin = gltf.skins[0];
    assert.equal(skin.joints.length, 67);
    assert.equal(gltf.accessors[skin.inverseBindMatrices].count, 67);
    const meshes = [];
    model.scene.updateMatrixWorld();
    model.scene.traverse((node) => {
      if (node.isSkinnedMesh) meshes.push(node);
    });
    assert.equal(meshes.length, 2);
    const triangles = meshes.reduce((n, m) => n + m.geometry.index.count / 3, 0);
    assert.ok(
      file.includes("mobile")
        ? triangles <= 20000 && triangles >= 10000
        : triangles >= 25000 && triangles <= 45000,
    );
    for (const field of ["map", "normalMap", "aoMap", "metalnessMap", "roughnessMap"]) {
      const texture = meshes[0].material[field];
      assert.ok(texture.image.size > 100);
      assert.equal(texture.flipY, false);
    }
    for (const mesh of meshes) {
      const { position, normal, skinWeight, skinIndex, uv } = mesh.geometry.attributes;
      assert.equal(skinWeight.itemSize, 4);
      for (let i = 0; i < position.count; i++) {
        let total = 0;
        for (let j = 0; j < 4; j++) {
          const weight = skinWeight.getComponent(i, j);
          assert.ok(weight >= 0 && skinIndex.getComponent(i, j) < skin.joints.length);
          total += weight;
        }
        near(total, 1);
        near(point.fromBufferAttribute(normal, i).length(), 1);
        assert.ok(Number.isFinite(uv.getX(i) + uv.getY(i)));
        const original = point.fromBufferAttribute(position, i).clone();
        mesh.getVertexPosition(i, point);
        near(point.distanceTo(original), 0);
      }
    }
    for (const name of expected)
      assert.ok(
        model.animations.some((c) => c.name === name),
        name,
      );
    const mixer = new AnimationMixer(model.scene);
    for (const clip of model.animations) {
      assert.ok(clip.validate() && clip.duration > 0);
      mixer.clipAction(clip).play();
      for (const t of [0.15, 0.5, 0.85]) {
        mixer.setTime(clip.duration * t);
        model.scene.updateMatrixWorld(true);
        for (const mesh of meshes) {
          for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
            mesh.getVertexPosition(i, point);
            assert.ok(point.length() < 2.6, "Invalid vertex in " + clip.name);
          }
        }
      }
      mixer.stopAllAction();
    }
    mixer.uncacheRoot(model.scene);
  });

  test(file + " entrance, rope grip, boot contact, gesture queue and replay", async () => {
    const { model } = await loadCharacter(file);
    const actor = new AnimationController(model);
    const { rig } = actor;
    const recorded = new Set();
    const prev = {};
    assert.equal(actor.interact(), -1);
    for (let i = 0; i < 17 * 120; i++) {
      if (i === 660) {
        assert.deepEqual(
          [actor.interact(), actor.interact(), actor.interact(), actor.interact()],
          [0, 1, 2, -1],
        );
      }
      recorded.add(actor.update(1 / 120));
      for (const name of rig.names) {
        const b = rig.bones[name];
        near(b.scale.distanceTo(new Vector3(1, 1, 1)), 0);
        near(b.quaternion.length(), 1);
        if (prev[name]) {
          const delta = prev[name].angleTo(b.quaternion);
          assert.ok(delta < 0.24, `${name} stepped ${delta} radians at ${i / 120}`);
        }
        prev[name] = b.quaternion.clone();
      }
      for (const side of ["_R", "_L"]) {
        for (const [a, b, d] of [
          ["Thigh", "Shin", 0.38],
          ["Shin", "Foot", 0.345],
          ["UpperArm", "Forearm", 0.31],
          ["Forearm", "Hand", 0.27],
        ]) {
          near(rig.position(a + side).distanceTo(rig.position(b + side)), d);
        }
        if (actor.time >= contact && actor.time <= contact + 0.52) {
          const foot = rig.position("Foot" + side);
          near(foot.x, side === "_R" ? -0.17 : 0.17, 0.001);
          near(foot.y + foot.x * slope, 0.085, 0.012);
        }
      }
      if (actor.intro && actor.state !== "FLIP") {
        const grip = rig.grip(point);
        near(grip.distanceTo(actor.path.end), 0);
        const other = rig.grip(new Vector3(), "Hand_R");
        const axis = actor.path.anchor.clone().sub(grip).normalize();
        assert.ok(other.sub(grip).cross(axis).length() < 0.017, "upper fist missed web");
        assert.ok(rig.position("Head").y < rig.position("Pelvis").y - 0.53);
      }
      if (!actor.intro && actor.time >= -launch + 0.05 && actor.time < 0) {
        near(rig.grip(point).distanceTo(actor.path.end), 0);
      }
      if (!actor.intro && actor.time >= turnPause && actor.time < duration) {
        near(rig.grip(point).distanceTo(actor.path.end), 0);
        assert.ok(rig.position("Head").y < rig.position("Pelvis").y - 0.53);
      }
      if (actor.time >= settled) {
        const hip = rig.position("Pelvis");
        near(hip.y + slope * hip.x, seat);
        const glove = rig.position("Hand_R"),
          knee = rig.position("Shin_R");
        assert.ok(glove.distanceTo(knee) < 0.16);
      }
    }
    for (const state of [
      "ENTER",
      "WEB_HANG",
      "FLIP",
      "SWING",
      "WEB_RETURN",
      "LAND",
      "RECOVER",
      "SIT",
      "IDLE",
      "WAVE",
      "GESTURE",
      "PREPARE_JUMP",
      "LAUNCH",
    ])
      assert.ok(recorded.has(state), state);
    actor.dispose();
  });

  test(file + " animated lenses and wide-mask clearance throughout the flip", async () => {
    const { model } = await loadCharacter(file);
    const actor = new AnimationController(model);
    let lenses;
    actor.scene.traverse((node) => {
      if (node.material?.name === "Pearl optics") lenses = node;
    });
    const smile = lenses.morphTargetDictionary.Smile;
    actor.update(actor.hangTime / 2);
    assert.ok(lenses.morphTargetInfluences[smile] > 0.5);
    actor.update(actor.hangTime / 2);
    near(lenses.morphTargetInfluences[smile], 0);
    for (let i = 0; i < 42; i++) {
      actor.update(1 / 60);
      for (let j = 0; j < lenses.geometry.attributes.position.count; j += 3) {
        lenses.getVertexPosition(j, point).applyMatrix4(lenses.matrixWorld);
        const x = shoulder.x + shoulder.scale * point.x;
        const y = shoulder.y - shoulder.scale * point.y;
        assert.ok(x > 781 && x < 1244 && y > -45 && y < 818, "lens crossed the portrait canvas edge");
      }
    }
    actor.update(0, true);
    near(lenses.morphTargetInfluences[smile], 0);
    actor.dispose();
  });
}

test("cursor retarget, crossfade out of ambient activity and reduced motion", async () => {
  const { model } = await loadCharacter();
  const actor = new AnimationController(model);
  actor.update(0, true);
  const head = actor.rig.bones.Head;
  const previous = head.quaternion.clone();
  actor.pointer(0.96, 0.1);
  for (let i = 0; i < 60; i++) actor.update(1 / 60);
  assert.equal(actor.state, "TRACK_CURSOR");
  assert.ok(head.quaternion.angleTo(previous) > 0.2);
  actor.gazeUntil = 0;
  actor.behavior = "LookAtPortrait";
  actor.elapsed = 1;
  actor.update(0.01);
  actor.interact();
  actor.update(0.01);
  assert.equal(actor.state, "WAVE");
  assert.ok(actor.outgoing.getEffectiveWeight() > 0);
  for (let i = 0; i < 30; i++) actor.update(1 / 60);
  assert.equal(actor.outgoing, null);
  actor.update(0, true);
  assert.equal(actor.state, "IDLE");
  near(head.quaternion.angleTo(previous), 0, 0.001);
  actor.dispose();
});
