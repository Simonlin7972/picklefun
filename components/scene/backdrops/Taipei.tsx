"use client";

import { useMemo, useState } from "react";
import * as THREE from "three";
import { MeshReflectorMaterial } from "@react-three/drei";
import { QUALITY, useQuality } from "@/lib/quality";
import { COURT } from "@/lib/court";
import { Bench, Building, FloodLight, Glow, Lantern, LightPool, type FacadeStyle } from "../props/furniture";
import { Plants, type Placement } from "../props/plants";
import { OnBench, Person, toward } from "../props/people";
import { mottledTexture, pavingTexture } from "../textures";
import { City } from "./City";
import { Surface } from "../materials/Surface";
import { Taipei101 } from "./Taipei101";
import { Hills, XinyiLandmarks, clearOfLandmarks } from "./Xinyi";
import { GROUND, TOWER } from "./xinyiMap";
import { Airliner, Cloudscape, Moon } from "../props/sky";
import { TapTarget, useTaps } from "../props/eggs";
import { playChime } from "@/lib/sound";

const { surroundHalfW, surroundHalfL } = COURT;

/** Where the afterglow lies, as in the sky's glow in lib/scenes, and the moon up and to the left of the tower. */
const AFTERGLOW: [number, number, number] = [0.25, 0.03, -0.97];
const MOON: [number, number, number] = [-0.55, 0.36, -0.75];
const MOON_AT = new THREE.Vector3(...MOON).normalize().multiplyScalar(29000).toArray() as [number, number, number];

// The court is on the roof of a twelve-storey block in Xinyi, a few blocks from Taipei 101.
const ROOF = { west: -16.5, east: 16.5, north: -23, south: 20.5 };

const DUSK_CITY: FacadeStyle = {
  wall: "#3a3742",
  glass: "#2c3340",
  lit: ["#ffd29a", "#ffe8be", "#ffbf78", "#dfeaff"],
  litRatio: 0.22,
  glow: 1.0,
  roughness: 0.7,
  metalness: 0.1,
};

const STEEL = <meshStandardMaterial color="#c4c9ce" roughness={0.28} metalness={0.92} />;

/** A stainless rooftop water tank on its steel stand, as on every roof in Taipei. */
function WaterTank({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {[-0.7, 0.7].flatMap((x) =>
        [-0.7, 0.7].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.55, z]} castShadow>
            <boxGeometry args={[0.08, 1.1, 0.08]} />
            <meshStandardMaterial color="#6d7378" roughness={0.5} metalness={0.7} />
          </mesh>
        )),
      )}
      <mesh position-y={1.12} castShadow>
        <boxGeometry args={[1.7, 0.08, 1.7]} />
        <meshStandardMaterial color="#6d7378" roughness={0.5} metalness={0.7} />
      </mesh>
      <mesh position-y={2.25} castShadow>
        <cylinderGeometry args={[1.0, 1.0, 2.2, 28]} />
        {STEEL}
      </mesh>
      {[1.7, 2.25, 2.8].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[1.02, 1.02, 0.05, 28]} />
          <meshStandardMaterial color="#9aa0a6" roughness={0.35} metalness={0.9} />
        </mesh>
      ))}
      <mesh position-y={3.55} castShadow>
        <coneGeometry args={[1.0, 0.4, 28]} />
        {STEEL}
      </mesh>
      <mesh position-y={3.8}>
        <cylinderGeometry args={[0.22, 0.22, 0.14, 14]} />
        {STEEL}
      </mesh>
    </group>
  );
}

/** An air-conditioning condenser with a fan grille on top. */
function AirCon({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position-y={0.12}>
        <boxGeometry args={[1.5, 0.24, 0.5]} />
        <meshStandardMaterial color="#5b5f64" roughness={0.8} />
      </mesh>
      <mesh position-y={0.78} castShadow>
        <boxGeometry args={[1.35, 1.1, 1.0]} />
        <meshStandardMaterial color="#d3d6d8" roughness={0.55} metalness={0.3} />
      </mesh>
      <mesh position-y={1.34} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.42, 20]} />
        <meshStandardMaterial color="#22262a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.78, 0.505]}>
        <planeGeometry args={[1.2, 0.9]} />
        <meshStandardMaterial color="#9a9fa4" roughness={0.7} metalness={0.3} />
      </mesh>
    </group>
  );
}

/** A long concrete planter. */
function Planter({ position, length, rotationY = 0 }: { position: [number, number, number]; length: number; rotationY?: number }) {
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position-y={0.28} castShadow receiveShadow>
        <boxGeometry args={[length, 0.56, 0.72]} />
        <meshStandardMaterial color="#9b9c9a" roughness={0.9} />
      </mesh>
      <mesh position-y={0.565} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[length - 0.16, 0.56]} />
        <meshStandardMaterial color="#2c2620" roughness={1} />
      </mesh>
    </group>
  );
}

/** A strip of warm LED light, lying along x before `rotationY`. */
function LedStrip({ position, length, rotationY = 0 }: { position: [number, number, number]; length: number; rotationY?: number }) {
  return (
    <mesh position={position} rotation-y={rotationY}>
      <boxGeometry args={[length, 0.035, 0.035]} />
      <meshBasicMaterial color={[2.0, 1.3, 0.6]} toneMapped={false} />
    </mesh>
  );
}

const RED = <meshStandardMaterial color="#b3281f" roughness={0.5} metalness={0.4} />;

/** A red steel frame over a seating corner: four posts carrying I-beams. */
function SteelFrame({ position }: { position: [number, number, number] }) {
  const w = 5.6;
  const d = 7.4;
  const h = 3.1;
  return (
    <group position={position}>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[(sx * w) / 2, h / 2, (sz * d) / 2]} castShadow>
            <boxGeometry args={[0.2, h, 0.2]} />
            {RED}
          </mesh>
        )),
      )}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[(sx * w) / 2, h, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.07, 0.34, d + 0.9]} />
            {RED}
          </mesh>
          {[-0.17, 0.17].map((y) => (
            <mesh key={y} position-y={y} castShadow>
              <boxGeometry args={[0.24, 0.04, d + 0.9]} />
              {RED}
            </mesh>
          ))}
        </group>
      ))}
      {[-3.2, -1.6, 0, 1.6, 3.2].map((z) => (
        <mesh key={z} position={[0, h + 0.27, z]} castShadow>
          <boxGeometry args={[w + 1, 0.2, 0.1]} />
          {RED}
        </mesh>
      ))}
      <LedStrip position={[-w / 2 + 0.14, h - 0.2, 0]} length={d} rotationY={Math.PI / 2} />
      <LedStrip position={[w / 2 - 0.14, h - 0.2, 0]} length={d} rotationY={Math.PI / 2} />
      <LightPool position={[0, 0.03, 0]} size={9} color="#ffb86a" opacity={0.3} />
      <Bench position={[-1.5, 0, 0]} rotationY={Math.PI / 2} wood="#7a5a3c" />
      <mesh position={[0.9, 0.36, 0]} castShadow>
        <boxGeometry args={[0.9, 0.72, 1.6]} />
        <meshStandardMaterial color="#3a3d42" roughness={0.6} metalness={0.4} />
      </mesh>
    </group>
  );
}

/** The stair head: a small concrete room with a steel door and a lamp over it. Its door faces +x. */
function StairHead({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position-y={1.6} castShadow receiveShadow>
        <boxGeometry args={[3.4, 3.2, 4.2]} />
        <meshStandardMaterial color="#8d8e8c" roughness={0.9} />
      </mesh>
      <mesh position-y={3.27} castShadow>
        <boxGeometry args={[3.8, 0.14, 4.6]} />
        <meshStandardMaterial color="#6f706e" roughness={0.9} />
      </mesh>
      <mesh position={[1.705, 1.05, 0.6]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[1.0, 2.1]} />
        <meshStandardMaterial color="#3f5a60" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[1.705, 1.75, -1.0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[1.1, 0.8]} />
        <meshBasicMaterial color={[1.8, 1.35, 0.8]} toneMapped={false} />
      </mesh>
      <mesh position={[1.78, 2.45, 0.6]}>
        <boxGeometry args={[0.14, 0.12, 0.36]} />
        <meshBasicMaterial color={[2.6, 2.1, 1.3]} toneMapped={false} />
      </mesh>
      <Glow position={[2.0, 2.4, 0.6]} size={2.6} color="#ffd9a0" opacity={0.5} />
      <LightPool position={[3.0, 0.03, 0.6]} size={5} color="#ffd9a0" opacity={0.35} />
    </group>
  );
}

/** A rooftop in Xinyi at dusk: water tanks, condensers and planters around the court, with Taipei 101 over it. */
export function TaipeiScene() {
  const [fullMoon, setFullMoon] = useState(false);
  const tapMoon = useTaps(1, () => {
    setFullMoon((f) => !f);
    playChime();
  });
  const mirror = QUALITY[useQuality((s) => s.tier)].reflections;
  const { west, east, north, south } = ROOF;
  const deck = useMemo(() => pavingTexture("#6a6d72", "#4c4f54", 14, 18, 5), []);
  const streets = useMemo(() => mottledTexture("#2b2a33", "#3a3640", "#1f1e27", 260, 8), []);
  const w = east - west;
  const d = south - north;
  const cx = (west + east) / 2;
  const cz = (north + south) / 2;
  const sw = surroundHalfW;
  const sl = surroundHalfL;

  const palms: Placement[] = [
    { x: -sw - 1.05, z: -7.4, y: 0.5, s: 1.0, r: 0.3 },
    { x: -sw - 1.05, z: 6.6, y: 0.5, s: 0.9, r: 2.1 },
    { x: sw + 1.05, z: -5.8, y: 0.5, s: 0.95, r: 1.2 },
    { x: -3.6, z: -sl - 1.05, y: 0.5, s: 0.85, r: 4.0 },
    { x: 4.4, z: -sl - 1.05, y: 0.5, s: 1.0, r: 5.2 },
    { x: sw + 1.05, z: 5.4, y: 0.5, s: 0.9, r: 0.8 },
  ];
  const leaves: Placement[] = [
    { x: -sw - 1.05, z: -5.6, y: 0.5, s: 1.0, r: 0.5 },
    { x: -sw - 1.05, z: -1.2, y: 0.5, s: 0.9, r: 1.9 },
    { x: -sw - 1.05, z: 3.6, y: 0.5, s: 1.05, r: 3.3 },
    { x: sw + 1.05, z: -3.4, y: 0.5, s: 0.95, r: 2.4 },
    { x: sw + 1.05, z: 2.6, y: 0.5, s: 1.0, r: 4.4 },
    { x: -1.2, z: -sl - 1.05, y: 0.5, s: 1.0, r: 0.9 },
    { x: 1.8, z: -sl - 1.05, y: 0.5, s: 0.9, r: 2.8 },
    { x: sw + 1.05, z: 7.6, y: 0.5, s: 0.9, r: 1.1 },
  ];
  const canes: Placement[] = [
    { x: -sw - 1.05, z: 1.2, y: 0.5, s: 0.85, r: 0.2 },
    { x: -5.6, z: -sl - 1.05, y: 0.5, s: 0.9, r: 1.4 },
    { x: 6.4, z: -sl - 1.05, y: 0.5, s: 0.85, r: 2.9 },
    { x: sw + 1.05, z: -0.4, y: 0.5, s: 0.8, r: 3.6 },
    { x: west + 1.4, z: 2.2, y: 0.5, s: 1.0, r: 0.6 },
    { x: west + 1.4, z: -1.6, y: 0.5, s: 0.95, r: 2.2 },
  ];

  return (
    <group>
      {/* The block the court stands on, and its roof deck. */}
      <Building position={[cx, GROUND, cz]} size={[w, -GROUND - 0.3, d]} style={DUSK_CITY} seed={5} />
      <mesh rotation-x={-Math.PI / 2} position={[cx, -0.02, cz]} receiveShadow>
        <planeGeometry args={[w, d]} />
        {mirror ? (
          // Just after a shower: the deck holds a film of water that mirrors 101 and the lamps, blurred by its grain.
          <MeshReflectorMaterial
            map={deck}
            resolution={mirror}
            blur={[140, 50]}
            mixBlur={0.6}
            mixStrength={3}
            mixContrast={1.1}
            mirror={0.8}
            depthScale={0}
            roughness={0.35}
            metalness={0}
          />
        ) : (
          <Surface surface="concrete" metres={[w, d]} detail={0.5} map={deck} roughness={0.85} />
        )}
      </mesh>
      {/* Parapet, with a line of light under its coping. */}
      {(
        [
          [cx, north, w, 0],
          [cx, south, w, 0],
          [west, cz, d, Math.PI / 2],
          [east, cz, d, Math.PI / 2],
        ] as const
      ).map(([x, z, len, turn], i) => (
        <group key={i} position={[x, 0, z]} rotation-y={turn}>
          <mesh position-y={0.55} castShadow receiveShadow>
            <boxGeometry args={[len + 0.3, 1.1, 0.3]} />
            <meshStandardMaterial color="#8b8c8a" roughness={0.9} />
          </mesh>
          <mesh position-y={1.13}>
            <boxGeometry args={[len + 0.5, 0.08, 0.46]} />
            <meshStandardMaterial color="#75767a" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <LedStrip position={[cx, 1.05, north + 0.2]} length={w - 0.6} />
      <LedStrip position={[west + 0.2, 1.05, cz]} length={d - 0.6} rotationY={Math.PI / 2} />
      <LedStrip position={[east - 0.2, 1.05, cz]} length={d - 0.6} rotationY={Math.PI / 2} />

      {/* A warm line of light around the foot of the court's fence. */}
      <LedStrip position={[0, 0.04, -sl + 0.06]} length={sw * 2} />
      <LedStrip position={[0, 0.04, sl - 0.06]} length={sw * 2} />
      <LedStrip position={[-sw + 0.06, 0.04, 0]} length={sl * 2} rotationY={Math.PI / 2} />
      <LedStrip position={[sw - 0.06, 0.04, 0]} length={sl * 2} rotationY={Math.PI / 2} />
      <LightPool position={[-sw, 0.02, 0]} size={7} color="#ffb060" opacity={0.16} />
      <LightPool position={[sw, 0.02, 0]} size={7} color="#ffb060" opacity={0.16} />
      <LightPool position={[0, 0.02, -sl]} size={9} color="#ffb060" opacity={0.18} />

      {/* Floodlights at the far corners only, so nothing stands between the court and the view. */}
      {[-1, 1].map((sx) => (
        <FloodLight key={sx} position={[sx * (sw + 0.35), 0, -sl - 0.35]} aim={[0, 0, 0]} height={6.5} color="#fff0d8" beam={40} />
      ))}

      {/* Planters outside the fence, with palms, bamboo and big-leaved plants. */}
      <Planter position={[-sw - 1.05, 0, -4.2]} length={8.4} rotationY={Math.PI / 2} />
      <Planter position={[-sw - 1.05, 0, 4.6]} length={5.6} rotationY={Math.PI / 2} />
      <Planter position={[sw + 1.05, 0, -2.8]} length={7.6} rotationY={Math.PI / 2} />
      <Planter position={[sw + 1.05, 0, 6.2]} length={4.6} rotationY={Math.PI / 2} />
      <Planter position={[-3.4, 0, -sl - 1.05]} length={5.6} />
      <Planter position={[4.2, 0, -sl - 1.05]} length={5.8} />
      <Planter position={[west + 1.4, 0, 0.3]} length={5.4} rotationY={Math.PI / 2} />
      <Plants kind="palm" items={palms} glow={{ color: "#3a2c14", intensity: 0.5 }} />
      <Plants kind="broadleaf" items={leaves} glow={{ color: "#3a2c14", intensity: 0.5 }} />
      <Plants kind="bamboo" items={canes} glow={{ color: "#3a2c14", intensity: 0.5 }} />

      {/* Far left corner: water tanks. */}
      <WaterTank position={[west + 2.6, 0, north + 2.8]} />
      <WaterTank position={[west + 5.3, 0, north + 2.6]} scale={0.92} />
      <WaterTank position={[west + 2.7, 0, north + 5.7]} scale={0.8} />
      {/* A pipe run along the back parapet. */}
      <mesh position={[cx - 2, 0.42, north + 0.75]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.09, 0.09, w - 12, 10]} />
        <meshStandardMaterial color="#aab0b5" roughness={0.35} metalness={0.85} />
      </mesh>
      <mesh position={[cx - 2, 0.2, north + 0.95]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.06, 0.06, w - 12, 10]} />
        <meshStandardMaterial color="#b3552c" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Far right corner: the stair head and a row of condensers. */}
      <StairHead position={[east - 3.2, 0, north + 4.2]} />
      {[0, 1, 2, 3].map((i) => (
        <AirCon key={i} position={[east - 8.4 - i * 1.9, 0, north + 1.6]} />
      ))}
      <AirCon position={[east - 1.4, 0, -6]} rotationY={-Math.PI / 2} />
      <AirCon position={[east - 1.4, 0, -3.8]} rotationY={-Math.PI / 2} />

      {/* Left side: a red steel frame over a seat. */}
      <SteelFrame position={[west + 5.4, 0, -2.2]} />
      <Lantern position={[west + 1.2, 0, 8.6]} />
      <Lantern position={[-sw - 2.2, 0, -sl - 2.2]} />
      <Lantern position={[sw + 2.6, 0, -sl - 2.6]} />
      <Lantern position={[east - 1.2, 0, 9.4]} />

      {/* A few people up for the sunset: a photo of the tower, two friends on the bench, one at the parapet. */}
      <OnBench
        position={[west + 3.9, 0, -2.2]}
        rotationY={Math.PI / 2}
        people={[
          { look: { shirt: "#e7dccb", legs: "#3a4150", skin: "#e2b48c", longHair: true }, x: -0.45 },
          { look: { shirt: "#3c6e71", legs: "#c8bba3", skin: "#d9a884", bag: "#2d2f33", screen: 1.2 }, x: 0.4, activity: "phone" },
        ]}
      />
      <Person position={[-3.5, 0, north + 1.3]} facing={toward([-3.5, north + 1.3], TOWER)} look={{ shirt: "#f2f0ea", legs: "#4b5a73", skin: "#e6bd98", longHair: true, bag: "#b9a07a", screen: 1.2 }} activity="photo" seed={3} />
      <Person position={[-2.6, 0, north + 1.7]} facing={toward([-2.6, north + 1.7], TOWER) + 0.4} look={{ shirt: "#24303f", legs: "#7b6d5a", skin: "#d9a884" }} activity="chat" seed={7} />
      <Person position={[east - 1.1, 0, -12.5]} facing={Math.PI / 2 - 0.3} look={{ shirt: "#b8483b", legs: "#2d3138", skin: "#d9a884", hat: "#1f2228" }} activity="stand" seed={9} />

      {/* The city below, and the ridges around the basin. */}
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND}>
        <circleGeometry args={[20000, 64]} />
        <meshStandardMaterial map={streets} roughness={1} />
      </mesh>
      <Taipei101 />
      <XinyiLandmarks />
      <City seed={31} count={1100} inner={48} outer={2800} minHeight={16} maxHeight={95} style={DUSK_CITY} y={GROUND} keep={clearOfLandmarks} />
      <Hills />

      {/* The evening sky over the basin: a young moon above the afterglow, thin cloud catching the
          last light, and a flight on its way down into Songshan with its landing lights on. */}
      <Moon dir={MOON} size={fullMoon ? 1100 : 900} tilt={Math.PI - 0.55} full={fullMoon} />
      <Glow position={MOON_AT} size={fullMoon ? 5200 : 2600} color="#c6d2ff" opacity={fullMoon ? 0.32 : 0.22} />
      {/* Tap the moon and it waxes full; tap again and it is a crescent once more. */}
      <TapTarget position={MOON_AT} size={[1800, 1800, 1800]} onClick={tapMoon} />
      <Cloudscape
        sun={AFTERGLOW}
        seed={21}
        banks={8}
        lit="#9a6a8c"
        shade="#2a2a58"
        rim="#e89a88"
        wisps="#7c5c92"
        flecks={34}
        fleck="#4c4480"
        band="#f08a62"
        opacity={0.7}
      />
      <Airliner from={[-10000, 1700, -7000]} to={[7000, 300, -9500]} period={150} offset={20} landingLights />
      <Airliner from={[9000, 5200, -15000]} to={[-12000, 5400, -11000]} period={230} offset={120} />
    </group>
  );
}
