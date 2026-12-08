"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { IDLE, legsFor, mixPose, poseAt, READY, RIG, type Facing, type LegAngles, type Pose } from "@/lib/athlete";
import type { PlayerKey } from "@/lib/rally";
import type { V3 } from "@/lib/trajectory";

/** What a player wears and looks like. */
export type Look = { shirt: string; shorts: string; skin: string; hair: string; cap: string | null; paddle: string };

/** What the owner tells the athlete each frame: where to stand, the rally keys if one is playing, and the ball. */
export type AthleteFrame = { pos: V3; keys: PlayerKey[] | null; t: number; ball: V3 | null };

// ---- shapes, built once and shared by every player ----

const GEO = {
  shorts: new THREE.CylinderGeometry(0.155, 0.165, 0.22, 20),
  shortsLeg: new THREE.CylinderGeometry(0.088, 0.083, 0.2, 16),
  thigh: new THREE.CylinderGeometry(0.072, 0.052, RIG.thigh, 16),
  joint: new THREE.SphereGeometry(1, 16, 12),
  shin: new THREE.CylinderGeometry(0.052, 0.038, RIG.shin, 14),
  sock: new THREE.CylinderGeometry(0.044, 0.042, 0.09, 14),
  shoe: new THREE.CapsuleGeometry(0.048, 0.16, 6, 14),
  sole: new THREE.BoxGeometry(0.09, 0.02, 0.26),
  torso: new THREE.LatheGeometry(
    [
      [0.145, 0],
      [0.15, 0.08],
      [0.16, 0.2],
      [0.178, 0.32],
      [0.17, 0.38],
      [0.13, 0.44],
      [0.06, 0.47],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    28,
  ),
  neck: new THREE.CylinderGeometry(0.048, 0.052, 0.12, 14),
  hair: new THREE.SphereGeometry(0.113, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
  brim: new THREE.CylinderGeometry(0.11, 0.11, 0.012, 24, 1, false, -Math.PI / 2, Math.PI),
  nose: new THREE.ConeGeometry(0.018, 0.045, 8),
  sleeve: new THREE.CylinderGeometry(0.056, 0.054, 0.15, 16),
  upperArm: new THREE.CylinderGeometry(0.047, 0.04, RIG.upperArm, 14),
  forearm: new THREE.CylinderGeometry(0.042, 0.032, RIG.forearm, 14),
  hand: new THREE.BoxGeometry(0.075, 0.09, 0.04),
  grip: new THREE.CylinderGeometry(0.017, 0.017, 0.13, 10),
  face: paddleFace(),
};

/** A paddle face: a rounded rectangle 20 by 26 cm, centred on the origin, facing +z. */
function paddleFace() {
  const w = 0.2;
  const h = 0.26;
  const r = 0.045;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.003, bevelSegments: 2 });
  g.translate(0, 0, -0.005);
  return g;
}

// ---- scratch objects for the per-frame maths ----

const _s = new THREE.Vector3();
const _t = new THREE.Vector3();
const _d = new THREE.Vector3();
const _n = new THREE.Vector3();
const _e = new THREE.Vector3();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _f = new THREE.Vector3();
const _v = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _axis = new THREE.Vector3();
const _face = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _pq = new THREE.Quaternion();

/** A point in the player's own [right, up, forward] frame, in world space. The rig faces +z, so right is -x. */
function worldPoint(root: THREE.Object3D, p: V3, out: THREE.Vector3) {
  return root.localToWorld(out.set(-p[0], p[1], p[2]));
}
function worldDir(root: THREE.Object3D, p: V3, out: THREE.Vector3) {
  return out.set(-p[0], p[1], p[2]).transformDirection(root.matrixWorld);
}

/** Sets a bone's world rotation to the basis (x, y, z). */
function setWorldBasis(bone: THREE.Object3D, x: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3) {
  _m.makeBasis(x, y, z);
  _q.setFromRotationMatrix(_m);
  bone.parent!.getWorldQuaternion(_pq);
  bone.quaternion.copy(_pq.invert().multiply(_q));
}

/**
 * Two-bone arm IK: turns the shoulder and bends the elbow so the wrist reaches
 * `target`, with the elbow pointing toward `pole`. Both bones hang along -y at rest.
 */
function reach(shoulder: THREE.Object3D, elbow: THREE.Object3D, target: THREE.Vector3, pole: THREE.Vector3) {
  const a = RIG.upperArm;
  const b = RIG.forearm;
  shoulder.getWorldPosition(_s);
  _d.subVectors(target, _s);
  const dist = THREE.MathUtils.clamp(_d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3);
  _d.normalize();
  const cosA = (a * a + dist * dist - b * b) / (2 * a * dist);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _n.copy(pole).addScaledVector(_d, -pole.dot(_d));
  if (_n.lengthSq() < 1e-6) _n.set(0, -1, 0).addScaledVector(_d, _d.y);
  _n.normalize();
  _e.copy(_s).addScaledVector(_d, a * cosA).addScaledVector(_n, a * sinA);
  _t.copy(_s).addScaledVector(_d, dist);

  _y.subVectors(_s, _e).normalize();
  _f.subVectors(_t, _e).normalize();
  _x.crossVectors(_v.copy(_y).negate(), _f);
  if (_x.lengthSq() < 1e-6) _x.crossVectors(_d, _n);
  _x.normalize();
  _z.crossVectors(_x, _y);
  setWorldBasis(shoulder, _x, _y, _z);
  elbow.rotation.set(Math.atan2(-_f.dot(_z), -_f.dot(_y)), 0, 0);
}

/** Turns the paddle hand so the paddle runs along `axis` with its face toward `face`. */
function orientPaddle(wrist: THREE.Object3D, axis: THREE.Vector3, face: THREE.Vector3) {
  _y.copy(axis).normalize();
  _z.copy(face).addScaledVector(_y, -face.dot(_y));
  if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1).addScaledVector(_y, -_y.z);
  _z.normalize();
  _x.crossVectors(_y, _z);
  setWorldBasis(wrist, _x, _y, _z);
}

function M({ geo, m, ...props }: { geo: THREE.BufferGeometry; m: THREE.Material } & React.ComponentProps<"mesh">) {
  return <mesh geometry={geo} material={m} castShadow {...props} />;
}

function setLeg(thigh: THREE.Object3D, knee: THREE.Object3D, ankle: THREE.Object3D, l: LegAngles, side: 1 | -1) {
  thigh.rotation.set(-l.flex, 0, l.spread * side, "ZXY");
  knee.rotation.set(l.knee, 0, 0);
  ankle.rotation.set(l.ankle, 0, -l.spread * side * 0.8);
}

const BONES = [
  "pelvis", "spine", "chest", "head",
  "thighL", "kneeL", "ankleL", "thighR", "kneeR", "ankleR",
  "shoulderL", "elbowL", "shoulderR", "elbowR", "wristR",
] as const;
type Bones = Record<(typeof BONES)[number], THREE.Object3D> & { root: THREE.Group };

/** Finds every joint by name under the root, or null if the mesh is not built yet. */
function findBones(root: THREE.Group): Bones | null {
  const found: Partial<Bones> = { root };
  for (const name of BONES) {
    const o = root.getObjectByName(name);
    if (!o) return null;
    found[name] = o;
  }
  return found as Bones;
}

/**
 * A 1.75 m player with jointed limbs and a paddle in the right hand. Each frame
 * it asks its owner where to be, picks the pose for the moment (ready stance,
 * swing, or standing between rallies), runs the legs from its own speed, and
 * solves the arms so the paddle meets the ball.
 */
export function Athlete({ look, facing, frame }: { look: Look; facing: Facing; frame: (dt: number) => AthleteFrame | null }) {
  const root = useRef<THREE.Group>(null);
  const bones = useRef<Bones | null>(null);
  const state = useRef({ last: null as V3 | null, vx: 0, vz: 0, phase: 0, ready: 0, yaw: 0, pitch: 0 });

  const mat = useMemo(() => {
    const m = (color: string, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
    return {
      skin: m(look.skin, 0.6),
      shirt: m(look.shirt, 0.8),
      shorts: m(look.shorts, 0.85),
      hair: m(look.hair, 0.95),
      cap: m(look.cap ?? look.hair, 0.8),
      shoe: m("#f3f3f0", 0.55),
      sole: m("#c3c8ce", 0.8),
      sock: m("#fbfbfb", 0.9),
      grip: m("#1b1d21", 0.6),
      paddle: m(look.paddle, 0.45),
    };
  }, [look]);

  useFrame((_, dt) => {
    if (!root.current) return;
    bones.current ??= findBones(root.current);
    const b = bones.current;
    const f = frame(dt);
    if (!f || !b) return;
    const st = state.current;

    // Ease between standing about and the ready stance as rallies start and end.
    st.ready += ((f.keys ? 1 : 0) - st.ready) * (1 - Math.exp(-dt * 4));
    const base = mixPose(IDLE, READY, st.ready);
    const pose: Pose = f.keys ? poseAt(f.keys, f.t, facing, base) : base;

    // Speed, measured from how far the player moved since the last frame.
    if (dt > 0 && st.last) {
      let vx = (f.pos[0] - st.last[0]) / dt;
      let vz = (f.pos[2] - st.last[2]) / dt;
      // A jump (skipping ahead, a new rally) is not running.
      if (Math.hypot(vx, vz) > 9) vx = vz = 0;
      const k = 1 - Math.exp(-dt * 12);
      st.vx += (vx - st.vx) * k;
      st.vz += (vz - st.vz) * k;
    }
    st.last = f.pos;
    const speed = Math.hypot(st.vx, st.vz);
    st.phase += (speed * dt * Math.PI) / 0.62;
    const gait = { phase: st.phase, forward: st.vz * facing, right: -st.vx * facing };
    const legs = legsFor(pose, gait);

    b.root.position.set(f.pos[0], 0, f.pos[2]);
    b.root.rotation.set(0, facing === 1 ? 0 : Math.PI, 0);
    b.pelvis.position.y = legs.hip;
    // The hips turn a little with the shoulders; the rest of the turn is in the spine.
    b.pelvis.rotation.set(0, -pose.twist * 0.3, 0);
    setLeg(b.thighL, b.kneeL, b.ankleL, legs.left, 1);
    setLeg(b.thighR, b.kneeR, b.ankleR, legs.right, -1);
    b.spine.rotation.set(pose.lean, -pose.twist * 0.45, pose.side, "YXZ");
    b.chest.rotation.set(0, -pose.twist * 0.25, 0);
    b.root.updateMatrixWorld(true);

    // Paddle arm: wrist to the target, then the paddle along its axis.
    worldPoint(b.root, pose.hand, _t);
    worldDir(b.root, pose.elbow, _pole);
    reach(b.shoulderR, b.elbowR, _t, _pole);
    b.shoulderR.updateMatrixWorld(true);
    orientPaddle(b.wristR, worldDir(b.root, pose.axis, _axis), worldDir(b.root, pose.face, _face));

    // Free arm, swinging against the legs when running.
    const swing = Math.min(speed / 3, 1) * 0.22 * Math.sin(st.phase);
    worldPoint(b.root, [pose.free[0], pose.free[1], pose.free[2] + swing], _t);
    worldDir(b.root, pose.freeElbow, _pole);
    reach(b.shoulderL, b.elbowL, _t, _pole);

    // Watch the ball.
    let yaw = 0;
    let pitch = -0.08;
    if (f.ball) {
      b.head.parent!.updateMatrixWorld(true);
      const local = b.head.parent!.worldToLocal(_v.set(...f.ball)).sub(b.head.position);
      yaw = THREE.MathUtils.clamp(Math.atan2(local.x, local.z), -1.2, 1.2);
      pitch = THREE.MathUtils.clamp(Math.atan2(local.y - 0.1, Math.hypot(local.x, local.z)), -0.7, 0.5);
    }
    const k = 1 - Math.exp(-dt * 10);
    st.yaw += (yaw - st.yaw) * k;
    st.pitch += (pitch - st.pitch) * k;
    b.head.rotation.set(-st.pitch, st.yaw, 0, "YXZ");
  });

  const joint = (r: number, m: THREE.Material, position: V3 = [0, 0, 0]) => <M geo={GEO.joint} m={m} position={position} scale={r} />;

  const leg = (side: 1 | -1) => (
    <group name={side === 1 ? "thighL" : "thighR"} position={[RIG.hipX * side, 0, 0]}>
      <M geo={GEO.shortsLeg} m={mat.shorts} position={[0, -0.09, 0]} />
      <M geo={GEO.thigh} m={mat.skin} position={[0, -RIG.thigh / 2, 0]} />
      <group name={side === 1 ? "kneeL" : "kneeR"} position={[0, -RIG.thigh, 0]}>
        {joint(0.052, mat.skin)}
        <M geo={GEO.shin} m={mat.skin} position={[0, -RIG.shin / 2, 0]} />
        {/* Calf */}
        <M geo={GEO.joint} m={mat.skin} position={[0, -0.13, -0.012]} scale={[0.056, 0.11, 0.058]} />
        <M geo={GEO.sock} m={mat.sock} position={[0, -RIG.shin + 0.055, 0]} />
        <group name={side === 1 ? "ankleL" : "ankleR"} position={[0, -RIG.shin, 0]}>
          <M geo={GEO.shoe} m={mat.shoe} position={[0, -0.03, 0.05]} rotation-x={Math.PI / 2} scale={[1.1, 1, 0.85]} />
          <M geo={GEO.sole} m={mat.sole} position={[0, -RIG.ankle + 0.011, 0.05]} />
        </group>
      </group>
    </group>
  );

  const arm = (side: 1 | -1) => (
    <group name={side === 1 ? "shoulderL" : "shoulderR"} position={[RIG.shoulderX * side, RIG.shoulderY, 0]}>
      {joint(0.054, mat.shirt, [0, -0.015, 0])}
      <M geo={GEO.sleeve} m={mat.shirt} position={[0, -0.07, 0]} />
      <M geo={GEO.upperArm} m={mat.skin} position={[0, -RIG.upperArm / 2, 0]} />
      <group name={side === 1 ? "elbowL" : "elbowR"} position={[0, -RIG.upperArm, 0]}>
        {joint(0.041, mat.skin)}
        <M geo={GEO.forearm} m={mat.skin} position={[0, -RIG.forearm / 2, 0]} />
        {side === 1 ? (
          <M geo={GEO.hand} m={mat.skin} position={[0, -RIG.forearm - 0.045, 0]} />
        ) : (
          // The paddle hand is turned to hold the paddle along its own +y.
          <group name="wristR" position={[0, -RIG.forearm, 0]}>
            <M geo={GEO.hand} m={mat.skin} position={[0, 0.045, 0]} />
            <M geo={GEO.grip} m={mat.grip} position={[0, 0.085, 0]} />
            <M geo={GEO.face} m={mat.paddle} position={[0, RIG.paddle, 0]} />
          </group>
        )}
      </group>
    </group>
  );

  // Built facing +z, so the player's left is +x.
  return (
    <group ref={root}>
      <group name="pelvis" position={[0, 0.97, 0]}>
        <M geo={GEO.shorts} m={mat.shorts} position={[0, -0.02, 0]} scale={[1, 1, 0.72]} />
        {leg(1)}
        {leg(-1)}
        <group name="spine" position={[0, RIG.spineY, 0]}>
          <M geo={GEO.torso} m={mat.shirt} scale={[1, 1, 0.66]} />
          <group name="chest" position={[0, RIG.chestY, 0]}>
            <M geo={GEO.neck} m={mat.skin} position={[0, 0.1, 0]} />
            <group name="head" position={[0, 0.15, 0]}>
              <M geo={GEO.joint} m={mat.skin} position={[0, 0.1, 0]} scale={[0.097, 0.116, 0.106]} />
              <M geo={GEO.hair} m={mat.hair} position={[0, 0.105, -0.008]} rotation-x={-0.3} />
              <M geo={GEO.nose} m={mat.skin} position={[0, 0.09, 0.105]} rotation-x={Math.PI / 2} />
              {joint(0.022, mat.skin, [0.1, 0.09, -0.005])}
              {joint(0.022, mat.skin, [-0.1, 0.09, -0.005])}
              {look.cap && (
                <>
                  <M geo={GEO.hair} m={mat.cap} position={[0, 0.115, -0.005]} scale={1.03} rotation-x={-0.12} />
                  <M geo={GEO.brim} m={mat.cap} position={[0, 0.14, 0.045]} rotation-x={0.12} />
                </>
              )}
            </group>
            {arm(1)}
            {arm(-1)}
          </group>
        </group>
      </group>
    </group>
  );
}
