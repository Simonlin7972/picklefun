"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { RIG } from "@/lib/athlete";
import type { Targets } from "@/lib/motion";
import type { V3 } from "@/lib/trajectory";
import type { RigProps } from "@/components/scene/rig/BlockRig";
import { kitOf, kitTextures } from "@/components/scene/rig/kit";
import type { Look } from "@/components/scene/Athlete";

/*
 * A test body made in Blender (MPFB human, Mixamo skeleton, exported as glTF),
 * driven by the same Targets as BlockRig: the motion system still decides where
 * the feet, hips, hands and paddle go, and this only turns the skeleton's bones
 * to put them there.
 *
 * Everything is solved in the character's own space (the root group, facing +z,
 * the player's left at +x) and then written to each bone as a rotation on top
 * of its rest pose, so the bones' own axes never matter.
 */

export const ATHLETE_GLB = "/assets/players/athlete.glb";

/** The model's leg (hip joint to sole) is 0.903 m; this makes it the rig's 0.965 m, about 1.78 m tall. */
const SCALE = (RIG.thigh + RIG.shin + RIG.ankle) / 0.9033;

/** How much longer the arms are made, to reach as far as the rig's. */
const ARM_STRETCH = 1.1;

const B = (n: string) => `mixamorig${n}`;
const FINGERS = ["Index", "Middle", "Ring", "Pinky"] as const;

type Bones = Record<string, THREE.Bone>;

type Rest = {
  /** The bones these were measured on: a new clone needs measuring again. */
  bones: Bones;
  /** Each bone's rest rotation in character space, and its rest local rotation. */
  char: Map<THREE.Bone, THREE.Quaternion>;
  local: Map<THREE.Bone, THREE.Quaternion>;
  /** Rest head positions in character space. */
  at: Map<THREE.Bone, THREE.Vector3>;
  /** The finger bend axis in each finger bone's own space. */
  curl: Map<THREE.Bone, THREE.Vector3>;
  /** How far the Hips bone sits above the hip joints. */
  hipsAbove: number;
};

const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();
const _n = new THREE.Vector3();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _rootQ = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _e = new THREE.Euler();
const ID = new THREE.Quaternion();

/** The player's [right, up, forward] in character space. */
const local = (p: V3, out: THREE.Vector3) => out.set(-p[0], p[1], p[2]);

/** A rotation whose x runs along `d` and y along `p` made square to it. */
function frameQ(d: THREE.Vector3, p: THREE.Vector3, out: THREE.Quaternion) {
  const x = _a.copy(d).normalize();
  const y = _b.copy(p).addScaledVector(x, -p.dot(x));
  if (y.lengthSq() < 1e-8) y.set(0, 1, 0).addScaledVector(x, -x.y);
  y.normalize();
  const z = _c.crossVectors(x, y);
  _m.makeBasis(x, y, z);
  return out.setFromRotationMatrix(_m);
}

/** The rotation that turns the frame (d0, p0) into (d1, p1). */
function between(d0: THREE.Vector3, p0: THREE.Vector3, d1: THREE.Vector3, p1: THREE.Vector3, out: THREE.Quaternion) {
  const from = frameQ(d0, p0, new THREE.Quaternion());
  return frameQ(d1, p1, out).multiply(from.invert());
}

/** Writes a bone's rotation as `rot` (in character space) applied to its rest rotation. */
function turn(bone: THREE.Bone, R: Rest, rot: THREE.Quaternion) {
  const world = _q.copy(_rootQ).multiply(rot).multiply(R.char.get(bone)!);
  bone.parent!.getWorldQuaternion(_q2);
  bone.quaternion.copy(_q2.invert().multiply(world));
}

/** Where a bone's head is now, in character space. */
function at(r: THREE.Object3D, bone: THREE.Object3D, out: THREE.Vector3) {
  return r.worldToLocal(bone.getWorldPosition(out));
}

/**
 * Two-bone IK: turns `upper` and `lower` so the limb's end reaches `target`
 * (character space) with its middle joint bulging toward `pole`. `bulge0` is
 * the side the middle joint points to at rest.
 */
function limb(r: THREE.Object3D, R: Rest, upper: THREE.Bone, lower: THREE.Bone, end: THREE.Bone, target: THREE.Vector3, pole: THREE.Vector3, bulge0: THREE.Vector3) {
  const s = at(r, upper, new THREE.Vector3());
  const a = R.at.get(lower)!.distanceTo(R.at.get(upper)!) * SCALE;
  const b = R.at.get(end)!.distanceTo(R.at.get(lower)!) * SCALE;
  const d = _d.subVectors(target, s);
  const dist = THREE.MathUtils.clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3);
  d.normalize();
  const cosA = (a * a + dist * dist - b * b) / (2 * a * dist);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _n.copy(pole).addScaledVector(d, -pole.dot(d));
  if (_n.lengthSq() < 1e-6) _n.copy(bulge0);
  _n.normalize();
  const elbow = new THREE.Vector3().copy(s).addScaledVector(d, a * cosA).addScaledVector(_n, a * sinA);
  const wrist = new THREE.Vector3().copy(s).addScaledVector(d, dist);

  const d0 = new THREE.Vector3().subVectors(R.at.get(lower)!, R.at.get(upper)!).normalize();
  const d1 = new THREE.Vector3().subVectors(elbow, s).normalize();
  const rotU = between(d0, bulge0, d1, _n, new THREE.Quaternion());
  turn(upper, R, rotU);

  const f0 = new THREE.Vector3().subVectors(R.at.get(end)!, R.at.get(lower)!).normalize().applyQuaternion(rotU);
  const f1 = new THREE.Vector3().subVectors(wrist, elbow).normalize();
  turn(lower, R, new THREE.Quaternion().setFromUnitVectors(f0, f1).multiply(rotU));
}

function pose(r: THREE.Group, b: Bones, R: Rest, g: Targets, dt: number, h: { yaw: number; pitch: number }, pad: THREE.Group | null) {
  // Hips and spine, as BlockRig turns them.
  const hipsQ = new THREE.Quaternion().setFromEuler(_e.set(0, -g.hips, 0));
  const spineE = new THREE.Quaternion().setFromEuler(_e.set(g.lean, -(g.twist * 0.75 - g.hips), g.side, "YXZ"));
  const spineQ = hipsQ.clone().multiply(spineE);
  const chestQ = spineQ.clone().multiply(_q.setFromEuler(_e.set(g.breath, -g.twist * 0.25, 0)));

  const hips = b[B("Hips")];
  local(g.pelvis, _v);
  _v.y += R.hipsAbove;
  hips.position.copy(hips.parent!.worldToLocal(r.localToWorld(_v)));
  turn(hips, R, hipsQ);
  turn(b[B("Spine")], R, hipsQ.clone().multiply(ID.clone().slerp(spineE, 0.4)));
  turn(b[B("Spine1")], R, hipsQ.clone().multiply(ID.clone().slerp(spineE, 0.75)));
  turn(b[B("Spine2")], R, chestQ);

  // Legs: each reaches for its ankle, knee forward and a little out; then the foot is set flat or on its toes.
  for (const [i, side] of [
    [0, "Left"],
    [1, "Right"],
  ] as const) {
    const f = g.feet[i];
    const out = i === 0 ? -0.25 : 0.25;
    local(f.ankle, _p);
    local([out + Math.sin(f.yaw), 0, 1], _w).normalize();
    limb(r, R, b[B(`${side}UpLeg`)], b[B(`${side}Leg`)], b[B(`${side}Foot`)], _p.clone(), _w.clone(), new THREE.Vector3(0, 0, 1));
    const sy = Math.sin(f.yaw);
    const cy = Math.cos(f.yaw);
    const sh = Math.sin(f.heel);
    const ch = Math.cos(f.heel);
    const up = local([sy * sh, ch, cy * sh], new THREE.Vector3());
    const fwd = local([sy * ch, -sh, cy * ch], new THREE.Vector3());
    turn(b[B(`${side}Foot`)], R, between(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), fwd, up, new THREE.Quaternion()));
  }

  // Arms. The motion is written for the rig's longer arms and lower shoulders, so each hand target is
  // taken relative to where the rig's shoulder would be and laid off from this shoulder.
  const pelvis = local(g.pelvis, new THREE.Vector3());
  const chest = pelvis.clone().add(new THREE.Vector3(0, RIG.spineY, 0).applyQuaternion(hipsQ)).add(new THREE.Vector3(0, RIG.chestY, 0).applyQuaternion(spineQ));
  const arm = (side: "Left" | "Right", hand: V3, elbow: V3) => {
    const sx = side === "Left" ? 1 : -1;
    const rigShoulder = chest.clone().add(new THREE.Vector3(RIG.shoulderX * sx, RIG.shoulderY, 0).applyQuaternion(chestQ));
    const up = b[B(`${side}Arm`)];
    const lo = b[B(`${side}ForeArm`)];
    const end = b[B(`${side}Hand`)];
    const shoulder = at(r, up, new THREE.Vector3());
    const target = shoulder.add(local(hand, new THREE.Vector3()).sub(rigShoulder));
    limb(r, R, up, lo, end, target, local(elbow, new THREE.Vector3()).normalize(), new THREE.Vector3(0, 0, -1));
  };
  arm("Right", g.hand, g.elbow);
  arm("Left", g.free, g.freeElbow);

  // The paddle hand, in a shake-hands grip: the handle runs across the palm from its heel toward the
  // index knuckle, and the palm looks the way the paddle's face does.
  const axis = local(g.axis, new THREE.Vector3()).normalize();
  const face = local(g.face, new THREE.Vector3()).normalize();
  const hand = b[B("RightHand")];
  const rh = palmOf(R.at, b, "Right");
  const grip0 = rh.along.clone().multiplyScalar(0.55).addScaledVector(rh.across, 0.85).normalize();
  turn(hand, R, between(grip0, rh.palm, axis, face, new THREE.Quaternion()));

  // Fingers round the grip; the free hand loosely closed.
  for (const name of FINGERS)
    for (let j = 1; j <= 3; j++) {
      curl(b[B(`RightHand${name}${j}`)], R, j === 1 ? 1.15 : j === 2 ? 1.35 : 0.9);
      curl(b[B(`LeftHand${name}${j}`)], R, j === 1 ? 0.45 : j === 2 ? 0.7 : 0.45);
    }
  curl(b[B("RightHandThumb2")], R, 0.5);
  curl(b[B("LeftHandThumb2")], R, 0.3);

  // The paddle sits in the fist, along the axis, face toward `face`.
  if (pad) {
    // The middle of the handle sits in the middle of the palm, a little off its surface.
    const palm = at(r, hand, new THREE.Vector3()).add(at(r, b[B("RightHandMiddle1")], new THREE.Vector3())).multiplyScalar(0.5);
    // The hand closes over the upper part of the 13 cm handle, so the butt sits a little below the fist.
    pad.position.copy(palm).addScaledVector(face, 0.028).addScaledVector(axis, -0.055);
    // Modelled along +y with its face on +z.
    const z = face.clone().addScaledVector(axis, -face.dot(axis)).normalize();
    pad.quaternion.setFromRotationMatrix(_m.makeBasis(new THREE.Vector3().crossVectors(axis, z), axis, z));
  }

  // Head and neck toward the gaze, eased as BlockRig does.
  let yaw = 0;
  let pitch = -0.08;
  const headBone = b[B("Head")];
  if (g.look) {
    const eye = at(r, headBone, new THREE.Vector3());
    const to = r.worldToLocal(_v.set(...g.look)).sub(eye).applyQuaternion(chestQ.clone().invert());
    // Players follow the ball as much with their eyes as their head, so the head turns only part of the way.
    yaw = THREE.MathUtils.clamp(Math.atan2(to.x, to.z) * 0.85, -1.1, 1.1);
    pitch = THREE.MathUtils.clamp(Math.atan2(to.y - 0.1, Math.hypot(to.x, to.z)) * 0.55, -0.32, 0.3);
  }
  const k = 1 - Math.exp(-dt * 10);
  h.yaw += (yaw - h.yaw) * k;
  h.pitch += (pitch - h.pitch) * k;
  turn(b[B("Neck")], R, chestQ.clone().multiply(_q.setFromEuler(_e.set(-h.pitch * 0.4, h.yaw * 0.4, 0, "YXZ"))));
  turn(headBone, R, chestQ.clone().multiply(_q.setFromEuler(_e.set(-h.pitch, h.yaw, 0, "YXZ"))));
}

function curl(bone: THREE.Bone | undefined, R: Rest, angle: number) {
  if (!bone) return;
  const axis = R.curl.get(bone);
  if (!axis) return;
  bone.quaternion.multiply(_q.setFromAxisAngle(axis, angle));
}


export function SkinnedRig({ look, source }: RigProps) {
  const gltf = useGLTF(ATHLETE_GLB);
  const root = useRef<THREE.Group>(null);
  const paddle = useRef<THREE.Group>(null);
  const head = useRef({ yaw: 0, pitch: -0.08 });

  const { model, bones } = useMemo(() => {
    const model = cloneSkinned(gltf.scene) as THREE.Group;
    const bones: Bones = {};
    model.traverse((o) => {
      if ((o as THREE.Bone).isBone) bones[o.name] = o as THREE.Bone;
      const mesh = o as THREE.SkinnedMesh;
      if (mesh.isSkinnedMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
        // Blender exports every MPFB material as blended. Only the hair cards, brows and lashes need their alpha,
        // and those read better cut out than sorted.
        const cutout = /eye|high-poly|short0|hair/i.test(mesh.name);
        mat.transparent = false;
        mat.alphaTest = cutout ? 0.4 : 0;
        mat.depthWrite = true;
        mesh.material = mat;
      }
    });
    // MPFB's arms come out about 10% shorter than the rig's (0.54 m to 0.59 m shoulder to wrist), and the
    // motion puts the paddle where the rig's arm reaches. Pushing the elbow and wrist out lengthens them.
    for (const side of ["Left", "Right"]) {
      bones[B(`${side}ForeArm`)].position.multiplyScalar(ARM_STRETCH);
      bones[B(`${side}Hand`)].position.multiplyScalar(ARM_STRETCH);
    }
    return { model, bones };
  }, [gltf.scene]);

  // The team colour goes on the shirt half of the shirt-and-shorts texture.
  useEffect(() => {
    model.traverse((o) => {
      const mesh = o as THREE.SkinnedMesh;
      if (!mesh.isSkinnedMesh || !mesh.name.includes("casualsuit")) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const shirt = { value: new THREE.Color(look.shirt) };
      mat.onBeforeCompile = (s) => {
        s.uniforms.shirtTint = shirt;
        s.fragmentShader = s.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform vec3 shirtTint;")
          .replace("#include <map_fragment>", "#include <map_fragment>\nif (vMapUv.y < 0.44) diffuseColor.rgb *= shirtTint;");
      };
      mat.customProgramCacheKey = () => "athlete-shirt";
      mat.needsUpdate = true;
    });
  }, [model, look.shirt]);

  const rest = useRef<Rest | null>(null);

  useFrame((_, dt) => {
    const r = root.current;
    if (!r) return;
    const g = source(dt);
    if (!g) return;

    r.position.set(g.pos[0], 0, g.pos[2]);
    r.rotation.set(0, g.facing === 1 ? 0 : Math.PI, 0);
    r.updateMatrixWorld(true);
    if (rest.current?.bones !== bones) rest.current = measure(r, bones);

    const R = rest.current;
    for (const [bone, q] of R.local) bone.quaternion.copy(q);
    r.getWorldQuaternion(_rootQ);
    pose(r, bones, R, g, dt, head.current, paddle.current);
  });

  return (
    <group ref={root}>
      <group scale={SCALE}>
        <primitive object={model} />
      </group>
      <group ref={paddle}>
        <Paddle look={look} />
      </group>
    </group>
  );
}

/** Rest rotations and positions in character space, taken once with every bone at rest. */
function measure(r: THREE.Group, bones: Bones): Rest {
  const rootQ = r.getWorldQuaternion(new THREE.Quaternion()).invert();
  const char = new Map<THREE.Bone, THREE.Quaternion>();
  const local = new Map<THREE.Bone, THREE.Quaternion>();
  const at = new Map<THREE.Bone, THREE.Vector3>();
  const curl = new Map<THREE.Bone, THREE.Vector3>();
  for (const bone of Object.values(bones)) {
    local.set(bone, bone.quaternion.clone());
    char.set(bone, rootQ.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion())));
    // Positions are measured before the scale group's effect, so limb lengths multiply by SCALE.
    at.set(bone, r.worldToLocal(bone.getWorldPosition(new THREE.Vector3())).divideScalar(SCALE));
  }
  // Fingers bend about the line across the knuckles, toward the palm.
  for (const side of ["Left", "Right"] as const) {
    const dir = palmOf(at, bones, side);
    const axis = new THREE.Vector3().crossVectors(dir.palm, dir.along).normalize();
    for (const name of [...FINGERS, "Thumb"])
      for (let j = 1; j <= 3; j++) {
        const bone = bones[B(`${side}Hand${name}${j}`)];
        if (!bone) continue;
        curl.set(bone, axis.clone().applyQuaternion(char.get(bone)!.clone().invert()));
      }
  }
  const hips = at.get(bones[B("Hips")])!;
  const leg = at.get(bones[B("LeftUpLeg")])!;
  return { bones, char, local, at, curl, hipsAbove: (hips.y - leg.y) * SCALE };
}

/** At rest, the way a hand's fingers run and the way its palm faces, in character space. */
function palmOf(at: Map<THREE.Bone, THREE.Vector3>, bones: Bones, side: "Left" | "Right") {
  const p = (n: string) => at.get(bones[B(`${side}Hand${n}`)])!;
  const along = new THREE.Vector3().subVectors(p("Middle1"), p("")).normalize();
  const across = new THREE.Vector3().subVectors(p("Index1"), p("Pinky1")).normalize();
  // Index to pinky crossed with the fingers gives the palm side for a right hand, the back for a left.
  const palm = side === "Right" ? new THREE.Vector3().crossVectors(across, along) : new THREE.Vector3().crossVectors(along, across);
  return { along, across, palm: palm.normalize() };
}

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

/** BlockRig's paddle, rebuilt here: a 20 by 26 cm face with its edge guard, throat, wrapped grip and butt cap. */
const PADDLE = (() => {
  const face = new THREE.ExtrudeGeometry(roundedRect(0.2, 0.26, 0.045, new THREE.Shape()), { depth: 0.01, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.003, bevelSegments: 2 });
  face.translate(0, 0, -0.005);
  const rim = roundedRect(0.214, 0.274, 0.052, new THREE.Shape());
  rim.holes.push(roundedRect(0.198, 0.258, 0.044, new THREE.Path()));
  const guard = new THREE.ExtrudeGeometry(rim, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 8 });
  guard.translate(0, 0, -0.008);
  return {
    face,
    guard,
    grip: new THREE.CylinderGeometry(0.017, 0.017, 0.13, 12),
    buttCap: new THREE.CylinderGeometry(0.021, 0.021, 0.012, 12),
    throat: new THREE.BoxGeometry(0.05, 0.035, 0.014),
  };
})();

/** The paddle, modelled along +y with its face on +z, from the end of the handle. */
function Paddle({ look }: { look: Look }) {
  const mat = useMemo(() => {
    const tex = kitTextures(look);
    const m = (color: string, roughness: number, map?: THREE.Texture) =>
      new THREE.MeshStandardMaterial({ color: map ? "#ffffff" : color, roughness, map: map ?? null });
    return {
      grip: m("#1b1d21", 0.85, tex?.grip),
      face: m(look.paddle, 0.42, tex?.paddle),
      guard: m("#16181d", 0.5),
      accent: m(kitOf(look).paddleTrim, 0.5),
    };
  }, [look]);
  return (
    <group>
      <mesh geometry={PADDLE.grip} material={mat.grip} position={[0, 0.085, 0]} castShadow />
      <mesh geometry={PADDLE.buttCap} material={mat.accent} position={[0, 0.016, 0]} />
      <mesh geometry={PADDLE.throat} material={mat.guard} position={[0, RIG.paddle - 0.142, 0]} />
      <mesh geometry={PADDLE.face} material={mat.face} position={[0, RIG.paddle, 0]} castShadow />
      <mesh geometry={PADDLE.guard} material={mat.guard} position={[0, RIG.paddle, 0]} />
    </group>
  );
}

useGLTF.preload(ATHLETE_GLB);
