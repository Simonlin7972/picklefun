"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RIG } from "@/lib/athlete";
import type { Targets } from "@/lib/motion";
import type { V3 } from "@/lib/trajectory";
import type { Look } from "../Athlete";
import { aim, reach, worldDir, worldPoint } from "./ik";
import { kitOf, kitTextures } from "./kit";

/** What a body is given: its look, and each frame where every part should be (null to hold still). */
export type RigProps = { look: Look; source: (dt: number) => Targets | null };

// ---- shapes, built once and shared by every player ----

const GEO = {
  shorts: new THREE.CylinderGeometry(0.155, 0.165, 0.22, 20),
  shortsLeg: new THREE.CylinderGeometry(0.088, 0.083, 0.2, 16),
  thigh: new THREE.CylinderGeometry(0.072, 0.052, RIG.thigh, 16),
  joint: new THREE.SphereGeometry(1, 16, 12),
  shin: new THREE.CylinderGeometry(0.052, 0.038, RIG.shin, 14),
  sock: new THREE.CylinderGeometry(0.044, 0.042, 0.09, 14),
  sockBand: new THREE.CylinderGeometry(0.0455, 0.0455, 0.011, 14, 1, true),
  shoe: new THREE.CapsuleGeometry(0.048, 0.16, 6, 14),
  sole: new THREE.BoxGeometry(0.094, 0.022, 0.265),
  heelTab: new THREE.BoxGeometry(0.03, 0.04, 0.012),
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
  collar: new THREE.CylinderGeometry(0.064, 0.078, 0.03, 28, 1, true),
  neck: new THREE.CylinderGeometry(0.048, 0.052, 0.12, 14),
  hair: new THREE.SphereGeometry(0.113, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
  bun: new THREE.SphereGeometry(0.043, 16, 10),
  scrunchie: new THREE.TorusGeometry(0.03, 0.009, 8, 18),
  headband: new THREE.CylinderGeometry(0.104, 0.106, 0.032, 28, 1, true),
  brim: new THREE.CylinderGeometry(0.11, 0.11, 0.012, 24, 1, false, -Math.PI / 2, Math.PI),
  nose: new THREE.ConeGeometry(0.018, 0.045, 8),
  sleeve: new THREE.CylinderGeometry(0.056, 0.054, 0.15, 16),
  cuff: new THREE.CylinderGeometry(0.0552, 0.0552, 0.016, 20, 1, true),
  upperArm: new THREE.CylinderGeometry(0.047, 0.04, RIG.upperArm, 14),
  forearm: new THREE.CylinderGeometry(0.042, 0.032, RIG.forearm, 14),
  wristband: new THREE.CylinderGeometry(0.037, 0.036, 0.048, 16),
  hand: new THREE.BoxGeometry(0.075, 0.09, 0.04),
  grip: new THREE.CylinderGeometry(0.017, 0.017, 0.13, 12),
  buttCap: new THREE.CylinderGeometry(0.021, 0.021, 0.012, 12),
  throat: new THREE.BoxGeometry(0.05, 0.035, 0.014),
  face: paddleFace(),
  guard: edgeGuard(),
};

/** A rounded rectangle w by h, centred on the origin, drawn into `path`. */
function roundedRect<P extends THREE.Path>(w: number, h: number, r: number, path: P): P {
  path.moveTo(-w / 2 + r, -h / 2);
  path.lineTo(w / 2 - r, -h / 2);
  path.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  path.lineTo(w / 2, h / 2 - r);
  path.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  path.lineTo(-w / 2 + r, h / 2);
  path.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  path.lineTo(-w / 2, -h / 2 + r);
  path.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return path;
}

/** A paddle face: a rounded rectangle 20 by 26 cm, centred on the origin, facing +z. Its UVs are its x and y in metres. */
function paddleFace() {
  const g = new THREE.ExtrudeGeometry(roundedRect(0.2, 0.26, 0.045, new THREE.Shape()), { depth: 0.01, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.003, bevelSegments: 2 });
  g.translate(0, 0, -0.005);
  return g;
}

/** The guard round the paddle's edge: a rim a little proud of the face on both sides. */
function edgeGuard() {
  const s = roundedRect(0.214, 0.274, 0.052, new THREE.Shape());
  s.holes.push(roundedRect(0.198, 0.258, 0.044, new THREE.Path()));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -0.008);
  return g;
}

// ---- scratch objects for the per-frame maths ----

const _t = new THREE.Vector3();
const _v = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _axis = new THREE.Vector3();
const _face = new THREE.Vector3();

function M({ geo, m, ...props }: { geo: THREE.BufferGeometry; m: THREE.Material } & React.ComponentProps<"mesh">) {
  return <mesh geometry={geo} material={m} castShadow {...props} />;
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
 * The simple body: a 1.75 m player built from rounded blocks on jointed limbs,
 * with a paddle in the right hand. Each frame it puts its joints where the
 * motion says: hips, legs reaching for the planted feet, arms reaching for the
 * hand targets, and the head turned toward the gaze.
 */
export function BlockRig({ look, source }: RigProps) {
  const root = useRef<THREE.Group>(null);
  const bones = useRef<Bones | null>(null);
  const head = useRef({ yaw: 0, pitch: 0 });

  const mat = useMemo(() => {
    const kit = kitOf(look);
    const tex = kitTextures(look);
    const m = (color: string, roughness = 0.7, map?: THREE.Texture) =>
      new THREE.MeshStandardMaterial({ color: map ? "#ffffff" : color, roughness, map: map ?? null });
    return {
      skin: m(look.skin, 0.6),
      shirt: m(look.shirt, 0.82, tex?.shirt),
      sleeve: m(look.shirt, 0.82),
      shorts: m(look.shorts, 0.85, tex?.shorts),
      hair: m(look.hair, 0.95),
      cap: m(look.cap ?? look.hair, 0.8),
      trim: m(kit.trim, 0.8),
      team: m(look.shirt, 0.7),
      headband: m(look.headband ?? kit.trim, 0.85),
      shoe: m("#f3f3f0", 0.55),
      sole: m(look.shirt, 0.8),
      sock: m("#fbfbfb", 0.9),
      grip: m("#1b1d21", 0.85, tex?.grip),
      paddle: m(look.paddle, 0.42, tex?.paddle),
      guard: m("#16181d", 0.5),
      accent: m(kit.paddleTrim, 0.5),
    };
  }, [look]);

  useFrame((_, dt) => {
    if (!root.current) return;
    bones.current ??= findBones(root.current);
    const b = bones.current;
    const g = source(dt);
    if (!g || !b) return;

    b.root.position.set(g.pos[0], 0, g.pos[2]);
    b.root.rotation.set(0, g.facing === 1 ? 0 : Math.PI, 0);
    b.pelvis.position.set(-g.pelvis[0], g.pelvis[1], g.pelvis[2]);
    // The hips lead; the spine and chest carry the rest of the shoulder turn.
    b.pelvis.rotation.set(0, -g.hips, 0);
    b.spine.rotation.set(g.lean, -(g.twist * 0.75 - g.hips), g.side, "YXZ");
    b.chest.rotation.set(g.breath, -g.twist * 0.25, 0);
    b.root.updateMatrixWorld(true);

    // Legs: each reaches for its foot, knee forward and a little out; the foot flat, or up on its toes.
    const leg = (thigh: THREE.Object3D, knee: THREE.Object3D, ankle: THREE.Object3D, i: 0 | 1) => {
      const f = g.feet[i];
      const out = i === 0 ? -0.25 : 0.25;
      worldPoint(b.root, f.ankle, _t);
      worldDir(b.root, [out + Math.sin(f.yaw), 0, 1], _pole);
      reach(thigh, knee, _t, _pole, RIG.thigh, RIG.shin);
      thigh.updateMatrixWorld(true);
      const sy = Math.sin(f.yaw);
      const cy = Math.cos(f.yaw);
      const sh = Math.sin(f.heel);
      const ch = Math.cos(f.heel);
      worldDir(b.root, [sy * sh, ch, cy * sh], _axis);
      worldDir(b.root, [sy * ch, -sh, cy * ch], _face);
      aim(ankle, _axis, _face);
    };
    leg(b.thighL, b.kneeL, b.ankleL, 0);
    leg(b.thighR, b.kneeR, b.ankleR, 1);

    // Paddle arm: wrist to the target, then the paddle along its axis.
    worldPoint(b.root, g.hand, _t);
    worldDir(b.root, g.elbow, _pole);
    reach(b.shoulderR, b.elbowR, _t, _pole, RIG.upperArm, RIG.forearm);
    b.shoulderR.updateMatrixWorld(true);
    aim(b.wristR, worldDir(b.root, g.axis, _axis), worldDir(b.root, g.face, _face));

    worldPoint(b.root, g.free, _t);
    worldDir(b.root, g.freeElbow, _pole);
    reach(b.shoulderL, b.elbowL, _t, _pole, RIG.upperArm, RIG.forearm);

    // Head toward the gaze.
    const h = head.current;
    let yaw = 0;
    let pitch = -0.08;
    if (g.look) {
      b.head.parent!.updateMatrixWorld(true);
      const local = b.head.parent!.worldToLocal(_v.set(...g.look)).sub(b.head.position);
      yaw = THREE.MathUtils.clamp(Math.atan2(local.x, local.z), -1.2, 1.2);
      pitch = THREE.MathUtils.clamp(Math.atan2(local.y - 0.1, Math.hypot(local.x, local.z)), -0.7, 0.5);
    }
    const k = 1 - Math.exp(-dt * 10);
    h.yaw += (yaw - h.yaw) * k;
    h.pitch += (pitch - h.pitch) * k;
    b.head.rotation.set(-h.pitch, h.yaw, 0, "YXZ");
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
        <M geo={GEO.sockBand} m={mat.team} position={[0, -RIG.shin + 0.088, 0]} castShadow={false} />
        <M geo={GEO.sockBand} m={mat.team} position={[0, -RIG.shin + 0.07, 0]} castShadow={false} />
        <group name={side === 1 ? "ankleL" : "ankleR"} position={[0, -RIG.shin, 0]}>
          <M geo={GEO.shoe} m={mat.shoe} position={[0, -0.03, 0.05]} rotation-x={Math.PI / 2} scale={[1.1, 1, 0.85]} />
          <M geo={GEO.sole} m={mat.sole} position={[0, -RIG.ankle + 0.012, 0.05]} />
          <M geo={GEO.heelTab} m={mat.team} position={[0, -0.02, -0.052]} castShadow={false} />
        </group>
      </group>
    </group>
  );

  const arm = (side: 1 | -1) => (
    <group name={side === 1 ? "shoulderL" : "shoulderR"} position={[RIG.shoulderX * side, RIG.shoulderY, 0]}>
      {joint(0.054, mat.sleeve, [0, -0.015, 0])}
      <M geo={GEO.sleeve} m={mat.sleeve} position={[0, -0.07, 0]} />
      <M geo={GEO.cuff} m={mat.trim} position={[0, -0.138, 0]} castShadow={false} />
      <M geo={GEO.upperArm} m={mat.skin} position={[0, -RIG.upperArm / 2, 0]} />
      <group name={side === 1 ? "elbowL" : "elbowR"} position={[0, -RIG.upperArm, 0]}>
        {joint(0.041, mat.skin)}
        <M geo={GEO.forearm} m={mat.skin} position={[0, -RIG.forearm / 2, 0]} />
        {side === -1 && <M geo={GEO.wristband} m={mat.trim} position={[0, -RIG.forearm + 0.04, 0]} castShadow={false} />}
        {side === 1 ? (
          <M geo={GEO.hand} m={mat.skin} position={[0, -RIG.forearm - 0.045, 0]} />
        ) : (
          // The paddle hand is turned to hold the paddle along its own +y.
          <group name="wristR" position={[0, -RIG.forearm, 0]}>
            <M geo={GEO.hand} m={mat.skin} position={[0, 0.045, 0]} />
            <M geo={GEO.grip} m={mat.grip} position={[0, 0.085, 0]} />
            <M geo={GEO.buttCap} m={mat.accent} position={[0, 0.016, 0]} castShadow={false} />
            <M geo={GEO.throat} m={mat.guard} position={[0, RIG.paddle - 0.142, 0]} castShadow={false} />
            <M geo={GEO.face} m={mat.paddle} position={[0, RIG.paddle, 0]} />
            <M geo={GEO.guard} m={mat.guard} position={[0, RIG.paddle, 0]} castShadow={false} />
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
            <M geo={GEO.collar} m={mat.trim} position={[0, 0.068, 0]} scale={[1, 1, 0.8]} castShadow={false} />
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
                  <M geo={GEO.joint} m={mat.team} position={[0, 0.229, -0.005]} scale={0.012} castShadow={false} />
                </>
              )}
              {look.headband && !look.cap && (
                <M geo={GEO.headband} m={mat.headband} position={[0, 0.158, -0.006]} rotation-x={-0.16} scale={[1, 1, 1.08]} castShadow={false} />
              )}
              {look.bun && !look.cap && (
                <>
                  <M geo={GEO.bun} m={mat.hair} position={[0, 0.19, -0.1]} />
                  <M geo={GEO.scrunchie} m={mat.team} position={[0, 0.172, -0.083]} rotation-x={0.9} castShadow={false} />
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
