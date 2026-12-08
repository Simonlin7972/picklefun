"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Passers-by: simple figures that walk, sit, chat and take photos around a scene.
// They are background only, so they are cheap: shared shapes and a few hinged groups each.

type P3 = [number, number, number];

/** What a passer-by wears and looks like. */
export type Look = {
  shirt: string;
  /** Trousers, shorts or skirt. */
  legs: string;
  skin?: string;
  hair?: string;
  shoes?: string;
  /** Bare legs below the knee: shorts or a skirt. */
  shorts?: boolean;
  /** Sleeves to the wrist, as in a jacket or coat. */
  sleeves?: boolean;
  longHair?: boolean;
  /** A cap or sun hat in this colour. */
  hat?: string;
  /** A backpack in this colour. */
  bag?: string;
  /** 1 for an adult; about 0.6 for a small child. */
  size?: number;
  /** How brightly a phone screen shines, for scenes at night. */
  screen?: number;
};

export type Activity = "walk" | "jog" | "stand" | "chat" | "photo" | "sit" | "phone" | "ground" | "lounge" | "kite";

/** Height of a bench seat. A figure that sits has its root this far below the seat. */
export const SEAT = 0.47;

/** The turn, about y, that faces a figure at `from` toward `to`. */
export function toward(from: P3 | [number, number], to: P3 | [number, number]) {
  const [fx, fz] = from.length === 3 ? [from[0], from[2]] : from;
  const [tx, tz] = to.length === 3 ? [to[0], to[2]] : to;
  return Math.atan2(tx - fx, tz - fz);
}

// ---- shapes and materials, shared by everyone ----

const HIP = 0.9;

const GEO = {
  pelvis: new THREE.CylinderGeometry(0.145, 0.15, 0.18, 14),
  thigh: new THREE.CapsuleGeometry(0.066, 0.3, 4, 10),
  shin: new THREE.CapsuleGeometry(0.052, 0.32, 4, 10),
  shoe: new THREE.BoxGeometry(0.1, 0.07, 0.24),
  torso: new THREE.CapsuleGeometry(0.15, 0.28, 4, 14),
  neck: new THREE.CylinderGeometry(0.045, 0.05, 0.12, 10),
  head: new THREE.SphereGeometry(0.105, 16, 12),
  hair: new THREE.SphereGeometry(0.113, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
  ponytail: new THREE.CapsuleGeometry(0.085, 0.14, 3, 10),
  brim: new THREE.BoxGeometry(0.2, 0.014, 0.12),
  upperArm: new THREE.CapsuleGeometry(0.046, 0.2, 4, 8),
  forearm: new THREE.CapsuleGeometry(0.04, 0.18, 4, 8),
  hand: new THREE.SphereGeometry(0.045, 8, 6),
  knee: new THREE.SphereGeometry(0.06, 10, 8),
  elbow: new THREE.SphereGeometry(0.043, 8, 6),
  phone: new THREE.BoxGeometry(0.075, 0.012, 0.15),
  pack: new THREE.BoxGeometry(0.28, 0.36, 0.14),
};

const MATERIALS = new Map<string, THREE.MeshStandardMaterial>();
function mat(color: string, roughness = 0.88) {
  const key = `${color}/${roughness}`;
  let m = MATERIALS.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness });
    MATERIALS.set(key, m);
  }
  return m;
}

const SCREENS = new Map<number, THREE.MeshStandardMaterial>();
function screen(glow: number) {
  let m = SCREENS.get(glow);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: "#1b1e24", roughness: 0.3, emissive: "#a9cbff", emissiveIntensity: glow });
    SCREENS.set(glow, m);
  }
  return m;
}

// ---- poses ----

type Joints = {
  body: THREE.Group;
  upper: THREE.Group;
  head: THREE.Group;
  hipL: THREE.Group;
  hipR: THREE.Group;
  kneeL: THREE.Group;
  kneeR: THREE.Group;
  shL: THREE.Group;
  shR: THREE.Group;
  elL: THREE.Group;
  elR: THREE.Group;
};
const JOINTS: (keyof Joints)[] = ["body", "upper", "head", "hipL", "hipR", "kneeL", "kneeR", "shL", "shR", "elL", "elR"];

const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

function legs(k: Joints, hip: number, knee: number, spread = 0) {
  k.hipL.rotation.set(hip, 0, spread);
  k.hipR.rotation.set(hip, 0, -spread);
  k.kneeL.rotation.x = knee;
  k.kneeR.rotation.x = knee;
}

function arms(k: Joints, shoulder: number, elbow: number, out = 0.07) {
  k.shL.rotation.set(shoulder, 0, out);
  k.shR.rotation.set(shoulder, 0, -out);
  k.elL.rotation.x = elbow;
  k.elR.rotation.x = elbow;
}

/**
 * Sets every joint for `activity` at time `t`. `stride` is the walking phase, in radians,
 * and `speed` how fast the figure is moving, so a walker who stops stands still.
 */
function pose(k: Joints, activity: Activity, t: number, stride: number, speed: number, seed: number) {
  for (const name of JOINTS) k[name].rotation.set(0, 0, 0);
  k.body.position.y = 0;
  // A slow look around, different for everyone.
  const glance = Math.sin(t * 0.19 + seed * 3.1) * Math.sin(t * 0.11 + seed) * 0.7;

  const stand = () => {
    arms(k, 0.02, -0.12);
    k.upper.rotation.z = 0.015 * Math.sin(t * 0.6 + seed);
    k.hipL.rotation.z = 0.03;
    k.hipR.rotation.z = -0.03;
    k.head.rotation.y = glance;
  };

  switch (activity) {
    case "walk":
    case "jog": {
      if (speed < 0.05) {
        stand();
        break;
      }
      const jog = activity === "jog";
      const swing = jog ? 0.6 : 0.42;
      const lift = jog ? 1.25 : 0.65;
      const arm = jog ? 0.5 : 0.3;
      const s = Math.sin(stride);
      const c = Math.cos(stride);
      k.hipL.rotation.x = -swing * s;
      k.hipR.rotation.x = swing * s;
      k.kneeL.rotation.x = 0.08 + lift * Math.max(0, c);
      k.kneeR.rotation.x = 0.08 + lift * Math.max(0, -c);
      k.shL.rotation.set(arm * s, 0, 0.05);
      k.shR.rotation.set(-arm * s, 0, -0.05);
      k.elL.rotation.x = k.elR.rotation.x = jog ? -1.45 : -0.22;
      k.body.position.y = jog ? 0.05 * Math.abs(c) - 0.04 : 0.022 * Math.abs(c) - 0.018;
      k.upper.rotation.x = jog ? 0.12 : 0.03;
      k.upper.rotation.y = 0.08 * s;
      k.head.rotation.y = glance * 0.4;
      break;
    }
    case "stand":
      stand();
      break;
    case "chat": {
      stand();
      // Talking with one hand.
      k.shR.rotation.x = -0.4 - 0.15 * Math.sin(t * 1.7 + seed);
      k.elR.rotation.x = -1.25 + 0.25 * Math.sin(t * 2.3 + seed);
      k.head.rotation.x = 0.05 * Math.sin(t * 1.9 + seed);
      k.head.rotation.y = glance * 0.3;
      break;
    }
    case "photo": {
      stand();
      // Raise the phone, hold it for the shot, lower it, look around.
      const c = (((t + seed * 4) % 11) + 11) % 11 / 11;
      const r = smooth(0, 0.09, c) * (1 - smooth(0.55, 0.64, c));
      k.shL.rotation.set(-1.15 * r, 0, 0.07 - 0.42 * r);
      k.shR.rotation.set(-1.15 * r, 0, -0.07 + 0.42 * r);
      k.elL.rotation.x = k.elR.rotation.x = -0.12 - 1.3 * r;
      k.head.rotation.x = -0.08 * r;
      k.head.rotation.y = glance * (1 - r);
      break;
    }
    case "sit":
    case "phone": {
      k.body.position.y = SEAT + 0.066 - HIP;
      legs(k, -1.52, 1.5, 0.05);
      k.kneeL.rotation.x = 1.5 - 0.3 * (seed % 2);
      if (activity === "phone") {
        k.shL.rotation.set(-0.3, 0, 0.1);
        k.shR.rotation.set(-0.36, 0, -0.12);
        k.elL.rotation.x = -1.45;
        k.elR.rotation.x = -1.7;
        k.head.rotation.x = 0.42;
        k.upper.rotation.x = 0.06;
      } else {
        arms(k, -0.45, -0.85, 0.12);
        k.upper.rotation.x = -0.05;
        k.head.rotation.y = glance;
      }
      break;
    }
    case "ground": {
      // Sitting on the grass, knees up, arms round them.
      k.body.position.y = 0.075 - HIP;
      legs(k, -2.0, 1.35, 0.08);
      arms(k, -0.95, -0.55, -0.02);
      k.upper.rotation.x = 0.12;
      k.head.rotation.y = glance * 0.6;
      break;
    }
    case "lounge": {
      // Legs out on the grass, leaning back on both hands.
      k.body.position.y = 0.075 - HIP;
      legs(k, -1.57, 0.05, 0.1);
      k.kneeR.rotation.x = 0.5;
      k.upper.rotation.x = -0.6;
      arms(k, 0.6, 0, 0.18);
      k.head.rotation.x = 0.35;
      k.head.rotation.y = glance * 0.5;
      break;
    }
    case "kite": {
      stand();
      // Arm up, holding the line, working it a little.
      k.shR.rotation.set(-1.95 + 0.08 * Math.sin(t * 1.3), 0, -0.1);
      k.elR.rotation.x = -0.25;
      k.shL.rotation.set(-1.1, 0, 0.15);
      k.elL.rotation.x = -0.7;
      k.upper.rotation.x = -0.08;
      k.head.rotation.x = -0.5;
      k.head.rotation.y = 0;
      break;
    }
  }
}

// ---- the figure ----

/**
 * One person, standing at the origin and facing +z. `motion.current` is how fast the figure
 * is being carried along, in metres a second, so the legs keep pace.
 */
export function Figure({ look, activity, seed = 0, motion }: { look: Look; activity: Activity; seed?: number; motion?: { current: number } }) {
  const body = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const hipL = useRef<THREE.Group>(null);
  const hipR = useRef<THREE.Group>(null);
  const kneeL = useRef<THREE.Group>(null);
  const kneeR = useRef<THREE.Group>(null);
  const shL = useRef<THREE.Group>(null);
  const shR = useRef<THREE.Group>(null);
  const elL = useRef<THREE.Group>(null);
  const elR = useRef<THREE.Group>(null);
  const stride = useRef(seed * 1.7);
  const size = look.size ?? 1;
  const child = size < 0.8;

  useFrame(({ clock }, dt) => {
    const k = {
      body: body.current,
      upper: upper.current,
      head: head.current,
      hipL: hipL.current,
      hipR: hipR.current,
      kneeL: kneeL.current,
      kneeR: kneeR.current,
      shL: shL.current,
      shR: shR.current,
      elL: elL.current,
      elR: elR.current,
    };
    if (JOINTS.some((name) => !k[name])) return;
    const speed = motion?.current ?? 0;
    const length = (activity === "jog" ? 2.1 : 1.35) * size;
    stride.current += ((Math.min(dt, 0.1) * speed) / length) * Math.PI * 2;
    pose(k as Joints, activity, clock.elapsedTime + seed * 7.3, stride.current, speed, seed);
  });

  const skin = mat(look.skin ?? "#e2b48c", 0.8);
  const shirt = mat(look.shirt);
  const trousers = mat(look.legs);
  const shin = look.shorts ? skin : trousers;
  const shoe = mat(look.shoes ?? "#2b2d31", 0.7);
  const hair = mat(look.hair ?? "#221c18", 0.7);
  const forearm = look.sleeves ? shirt : skin;
  const phone = screen(look.screen ?? 0);
  const holdsPhone = activity === "photo" || activity === "phone";

  const leg = (side: 1 | -1) => (
    <group ref={side > 0 ? hipL : hipR} position={[0.085 * side, HIP, 0]}>
      <mesh geometry={GEO.thigh} material={trousers} position-y={-0.216} castShadow />
      <group ref={side > 0 ? kneeL : kneeR} position-y={-0.432}>
        <mesh geometry={GEO.knee} material={look.shorts ? skin : trousers} />
        <mesh geometry={GEO.shin} material={shin} position-y={-0.212} castShadow />
        <mesh geometry={GEO.shoe} material={shoe} position={[0, -0.43, 0.04]} />
      </group>
    </group>
  );
  const arm = (side: 1 | -1) => (
    <group ref={side > 0 ? shL : shR} position={[0.19 * side, 0.5, 0]}>
      <mesh geometry={GEO.upperArm} material={shirt} position-y={-0.146} />
      <group ref={side > 0 ? elL : elR} position-y={-0.29}>
        <mesh geometry={GEO.elbow} material={forearm} />
        <mesh geometry={GEO.forearm} material={forearm} position-y={-0.13} />
        <mesh geometry={GEO.hand} material={skin} position-y={-0.28} />
        {holdsPhone && side < 0 && <mesh geometry={GEO.phone} material={phone} position={[0, -0.31, 0.03]} />}
      </group>
    </group>
  );

  return (
    <group scale={size}>
      <group ref={body}>
        <mesh geometry={GEO.pelvis} material={trousers} position-y={HIP + 0.03} castShadow />
        {leg(1)}
        {leg(-1)}
        <group ref={upper} position-y={HIP}>
          <mesh geometry={GEO.torso} material={shirt} position-y={0.31} scale={[1, 1, 0.68]} castShadow />
          {look.bag && <mesh geometry={GEO.pack} material={mat(look.bag)} position={[0, 0.36, -0.15]} castShadow />}
          {arm(1)}
          {arm(-1)}
          <group ref={head} position-y={0.6} scale={child ? 1.25 : 1}>
            <mesh geometry={GEO.neck} material={skin} position-y={0.03} />
            <mesh geometry={GEO.head} material={skin} position-y={0.16} castShadow />
            <mesh geometry={GEO.hair} material={hair} position-y={0.165} rotation-x={-0.4} />
            {look.longHair && <mesh geometry={GEO.ponytail} material={hair} position={[0, 0.11, -0.08]} />}
            {look.hat && (
              <group position-y={0.17}>
                <mesh geometry={GEO.hair} material={mat(look.hat)} scale={1.06} rotation-x={-0.15} />
                <mesh geometry={GEO.brim} material={mat(look.hat)} position={[0, 0.01, 0.12]} />
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}

/** A person who stays in one place: on a bench, at a railing, on the grass. */
export function Person({
  position,
  facing = 0,
  look,
  activity,
  seed = 0,
}: {
  position: P3;
  facing?: number;
  look: Look;
  activity: Activity;
  seed?: number;
}) {
  return (
    <group position={position} rotation-y={facing}>
      <Figure look={look} activity={activity} seed={seed} />
    </group>
  );
}

/** People sitting along a bench. The bench is the furniture `Bench`, given the same position and turn. */
export function OnBench({
  position,
  rotationY = 0,
  people,
}: {
  position: P3;
  rotationY?: number;
  people: { look: Look; x: number; activity?: "sit" | "phone"; seed?: number }[];
}) {
  return (
    <group position={position} rotation-y={rotationY}>
      {people.map((p, i) => (
        <Person key={i} position={[p.x, 0, -0.05]} look={p.look} activity={p.activity ?? "sit"} seed={p.seed ?? i * 3 + 1} />
      ))}
    </group>
  );
}

// ---- a dog ----

const DOG = {
  body: new THREE.CapsuleGeometry(0.1, 0.3, 4, 10),
  head: new THREE.SphereGeometry(0.085, 12, 10),
  snout: new THREE.BoxGeometry(0.07, 0.06, 0.1),
  ear: new THREE.BoxGeometry(0.05, 0.08, 0.02),
  leg: new THREE.CapsuleGeometry(0.03, 0.2, 3, 6),
  tail: new THREE.CapsuleGeometry(0.022, 0.16, 3, 6),
};

/** A medium dog trotting at heel, facing +z. */
function Dog({ color, motion, seed = 0 }: { color: string; motion?: { current: number }; seed?: number }) {
  const legs = useRef<(THREE.Group | null)[]>([]);
  const tail = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const gait = useRef(seed);
  useFrame(({ clock }, dt) => {
    const speed = motion?.current ?? 0;
    gait.current += ((Math.min(dt, 0.1) * speed) / 0.7) * Math.PI * 2;
    const s = Math.sin(gait.current) * (speed > 0.05 ? 0.55 : 0);
    legs.current.forEach((g, i) => {
      if (g) g.rotation.x = i === 0 || i === 3 ? s : -s;
    });
    const t = clock.elapsedTime + seed * 5;
    if (tail.current) tail.current.rotation.z = 0.5 * Math.sin(t * 9);
    if (head.current) head.current.rotation.y = speed > 0.05 ? 0.15 * Math.sin(t * 0.7) : 0.6 * Math.sin(t * 0.4);
  });
  const coat = mat(color, 0.95);
  return (
    <group>
      <mesh geometry={DOG.body} material={coat} position-y={0.36} rotation-x={Math.PI / 2} castShadow />
      <group ref={head} position={[0, 0.48, 0.25]}>
        <mesh geometry={DOG.head} material={coat} />
        <mesh geometry={DOG.snout} material={coat} position={[0, -0.03, 0.09]} />
        <mesh geometry={DOG.ear} material={mat("#3a2c22", 0.95)} position={[0.055, 0.06, -0.01]} rotation-z={-0.3} />
        <mesh geometry={DOG.ear} material={mat("#3a2c22", 0.95)} position={[-0.055, 0.06, -0.01]} rotation-z={0.3} />
      </group>
      {(
        [
          [0.065, 0.16],
          [-0.065, 0.16],
          [0.065, -0.16],
          [-0.065, -0.16],
        ] as const
      ).map(([x, z], i) => (
        <group
          key={i}
          ref={(g) => {
            legs.current[i] = g;
          }}
          position={[x, 0.3, z]}
        >
          <mesh geometry={DOG.leg} material={coat} position-y={-0.15} />
        </group>
      ))}
      <group ref={tail} position={[0, 0.42, -0.24]} rotation-x={-0.7}>
        <mesh geometry={DOG.tail} material={coat} position-y={0.1} />
      </group>
    </group>
  );
}

// ---- walking a route ----

/** A smooth route through `points`, with its length in metres. */
export function route(points: P3[], closed = false) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    closed,
    "centripetal",
  );
  return { curve, length: curve.getLength() };
}

/** Someone in a group out for a walk: a person or a dog, `side` metres to the left of the route. */
export type Member = { side: number; look?: Look; dog?: string };

/**
 * A group walking a route side by side at `speed` metres a second. On an open route they
 * walk to the end, stop for `pause` seconds, then turn and walk back. `offset` shifts them
 * along in time, so two groups on one route are apart.
 */
export function Stroll({
  points,
  members,
  speed = 1.1,
  offset = 0,
  pause = 5,
  loop = false,
  activity = "walk",
}: {
  points: P3[];
  members: Member[];
  speed?: number;
  offset?: number;
  pause?: number;
  loop?: boolean;
  activity?: "walk" | "jog";
}) {
  const path = useMemo(() => route(points, loop), [points, loop]);
  const motion = useRef(0);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const heading = useRef<number | null>(null);
  const at = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, dt) => {
    const { curve, length } = path;
    const t = clock.elapsedTime + offset;
    let u: number;
    let dir = 1;
    let moving = true;
    if (loop) {
      u = (((t * speed) % length) + length) % length / length;
    } else {
      const leg = length / speed;
      const cycle = 2 * (leg + pause);
      const k = ((t % cycle) + cycle) % cycle;
      if (k < leg) u = k / leg;
      else if (k < leg + pause) {
        u = 1;
        moving = false;
      } else if (k < 2 * leg + pause) {
        u = 1 - (k - leg - pause) / leg;
        dir = -1;
      } else {
        u = 0;
        moving = false;
      }
    }
    motion.current = moving ? speed : 0;
    curve.getPointAt(u, at);
    curve.getTangentAt(u, tangent);
    // Turn smoothly toward the way they are going; stay facing on when they stop.
    if (moving || heading.current === null) {
      const target = Math.atan2(tangent.x * dir, tangent.z * dir);
      if (heading.current === null) heading.current = target;
      let d = target - heading.current;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      heading.current += d * Math.min(1, Math.min(dt, 0.1) * 3);
    }
    members.forEach((m, i) => {
      const g = groups.current[i];
      if (!g) return;
      // Left of the route as drawn, so nobody swaps sides when the group turns back.
      g.position.set(at.x - tangent.z * m.side, at.y, at.z + tangent.x * m.side);
      g.rotation.y = heading.current ?? 0;
    });
  });

  return (
    <group>
      {members.map((m, i) => (
        <group
          key={i}
          ref={(g) => {
            groups.current[i] = g;
          }}
        >
          {m.dog ? <Dog color={m.dog} motion={motion} seed={i} /> : m.look && <Figure look={m.look} activity={activity} seed={i * 2 + offset} motion={motion} />}
        </group>
      ))}
    </group>
  );
}

// ---- cycling ----

/** A rider on a bicycle, facing +x. */
export function Bicycle({ shirt, frame = "#c8342c" }: { shirt: string; frame?: string }) {
  const dark = mat("#22262b", 0.6);
  const tube = mat(frame, 0.5);
  return (
    <group>
      {[-0.52, 0.52].map((x) => (
        <mesh key={x} position={[x, 0.34, 0]} material={dark}>
          <torusGeometry args={[0.32, 0.025, 6, 20]} />
        </mesh>
      ))}
      <mesh position={[0, 0.62, 0]} rotation-z={0.1} material={tube}>
        <boxGeometry args={[0.95, 0.045, 0.045]} />
      </mesh>
      <mesh position={[-0.2, 0.62, 0]} rotation-z={1.2} material={tube}>
        <boxGeometry args={[0.62, 0.04, 0.04]} />
      </mesh>
      <mesh position={[0.46, 0.72, 0]} rotation-z={1.25} material={dark}>
        <boxGeometry args={[0.8, 0.04, 0.04]} />
      </mesh>
      <mesh position={[0.36, 1.08, 0]} material={dark}>
        <boxGeometry args={[0.04, 0.04, 0.46]} />
      </mesh>
      {/* Rider: legs, a torso leaning on the bars, arms and head. */}
      {[-0.1, 0.1].map((z) => (
        <mesh key={z} position={[-0.08, 0.72, z]} rotation-z={z > 0 ? 0.25 : -0.2} material={mat("#2d3642", 0.9)}>
          <capsuleGeometry args={[0.065, 0.56, 3, 8]} />
        </mesh>
      ))}
      <mesh position={[0.02, 1.26, 0]} rotation-z={-0.55} material={mat(shirt, 0.9)} castShadow>
        <capsuleGeometry args={[0.15, 0.4, 3, 10]} />
      </mesh>
      {[-0.17, 0.17].map((z) => (
        <mesh key={z} position={[0.24, 1.22, z]} rotation-z={-1.25} material={mat(shirt, 0.9)}>
          <capsuleGeometry args={[0.045, 0.36, 3, 8]} />
        </mesh>
      ))}
      <mesh position={[0.26, 1.62, 0]} material={mat("#e2b48c", 0.8)}>
        <sphereGeometry args={[0.13, 14, 12]} />
      </mesh>
      <mesh position={[0.26, 1.68, 0]} scale={[1.1, 0.7, 1]} material={mat("#f2f2f2", 0.5)}>
        <sphereGeometry args={[0.145, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

/**
 * A cyclist riding a route at `speed` metres a second (negative to ride it backwards),
 * starting `offset` metres along it, keeping `keep` metres to the right of its middle.
 */
export function Cyclist({
  curve,
  length,
  speed,
  offset,
  shirt,
  frame,
  keep = 0.8,
}: {
  curve: THREE.Curve<THREE.Vector3>;
  length: number;
  speed: number;
  offset: number;
  shirt: string;
  frame?: string;
  keep?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const p = useMemo(() => new THREE.Vector3(), []);
  const t = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const along = (((clock.elapsedTime * Math.abs(speed) + offset) % length) + length) % length;
    const u = speed > 0 ? along / length : 1 - along / length;
    curve.getPointAt(u, p);
    curve.getTangentAt(u, t);
    if (speed < 0) t.negate();
    g.position.set(p.x - t.z * keep, p.y + 0.03, p.z + t.x * keep);
    g.rotation.y = Math.atan2(-t.z, t.x);
  });
  return (
    <group ref={group}>
      <Bicycle shirt={shirt} frame={frame} />
    </group>
  );
}

// ---- a kite ----

const KITE = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.7, 0, -0.5, 0.15, 0, 0, -0.6, 0, 0, 0.7, 0, 0, -0.6, 0, 0.5, 0.15, 0], 3));
  g.computeVertexNormals();
  return g;
})();

/** A kite flying `reach` metres out and `height` metres up from a hand at `hand`, on a line. */
export function Kite({ hand, heading, color, reach = 26, height = 22, seed = 0 }: { hand: P3; heading: number; color: string; reach?: number; height?: number; seed?: number }) {
  const kite = useRef<THREE.Group>(null);
  const line = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Array(12 * 3).fill(0), 3));
    return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: "#f4f4f4", transparent: true, opacity: 0.55 }));
  }, []);
  const tail = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Array(10 * 3).fill(0), 3));
    return new THREE.Line(geo, new THREE.LineBasicMaterial({ color }));
  }, [color]);
  const at = useMemo(() => new THREE.Vector3(), []);
  const lineRef = useRef<THREE.Line>(null);
  const tailRef = useRef<THREE.Line>(null);

  useFrame(({ clock }) => {
    const string = lineRef.current;
    const streamer = tailRef.current;
    if (!string || !streamer) return;
    const t = clock.elapsedTime + seed * 9;
    const sway = Math.sin(t * 0.5) * 2.2 + Math.sin(t * 1.3) * 0.6;
    const bob = Math.sin(t * 0.7) * 1.4;
    const sx = Math.sin(heading);
    const sz = Math.cos(heading);
    at.set(hand[0] + sx * reach + sz * sway, hand[1] + height + bob, hand[2] + sz * reach - sx * sway);
    const k = kite.current;
    if (k) {
      k.position.copy(at);
      k.rotation.set(-0.5, heading + Math.PI, 0.25 * Math.sin(t * 1.1));
    }
    // The line sags a little below the straight run from hand to kite.
    const p = string.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < 12; i++) {
      const f = i / 11;
      p.setXYZ(i, hand[0] + (at.x - hand[0]) * f, hand[1] + (at.y - hand[1]) * f - Math.sin(f * Math.PI) * 1.6, hand[2] + (at.z - hand[2]) * f);
    }
    p.needsUpdate = true;
    string.geometry.computeBoundingSphere();
    const q = streamer.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < 10; i++) {
      const f = i * 0.35;
      q.setXYZ(i, at.x + Math.sin(t * 3 + i * 0.8) * 0.12 * i * sz, at.y - 0.6 - f, at.z - Math.sin(t * 3 + i * 0.8) * 0.12 * i * sx);
    }
    q.needsUpdate = true;
    streamer.geometry.computeBoundingSphere();
  });

  return (
    <group>
      <group ref={kite}>
        <mesh geometry={KITE}>
          <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.7} />
        </mesh>
      </group>
      <primitive ref={lineRef} object={line} />
      <primitive ref={tailRef} object={tail} />
    </group>
  );
}
