"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { playCanDrop } from "@/lib/sound";
import { useEggHover, useTaps } from "./eggs";
import { QUALITY, useQuality } from "@/lib/quality";
import { facadeTexture, glowTexture, plankTexture, vendingTexture } from "../textures";
import { Surface } from "../materials/Surface";
import { withInteriors } from "../materials/interiors";

type Vec3 = [number, number, number];

let glowMap: THREE.Texture | null = null;

/** A soft halo that always faces the camera. It adds light to the picture without lighting anything. */
export function Glow({ position, size, color, opacity = 1 }: { position: Vec3; size: number; color: string; opacity?: number }) {
  const map = useMemo(() => (glowMap ??= glowTexture()), []);
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial
        map={map}
        color={color}
        opacity={opacity}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </sprite>
  );
}

/** A pool of light lying on the ground, under a lamp. */
export function LightPool({ position, size, color, opacity = 0.5 }: { position: Vec3; size: number; color: string; opacity?: number }) {
  const map = useMemo(() => (glowMap ??= glowTexture()), []);
  return (
    <mesh position={position} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={map}
        color={color}
        opacity={opacity}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

/** A park bench: timber slats on a dark metal frame. It faces +z before `rotationY`. */
export function Bench({ position, rotationY = 0, wood = "#8a623c", back = true }: { position: Vec3; rotationY?: number; wood?: string; back?: boolean }) {
  const planks = useMemo(() => plankTexture(wood, 2, 0.5, 8), [wood]);
  const timber = <Surface surface="wood" metres={[1.7, 0.13]} turned color={wood} map={planks} roughness={0.85} />;
  const metal = <meshStandardMaterial color="#22262b" roughness={0.5} metalness={0.7} />;
  return (
    <group position={position} rotation-y={rotationY}>
      {[-0.16, 0, 0.16].map((z) => (
        <mesh key={z} position={[0, 0.45, z]} castShadow receiveShadow>
          <boxGeometry args={[1.7, 0.04, 0.13]} />
          {timber}
        </mesh>
      ))}
      {back &&
        [0.62, 0.8].map((y) => (
          <mesh key={y} position={[0, y, -0.27]} rotation-x={-0.18} castShadow>
            <boxGeometry args={[1.7, 0.13, 0.035]} />
            {timber}
          </mesh>
        ))}
      {[-0.72, 0.72].map((x) => (
        <group key={x} position-x={x}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.05, 0.44, 0.46]} />
            {metal}
          </mesh>
          {back && (
            <mesh position={[0, 0.66, -0.27]} rotation-x={-0.18} castShadow>
              <boxGeometry args={[0.05, 0.5, 0.05]} />
              {metal}
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

const BEAM_VERTEX = /* glsl */ `
  varying float vAlong;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vAlong = uv.y;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = -view.xyz;
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * view;
  }
`;

const BEAM_FRAGMENT = /* glsl */ `
  uniform vec3 color;
  uniform float strength;
  varying float vAlong;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    // Thickest through the middle of the cone, where the eye looks through the most lit air;
    // thin at its silhouette, and fading from the lamp to the ground.
    // pow() of a value a hair below zero is NaN, which the bloom would smear across the frame.
    float along = clamp(vAlong, 0.0, 1.0);
    float facing = clamp(abs(dot(normalize(vNormal), normalize(vView))), 0.0, 1.0);
    float core = facing * facing * facing * facing;
    float fade = along * along * smoothstep(0.0, 0.25, along);
    // A shaft the camera stands inside would wash over everything, so it thins out up close.
    float near = smoothstep(6.0, 22.0, length(vView));
    float a = max(strength * core * fade * near, 0.0);
    gl_FragColor = vec4(color * a, 1.0);
  }
`;

/**
 * The shaft of light a lamp throws through hazy night air: a cone of additive glow from the
 * lamp to where it is aimed, brightest at its core and at the lamp.
 */
export function LightBeam({ from, to, spread = 0.22, color = "#fff2dc", strength = 0.08 }: { from: Vec3; to: Vec3; spread?: number; color?: string; strength?: number }) {
  const { geometry, quaternion } = useMemo(() => {
    const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const len = dir.length();
    const g = new THREE.CylinderGeometry(0.22, 0.22 + len * spread, len, 40, 1, true);
    g.translate(0, -len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
    return { geometry: g, quaternion: q };
  }, [from, to, spread]);
  const uniforms = useMemo(() => ({ color: { value: new THREE.Color(color) }, strength: { value: strength } }), [color, strength]);
  return (
    <mesh position={from} quaternion={quaternion} geometry={geometry} renderOrder={5} raycast={() => null}>
      <shaderMaterial
        vertexShader={BEAM_VERTEX}
        fragmentShader={BEAM_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

/**
 * A sports floodlight: a tall pole with a bank of LED panels aimed at `aim`.
 * The panels glow. Given a `beam` (in candela) on the better tiers, it also throws a pool of
 * light on the court; its shadows still come from the scene's key light.
 */
export function FloodLight({
  position,
  aim = [0, 0, 0],
  height = 9,
  color = "#eef3ff",
  beam,
}: {
  position: Vec3;
  aim?: Vec3;
  height?: number;
  color?: string;
  beam?: number;
}) {
  const turn = Math.atan2(aim[0] - position[0], aim[2] - position[2]);
  const reach = Math.hypot(aim[0] - position[0], aim[2] - position[2]);
  const quality = QUALITY[useQuality((s) => s.tier)];
  const lamps = quality.lamps;
  const target = useMemo(() => new THREE.Object3D(), []);
  const head = useMemo<Vec3>(() => [0, height - 0.12, 0.32], [height]);
  const drop = aim[1] - position[1];
  const spot = useMemo<Vec3>(() => [0, drop + 0.05, reach], [drop, reach]);
  return (
    <group position={position} rotation-y={turn}>
      {beam && lamps && (
        <>
          <primitive object={target} position={[0, aim[1] - position[1], reach]} />
          <spotLight
            position={[0, height - 0.2, 0.35]}
            target={target}
            intensity={beam}
            color={color}
            angle={0.75}
            penumbra={0.7}
            decay={2}
          />
        </>
      )}
      <mesh position-y={height / 2} castShadow>
        <cylinderGeometry args={[0.07, 0.11, height, 12]} />
        <meshStandardMaterial color="#2a2e33" roughness={0.45} metalness={0.8} />
      </mesh>
      <mesh position-y={0.25}>
        <cylinderGeometry args={[0.2, 0.24, 0.5, 12]} />
        <meshStandardMaterial color="#23272c" roughness={0.6} metalness={0.6} />
      </mesh>
      <mesh position={[0, height, 0.12]}>
        <boxGeometry args={[1.5, 0.07, 0.07]} />
        <meshStandardMaterial color="#2a2e33" roughness={0.45} metalness={0.8} />
      </mesh>
      {[-0.45, 0.45].map((x) => (
        <group key={x} position={[x, height - 0.06, 0.26]} rotation-x={0.75}>
          <mesh>
            <boxGeometry args={[0.72, 0.1, 0.42]} />
            <meshStandardMaterial color="#1d2024" roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh position-y={-0.055} rotation-x={Math.PI / 2}>
            <planeGeometry args={[0.64, 0.34]} />
            <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={3} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <Glow position={[0, height - 0.15, 0.4]} size={2.4} color={color} opacity={0.45} />
      {beam && quality.ambient && <LightBeam from={head} to={spot} color={color} />}
    </group>
  );
}

/** A promenade lamp: a dark post carrying one frosted globe. */
export function GlobeLamp({ position, height = 4.2, lit = 0.6 }: { position: Vec3; height?: number; lit?: number }) {
  return (
    <group position={position}>
      <mesh position-y={height / 2} castShadow>
        <cylinderGeometry args={[0.06, 0.1, height, 12]} />
        <meshStandardMaterial color="#1f3328" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position-y={0.35} castShadow>
        <cylinderGeometry args={[0.13, 0.17, 0.7, 12]} />
        <meshStandardMaterial color="#1f3328" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position-y={height + 0.02}>
        <cylinderGeometry args={[0.16, 0.1, 0.1, 12]} />
        <meshStandardMaterial color="#1f3328" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position-y={height + 0.34} castShadow>
        <sphereGeometry args={[0.3, 20, 16]} />
        <meshStandardMaterial color="#fbf6ea" roughness={0.25} emissive="#ffe6b0" emissiveIntensity={lit} />
      </mesh>
    </group>
  );
}

/** A drinks vending machine with a lit front, facing +z before `rotationY`. */
const CAN_COLORS = ["#c8102e", "#1b4ea8", "#f2c230", "#2e8b3d", "#f0f0f0", "#6b3a1f"];

/** A can dropping from the rack into the tray at the foot of a vending machine and sliding out a little. */
function Can({ color, since }: { color: string; since: number }) {
  const can = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const c = can.current;
    if (!c) return;
    const t = clock.elapsedTime - since;
    // A fall inside the machine, a knock into the tray, then it rolls forward to the flap.
    const fall = THREE.MathUtils.clamp(t / 0.25, 0, 1);
    const roll = THREE.MathUtils.smoothstep(t, 0.3, 0.8);
    c.position.set(0, 0.9 - 0.7 * fall * fall, 0.2 + 0.2 * roll);
    c.visible = t >= 0;
  });
  return (
    <group ref={can} visible={false}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.033, 0.033, 0.12, 14]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.6} />
      </mesh>
    </group>
  );
}

export function VendingMachine({ position, rotationY = 0, seed = 1, body = "#e9ecef" }: { position: Vec3; rotationY?: number; seed?: number; body?: string }) {
  const front = useMemo(() => vendingTexture(seed), [seed]);
  // Tap the machine and a can drops out, with the clunk and rattle; the last few stay in the tray.
  const clock = useThree((state) => state.clock);
  const [cans, setCans] = useState<{ color: string; since: number }[]>([]);
  const tap = useTaps(1, () => {
    const color = CAN_COLORS[Math.floor(Math.random() * CAN_COLORS.length)];
    setCans((c) => [...c.slice(-2), { color, since: clock.elapsedTime }]);
    playCanDrop();
  });
  const hover = useEggHover();
  return (
    <group position={position} rotation-y={rotationY} onClick={tap} {...hover}>
      {/* The tray's opening at the foot of the front, and whatever has dropped into it. */}
      <mesh position={[0, 0.2, 0.376]}>
        <planeGeometry args={[0.62, 0.16]} />
        <meshStandardMaterial color="#14171b" roughness={0.6} />
      </mesh>
      {cans.map((c, i) => (
        <group key={c.since} position-x={(i - 1) * 0.14}>
          <Can color={c.color} since={c.since} />
        </group>
      ))}
      <mesh position-y={0.92} castShadow>
        <boxGeometry args={[1.0, 1.84, 0.74]} />
        <meshStandardMaterial color={body} roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.94, 0.375]}>
        <planeGeometry args={[0.94, 1.7]} />
        <meshStandardMaterial map={front} emissiveMap={front} emissive="#ffffff" emissiveIntensity={0.8} roughness={0.3} />
      </mesh>
      <Glow position={[0, 1.2, 0.7]} size={3.2} color="#cfe4ff" opacity={0.35} />
    </group>
  );
}

/** A low garden light: a short post with a warm lantern on top. */
export function Lantern({ position, color = "#ffc777" }: { position: Vec3; color?: string }) {
  return (
    <group position={position}>
      <mesh position-y={0.2}>
        <boxGeometry args={[0.1, 0.4, 0.1]} />
        <meshStandardMaterial color="#2b2a28" roughness={0.7} />
      </mesh>
      <mesh position-y={0.52}>
        <boxGeometry args={[0.2, 0.26, 0.2]} />
        <meshStandardMaterial color="#fff2d8" emissive={color} emissiveIntensity={3.2} toneMapped={false} />
      </mesh>
      <mesh position-y={0.68}>
        <boxGeometry args={[0.28, 0.05, 0.28]} />
        <meshStandardMaterial color="#2b2a28" roughness={0.7} />
      </mesh>
      <Glow position={[0, 0.5, 0]} size={1.5} color={color} opacity={0.55} />
      <LightPool position={[0, 0.03, 0]} size={3.2} color={color} opacity={0.3} />
    </group>
  );
}

export type FacadeStyle = {
  wall: string;
  glass: string;
  lit: string[];
  litRatio: number;
  /** How strongly the lit windows shine. */
  glow: number;
  roughness?: number;
  metalness?: number;
};

/**
 * A box building with a window grid on its four walls. `floor` is the height of a storey
 * and `bay` the width of a window, in metres.
 */
export function Building({
  position,
  size,
  rotationY = 0,
  style,
  seed = 1,
  floor = 3.8,
  bay = 3.2,
}: {
  position: Vec3;
  size: Vec3;
  rotationY?: number;
  style: FacadeStyle;
  seed?: number;
  floor?: number;
  bay?: number;
}) {
  const [w, h, d] = size;
  const interiors = QUALITY[useQuality((s) => s.tier)].interiors;
  const materials = useMemo(() => {
    const cols = Math.max(4, Math.round(Math.max(w, d) / bay));
    const rows = Math.max(4, Math.round(h / floor));
    const tex = facadeTexture({
      wall: style.wall,
      glass: style.glass,
      lit: style.lit,
      litRatio: style.litRatio,
      cols,
      rows,
      seed,
    });
    const wall = new THREE.MeshStandardMaterial({
      map: tex.map,
      emissiveMap: tex.lights,
      emissive: "#ffffff",
      emissiveIntensity: style.glow,
      roughness: style.roughness ?? 0.4,
      metalness: style.metalness ?? 0.35,
    });
    if (interiors) withInteriors(wall, { cells: [cols, rows], seed });
    const roof = new THREE.MeshStandardMaterial({ color: style.wall, roughness: 0.9 });
    // Box faces in order: +x, -x, +y, -y, +z, -z.
    return [wall, wall, roof, roof, wall, wall];
  }, [style, w, h, d, floor, bay, seed, interiors]);

  useEffect(
    () => () => {
      for (const m of new Set(materials)) {
        m.map?.dispose();
        m.emissiveMap?.dispose();
        m.dispose();
      }
    },
    [materials],
  );

  return (
    <mesh position={[position[0], position[1] + h / 2, position[2]]} rotation-y={rotationY} material={materials}>
      <boxGeometry args={[w, h, d]} />
    </mesh>
  );
}

export type Beam = { a: THREE.Vector3; b: THREE.Vector3; thick: number };

/** A steel framework drawn as one batch of square members, each running from `a` to `b`. */
export function Lattice({ beams, color, roughness = 0.6, metalness = 0.5 }: { beams: Beam[]; color: string; roughness?: number; metalness?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const dummy = new THREE.Object3D();
    beams.forEach((beam, i) => {
      dummy.position.copy(beam.a).add(beam.b).multiplyScalar(0.5);
      dummy.lookAt(beam.b);
      dummy.scale.set(beam.thick, beam.thick, beam.a.distanceTo(beam.b));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [beams]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, beams.length]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </instancedMesh>
  );
}
