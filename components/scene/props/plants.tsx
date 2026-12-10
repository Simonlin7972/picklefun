"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../textures";
import { tickWind, withWind } from "../materials/wind";

export type PlantKind = "pine" | "ginkgo" | "cherry" | "cedar" | "shrub" | "palm" | "broadleaf" | "bamboo" | "grass" | "shade";

/** Where one plant stands: position, scale `s` and turn `r` about the vertical. */
export type Placement = { x: number; z: number; y?: number; s?: number; r?: number };

/** A piece of a plant: solid (trunk, limbs, the dense heart of a crown) or a card of cut-out leaves. */
type Part = { geo: THREE.BufferGeometry; color: string; vary?: number; leaves?: boolean; dim?: number };

/** A smooth, repeatable bumpiness for a point on a unit sphere. Shared vertices get the same value, so no cracks open. */
function lump(p: THREE.Vector3, seed: number) {
  return (
    Math.sin(p.x * 3.3 + seed) * Math.sin(p.y * 2.9 + seed * 1.7) * Math.sin(p.z * 3.7 + seed * 0.6) +
    0.5 * Math.sin(p.x * 7.1 + seed * 2.3) * Math.sin(p.z * 6.3 + seed)
  );
}

/** A lumpy ball of foliage with radii rx, ry, rz, centred on `at`. */
function blob(at: [number, number, number], rx: number, ry: number, rz: number, seed: number, bumps = 0.2) {
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + bumps * lump(v, seed);
    pos.setXYZ(i, at[0] + v.x * rx * k, at[1] + v.y * ry * k, at[2] + v.z * rz * k);
  }
  return geo;
}

/**
 * A crown made of many small tufts scattered through an ellipsoid, denser toward its skin.
 * It reads as leaves in clumps, where one big ball reads as a balloon.
 */
function crown(
  at: [number, number, number],
  radii: [number, number, number],
  count: number,
  tuft: number,
  seed: number,
  colors: string[],
  vary = 0.14,
): Part[] {
  const rand = rng(seed);
  const parts: Part[] = [];
  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1;
    const turn = rand() * Math.PI * 2;
    const ring = Math.sqrt(1 - u * u);
    const depth = 0.45 + 0.55 * Math.cbrt(rand());
    const r = tuft * (0.7 + rand() * 0.6);
    const centre = new THREE.Vector3(
      at[0] + Math.cos(turn) * ring * radii[0] * depth,
      at[1] + u * radii[1] * depth,
      at[2] + Math.sin(turn) * ring * radii[2] * depth,
    );
    // The dense heart of the tuft, a little smaller than the tuft, so light does not pass through the crown.
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position;
    const p = new THREE.Vector3();
    const core = 0.36;
    for (let k = 0; k < pos.count; k++) {
      p.fromBufferAttribute(pos, k);
      const bump = 1 + 0.22 * lump(p, seed + i);
      pos.setXYZ(k, p.x * r * core * bump, p.y * r * 0.8 * core * bump, p.z * r * core * bump);
    }
    geo.translate(centre.x, centre.y, centre.z);
    const color = colors[i % colors.length];
    // In the shade of the leaves around it, so it reads as depth rather than a solid ball.
    parts.push({ geo, color, vary, dim: 0.55 });
    // Around it, five crossed cards of cut-out leaves, which give the crown a ragged, see-through edge.
    const outward = centre.clone().sub(new THREE.Vector3(...at)).normalize();
    for (let c = 0; c < 5; c++) {
      parts.push({ geo: leafCard(centre, r * 2.4, rand, outward), color, vary, leaves: true });
    }
  }
  return parts;
}

/**
 * A square card `size` across, centred on `centre` and turned at random, for a cut-out leaf texture.
 * Its normals all point `outward` from the crown, so the leaves shade like the crown's surface.
 */
function leafCard(centre: THREE.Vector3, size: number, rand: () => number, outward: THREE.Vector3) {
  const geo = new THREE.PlaneGeometry(size, size);
  geo.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * Math.PI, rand() * Math.PI * 2, rand() * Math.PI)));
  geo.translate(centre.x, centre.y, centre.z);
  const normals = geo.attributes.normal;
  for (let k = 0; k < normals.count; k++) normals.setXYZ(k, outward.x, outward.y, outward.z);
  return geo;
}

/** A straight limb from `a` to `b`, tapering from radius r0 to r1. */
function limb(a: [number, number, number], b: [number, number, number], r0: number, r1: number) {
  const from = new THREE.Vector3(...a);
  const to = new THREE.Vector3(...b);
  const geo = new THREE.CylinderGeometry(r1, r0, from.distanceTo(to), 7, 1);
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  geo.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return geo;
}

/**
 * Joins parts into two geometries, solid and leaf cards, colouring each part and shading it
 * darker underneath, where less light reaches.
 */
function assemble(parts: Part[], seed: number): PlantGeometry {
  const rand = rng(seed);
  const base = new THREE.Color();
  const painted = parts.map(({ geo, color, vary = 0.1, leaves = false, dim = 1 }) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.computeBoundingBox();
    const box = g.boundingBox!;
    const span = Math.max(box.max.y - box.min.y, 0.001);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    base.set(color);
    // One tone for the whole part, so each tuft or limb differs a little from its neighbours.
    // Leaf cards are a touch lighter: they are the sunlit outer leaves.
    const tone = (1 + (rand() - 0.5) * vary * 2) * (leaves ? 1.08 : 1) * dim;
    for (let i = 0; i < pos.count; i++) {
      const up = (pos.getY(i) - box.min.y) / span;
      const shade = tone * (leaves ? 0.75 + 0.25 * up : 0.55 + 0.45 * up);
      colors.set([base.r * shade, base.g * shade, base.b * shade], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2));
    return { g, leaves };
  });
  // Each part keeps its own smooth normals, so foliage shades as soft clumps, not facets.
  const solid = mergeGeometries(painted.filter((p) => !p.leaves).map((p) => p.g), false);
  const cards = painted.filter((p) => p.leaves).map((p) => p.g);
  return { solid, leaves: cards.length ? mergeGeometries(cards, false) : null, height: 0 };
}

type PlantGeometry = { solid: THREE.BufferGeometry; leaves: THREE.BufferGeometry | null; height: number };

const BARK = "#4b3a2d";

/** A Japanese black pine: a leaning trunk carrying flat, layered pads of needles. About 9 m tall. */
function pine() {
  const greens = ["#24382a", "#2b4230", "#1f3226", "#304a36"];
  const pad = (at: [number, number, number], r: number, seed: number) => crown(at, [r, r * 0.22, r * 0.85], 12, r * 0.4, seed, greens, 0.2);
  return assemble(
    [
      { geo: limb([0, 0, 0], [0.5, 3.2, 0.1], 0.3, 0.24), color: BARK },
      { geo: limb([0.5, 3.2, 0.1], [0.1, 6.2, -0.3], 0.24, 0.17), color: BARK },
      { geo: limb([0.1, 6.2, -0.3], [0.6, 8.4, 0.1], 0.17, 0.08), color: BARK },
      { geo: limb([0.4, 3.6, 0.1], [2.3, 4.6, 0.5], 0.12, 0.05), color: BARK },
      { geo: limb([0.2, 5.4, -0.2], [-2.0, 6.1, -0.9], 0.11, 0.05), color: BARK },
      { geo: limb([0.2, 6.6, -0.2], [1.3, 7.2, -1.3], 0.09, 0.04), color: BARK },
      ...pad([2.5, 4.9, 0.6], 2.0, 1),
      ...pad([-2.2, 6.3, -1.0], 2.1, 2),
      ...pad([1.3, 7.3, -1.4], 1.9, 3),
      ...pad([-0.7, 8.1, 0.9], 2.0, 4),
      ...pad([0.7, 9.1, 0.1], 2.2, 5),
    ],
    11,
  );
}

/** A ginkgo in autumn: a straight trunk and a tall golden crown. About 10 m tall. */
function ginkgo() {
  const golds = ["#c79a1c", "#d6aa24", "#b88a16", "#dcb430"];
  return assemble(
    [
      { geo: limb([0, 0, 0], [0, 5.2, 0], 0.26, 0.15), color: "#5a4a3a" },
      { geo: limb([0, 3.4, 0], [1.2, 5.2, 0.4], 0.1, 0.04), color: "#5a4a3a" },
      { geo: limb([0, 3.8, 0], [-1.1, 5.6, -0.5], 0.1, 0.04), color: "#5a4a3a" },
      ...crown([0, 6.6, 0], [1.9, 3.2, 1.9], 34, 0.8, 6, golds, 0.18),
      ...crown([0, 9.3, 0], [1.0, 1.2, 1.0], 8, 0.6, 7, golds, 0.18),
    ],
    12,
  );
}

/** A park shade tree such as a banyan or autumn maple: a short trunk under a broad, rounded green crown. About 8 m tall. */
function shade() {
  const greens = ["#3f7d3a", "#4c8c42", "#356d33", "#5b9a48", "#2f6230"];
  return assemble(
    [
      { geo: limb([0, 0, 0], [0.1, 2.6, 0], 0.34, 0.26), color: "#5b4a3a" },
      { geo: limb([0.1, 2.4, 0], [2.3, 4.6, 0.5], 0.2, 0.07), color: "#5b4a3a" },
      { geo: limb([0.1, 2.4, 0], [-2.2, 4.7, -0.6], 0.2, 0.07), color: "#5b4a3a" },
      { geo: limb([0.1, 2.4, 0], [0.4, 5.0, 2.0], 0.18, 0.06), color: "#5b4a3a" },
      { geo: limb([0.1, 2.4, 0], [-0.5, 4.9, -2.1], 0.18, 0.06), color: "#5b4a3a" },
      ...crown([0, 5.4, 0], [4.2, 2.1, 4.2], 72, 0.9, 23, greens, 0.1),
      ...crown([0, 6.8, 0], [2.6, 1.2, 2.6], 18, 0.8, 24, greens, 0.1),
    ],
    21,
  );
}

/** A cherry tree in full bloom: spreading limbs under clouds of blossom. About 6 m tall. */
function cherry() {
  const pinks = ["#f6c9d8", "#f2b6ca", "#fbdbe6", "#efc0d2"];
  return assemble(
    [
      { geo: limb([0, 0, 0], [0.1, 2.0, 0], 0.26, 0.2), color: "#40302a" },
      { geo: limb([0.1, 2.0, 0], [1.9, 3.9, 0.3], 0.16, 0.06), color: "#40302a" },
      { geo: limb([0.1, 2.0, 0], [-1.8, 4.0, -0.4], 0.16, 0.06), color: "#40302a" },
      { geo: limb([0.1, 2.0, 0], [0.2, 4.3, 1.5], 0.14, 0.05), color: "#40302a" },
      { geo: limb([0.1, 2.0, 0], [-0.3, 4.1, -1.6], 0.13, 0.05), color: "#40302a" },
      ...crown([0, 4.7, 0], [3.2, 1.5, 3.2], 34, 0.95, 20, pinks, 0.07),
    ],
    13,
  );
}

/** A cedar: a bare lower trunk and tiers of dark boughs. About 14 m tall. */
function cedar() {
  const tiers = [
    { y: 3.6, r: 2.9, h: 3.4 },
    { y: 5.8, r: 2.5, h: 3.2 },
    { y: 8.0, r: 2.0, h: 3.0 },
    { y: 10.2, r: 1.5, h: 2.8 },
    { y: 12.3, r: 0.95, h: 2.6 },
  ];
  return assemble(
    [
      { geo: limb([0, 0, 0], [0, 11, 0], 0.32, 0.12), color: "#4a3a30" },
      ...tiers.map((t, i) => {
        const geo = new THREE.ConeGeometry(t.r, t.h, 9, 2);
        geo.translate(0, t.y + t.h / 2 - 1.2, 0);
        return { geo, color: i % 2 ? "#28463a" : "#22402f", vary: 0.12 };
      }),
    ],
    14,
  );
}

/** A low rounded bush, about 1 m tall. */
function shrub() {
  return assemble(crown([0, 0.5, 0], [0.85, 0.42, 0.8], 10, 0.36, 31, ["#34523a", "#3c5e3d", "#2c4732"]), 15);
}

/** A fan of long drooping fronds around `top`. */
function fronds(top: [number, number, number], count: number, length: number, color: string, seed: number): Part[] {
  return Array.from({ length: count }, (_, i) => {
    const turn = (i / count) * Math.PI * 2 + seed;
    const droop = 0.25 + ((i * 7) % 5) * 0.09;
    const geo = new THREE.SphereGeometry(1, 6, 4);
    geo.scale(length / 2, 0.035 * length, 0.17 * length);
    geo.translate(length / 2, 0, 0);
    geo.rotateZ(-droop);
    geo.rotateY(turn);
    geo.translate(...top);
    return { geo, color, vary: 0.16 };
  });
}

/** A small potted palm, about 3 m tall. */
function palm() {
  return assemble(
    [
      { geo: limb([0, 0, 0], [0.08, 1.0, 0], 0.17, 0.14), color: "#6a5a45" },
      { geo: limb([0.08, 1.0, 0], [0, 2.1, 0.05], 0.14, 0.11), color: "#75644c" },
      ...fronds([0, 2.1, 0.05], 11, 1.9, "#3f7d43", 0.3),
      ...fronds([0, 2.25, 0.05], 7, 1.3, "#58994e", 0.9),
    ],
    16,
  );
}

/** A big-leaved tropical plant such as a monstera, about 1.5 m tall. */
function broadleaf() {
  const leaves: Part[] = Array.from({ length: 9 }, (_, i) => {
    const turn = (i / 9) * Math.PI * 2 + 0.4;
    const reach = 0.55 + (i % 3) * 0.22;
    const height = 0.6 + ((i * 5) % 4) * 0.25;
    const geo = new THREE.SphereGeometry(1, 7, 5);
    geo.scale(0.5, 0.03, 0.4);
    geo.rotateZ(0.5 - (i % 3) * 0.3);
    geo.translate(reach, height, 0);
    geo.rotateY(turn);
    return { geo, color: i % 2 ? "#2f7a46" : "#276a3d", vary: 0.12 };
  });
  const stems: Part[] = leaves.map((_, i) => {
    const turn = (i / 9) * Math.PI * 2 + 0.4;
    const reach = 0.55 + (i % 3) * 0.22;
    const height = 0.6 + ((i * 5) % 4) * 0.25;
    return {
      geo: limb([0, 0, 0], [Math.cos(turn) * reach * 0.8, height, -Math.sin(turn) * reach * 0.8], 0.03, 0.02),
      color: "#3a6b3a",
    };
  });
  return assemble([...stems, ...leaves], 17);
}

/** A clump of bamboo, about 3.5 m tall. */
function bamboo() {
  const rand = rng(18);
  const parts: Part[] = [];
  for (let i = 0; i < 9; i++) {
    const x = (rand() - 0.5) * 0.9;
    const z = (rand() - 0.5) * 0.6;
    const h = 2.6 + rand() * 1.2;
    const lean = (rand() - 0.5) * 0.5;
    parts.push({ geo: limb([x, 0, z], [x + lean, h, z + lean * 0.4], 0.03, 0.02), color: "#7c9a4a" });
    for (let k = 0; k < 3; k++) {
      const t = 0.55 + k * 0.17;
      parts.push({
        geo: blob([x + lean * t + (rand() - 0.5) * 0.5, h * t, z + (rand() - 0.5) * 0.5], 0.42, 0.26, 0.42, 40 + i * 3 + k),
        color: k % 2 ? "#6fa055" : "#5c8f49",
        vary: 0.14,
      });
    }
  }
  return assemble(parts, 18);
}

/** A tuft of long grass, about 0.5 m tall. */
function grass() {
  const rand = rng(19);
  const parts: Part[] = [];
  for (let i = 0; i < 14; i++) {
    const turn = rand() * Math.PI * 2;
    const lean = 0.08 + rand() * 0.3;
    const h = 0.3 + rand() * 0.35;
    parts.push({
      geo: limb([0, 0, 0], [Math.cos(turn) * lean, h, Math.sin(turn) * lean], 0.018, 0.004),
      color: rand() > 0.5 ? "#8a9a55" : "#6f8a48",
    });
  }
  return assemble(parts, 19);
}

const BUILD: Record<PlantKind, () => PlantGeometry> = { pine, ginkgo, cherry, cedar, shrub, palm, broadleaf, bamboo, grass, shade };
const cache = new Map<PlantKind, PlantGeometry>();

function geometryFor(kind: PlantKind) {
  let geo = cache.get(kind);
  if (!geo) {
    geo = BUILD[kind]();
    geo.solid.computeBoundingBox();
    geo.height = geo.solid.boundingBox!.max.y;
    cache.set(kind, geo);
  }
  return geo;
}

/** How each kind moves in the wind: tall trees sway slowly, palms and bamboo bend more, grass flicks. */
const SWAY: Record<PlantKind, { bend: number; flutter: number; speed: number }> = {
  pine: { bend: 0.12, flutter: 0.03, speed: 0.8 },
  ginkgo: { bend: 0.18, flutter: 0.05, speed: 0.9 },
  cherry: { bend: 0.12, flutter: 0.05, speed: 0.9 },
  cedar: { bend: 0.14, flutter: 0, speed: 0.7 },
  shade: { bend: 0.16, flutter: 0.05, speed: 0.85 },
  shrub: { bend: 0.03, flutter: 0.02, speed: 1.2 },
  palm: { bend: 0.1, flutter: 0.04, speed: 1.3 },
  broadleaf: { bend: 0.05, flutter: 0.03, speed: 1.4 },
  bamboo: { bend: 0.16, flutter: 0.04, speed: 1.2 },
  grass: { bend: 0.08, flutter: 0, speed: 1.8 },
};

/** The leaf shapes each kind's cards are cut from. */
const LEAF_SHAPE: Partial<Record<PlantKind, LeafShape>> = { pine: "needles", ginkgo: "fans", cherry: "blossom", shade: "leaves", shrub: "leaves" };

/**
 * Many plants of one kind, drawn in a single call. `glow` lights them from within,
 * standing in for garden uplights at night.
 */
export function Plants({
  kind,
  items,
  glow,
  shadows = true,
}: {
  kind: PlantKind;
  items: Placement[];
  glow?: { color: string; intensity: number };
  shadows?: boolean;
}) {
  const solid = useRef<THREE.InstancedMesh>(null);
  const cards = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => geometryFor(kind), [kind]);
  const shape = LEAF_SHAPE[kind];
  const glowColor = glow?.color;
  const glowIntensity = glow?.intensity;

  const materials = useMemo(() => {
    const sway = SWAY[kind];
    const emissive = new THREE.Color(glowColor ?? "#000000");
    const intensity = glowIntensity ?? 0;
    const body = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, emissive, emissiveIntensity: intensity });
    withWind(body, { bend: sway.bend, height: geo.height, flutter: 0, speed: sway.speed });
    if (!shape || !geo.leaves) return { body, leaves: null };
    const leaves = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.8,
      map: leafTexture(shape),
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      emissive,
      emissiveIntensity: intensity,
    });
    // Both faces of a card take the crown's outward normal: leaves catch the light the same from either side.
    // Daylight also shines through thin leaves, so the shaded side glows faintly in its own colour.
    // At night (a lit scene passes `glow`) there is next to none.
    const through = { value: glowColor ? 0.03 : 0.22 };
    // Looking towards the sun, the crown lights up from behind: sunlight passing through the leaves
    // comes out warm yellow-green, strongest on the side of the crown away from the sun.
    const backlit = { value: glowColor ? 0 : 0.42 };
    leaves.onBeforeCompile = (shader) => {
      shader.uniforms.leafThrough = through;
      shader.uniforms.leafBacklit = backlit;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float leafThrough;\nuniform float leafBacklit;")
        .replace(
          "#include <normal_fragment_begin>",
          THREE.ShaderChunk.normal_fragment_begin.replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;", "float faceDirection = 1.0;"),
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * leafThrough;
          #if NUM_DIR_LIGHTS > 0
          {
            vec3 toSun = directionalLights[ 0 ].direction;
            vec3 toEye = normalize( vViewPosition );
            float against = pow( clamp( dot( -toEye, toSun ), 0.0, 1.0 ), 3.0 );
            float farSide = 0.35 + 0.65 * clamp( -dot( normal, toSun ), 0.0, 1.0 );
            vec3 passed = diffuseColor.rgb * vec3( 1.15, 1.3, 0.55 );
            totalEmissiveRadiance += passed * directionalLights[ 0 ].color * ( against * farSide * leafBacklit );
          }
          #endif`,
        )
        // A card seen edge-on is a streak, not leaves: fade it out by its true facing, taken from the surface itself.
        .replace(
          "#include <alphatest_fragment>",
          `{
            vec3 cardNormal = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );
            diffuseColor.a *= smoothstep( 0.12, 0.4, abs( dot( cardNormal, normalize( vViewPosition ) ) ) );
          }
          #include <alphatest_fragment>`,
        );
    };
    withWind(leaves, { bend: sway.bend, height: geo.height, flutter: sway.flutter, speed: sway.speed }, "-leaves");
    return { body, leaves };
  }, [kind, geo, shape, glowColor, glowIntensity]);
  useEffect(
    () => () => {
      materials.body.dispose();
      materials.leaves?.dispose();
    },
    [materials],
  );
  useFrame(({ clock }) => tickWind(clock.elapsedTime));

  const showCards = !!materials.leaves && !!geo.leaves;
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    for (const m of [solid.current, cards.current]) {
      if (!m) continue;
      items.forEach((p, i) => {
        dummy.position.set(p.x, p.y ?? 0, p.z);
        dummy.rotation.set(0, p.r ?? 0, 0);
        dummy.scale.setScalar(p.s ?? 1);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
      });
      m.count = items.length;
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
    }
  }, [items, showCards]);

  return (
    <group>
      <instancedMesh ref={solid} args={[geo.solid, undefined, items.length]} material={materials.body} castShadow={shadows} receiveShadow={shadows} />
      {showCards && (
        <instancedMesh ref={cards} args={[geo.leaves!, undefined, items.length]} material={materials.leaves!} castShadow={shadows} receiveShadow={shadows} />
      )}
    </group>
  );
}

type LeafShape = "leaves" | "needles" | "fans" | "blossom";
const leafTextures = new Map<LeafShape, THREE.Texture>();

/**
 * A spray of leaves on a clear background, white so the card's vertex colour tints it, and
 * denser toward the middle so each card reads as a clump with a ragged edge.
 */
function leafTexture(shape: LeafShape) {
  const cached = leafTextures.get(shape);
  if (cached) return cached;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = rng(shape.length * 31 + 7);
  const count = shape === "needles" ? 520 : shape === "blossom" ? 420 : 260;
  for (let i = 0; i < count; i++) {
    // Most leaves near the middle, thinning out to the edge.
    const a = rand() * Math.PI * 2;
    const d = Math.pow(rand(), 0.7) * size * 0.45;
    const x = size / 2 + Math.cos(a) * d;
    const y = size / 2 + Math.sin(a) * d;
    const g = 200 + Math.floor(rand() * 55);
    ctx.fillStyle = `rgb(${g},${g},${g})`;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI * 2);
    if (shape === "needles") {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
    } else if (shape === "blossom") {
      // Five round petals around a centre.
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.arc(Math.cos((k * Math.PI * 2) / 5) * 5, Math.sin((k * Math.PI * 2) / 5) * 5, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (shape === "fans") {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 12, -0.9, 0.9);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(-10, -0.5, 20, 1);
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  leafTextures.set(shape, tex);
  return tex;
}

/**
 * Scatters `count` plants over a rectangle, skipping any spot `keep` rejects.
 * The result is the same every time for the same seed.
 */
export function scatter(
  seed: number,
  count: number,
  area: { x: [number, number]; z: [number, number] },
  keep: (x: number, z: number) => boolean,
  size: [number, number] = [0.8, 1.25],
): Placement[] {
  const rand = rng(seed);
  const out: Placement[] = [];
  for (let tries = 0; out.length < count && tries < count * 12; tries++) {
    const x = area.x[0] + rand() * (area.x[1] - area.x[0]);
    const z = area.z[0] + rand() * (area.z[1] - area.z[0]);
    const s = size[0] + rand() * (size[1] - size[0]);
    const r = rand() * Math.PI * 2;
    if (keep(x, z)) out.push({ x, z, s, r });
  }
  return out;
}
