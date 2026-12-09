"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { playerAnchor } from "@/lib/labels";
import { SCENES } from "@/lib/scenes";
import { layoutOf, useSheet } from "@/lib/sheet";
import { useApp, type ChapterId } from "@/lib/store";
import { OVERVIEW, ZONE_BY_ID, type CameraView } from "@/lib/zones";

const OVERVIEW_PORTRAIT: CameraView = { position: [2.5, 11, 17], target: [0, 0, 0] };

/** On a phone the players behind both baselines have to fit above the panel, so this view stands further back. */
const STAGE_PORTRAIT: CameraView = { position: [2.5, 14, 21], target: [0, 0, 1.6] };

/** Fixed starting views for the chapters that play something on the court. */
const STAGE_VIEW: Record<Exclude<ChapterId, "tour" | "quiz">, CameraView> = {
  // From behind the server, looking down the court at the landing area.
  serve: { position: [3.4, 4.8, 13.6], target: [0, 0.4, -1.5] },
  // High and off to one side: both players stay clear of the panel and the bounces read as arcs.
  bounce: { position: [7.5, 6.5, 13.5], target: [0, 0.3, 0.5] },
  // Low and close to the near kitchen line, where the feet are.
  kitchen: { position: [7.2, 3.6, 8.6], target: [0, 0.6, -0.4] },
  // Behind the near team, so left and right read the way the players see them, and low enough to follow the ball.
  score: { position: [3.2, 8.2, 16.8], target: [0, 0.3, 0.4] },
  cases: { position: [7.5, 6.5, 13.5], target: [0, 0.3, 0.5] },
  // Where the strokes chapter starts, before the camera settles in behind you.
  strokes: { position: [2.6, 3, 7.5], target: [0, 0.9, 0] },
  // Behind the serving team and high, so all four players and both kitchen lines are in view.
  position: { position: [3.2, 9.5, 17.5], target: [0, 0, 0] },
};

/**
 * How far the picture moves out from under the HUD panel: right on wide screens
 * (panel on the left), up on an upright phone (a sheet at the bottom). A folded panel
 * leaves only a small bar, so the picture settles back towards the middle. On a phone
 * the court is centred in what the lesson leaves free: above the sheet, until the sheet
 * covers most of the screen, or beside the column when the phone is on its side.
 */
function lensShift(w: number, h: number, panelOpen: boolean): [number, number] {
  const lesson = useSheet.getState();
  const layout = layoutOf(w, h);
  if (layout === "desk") return [panelOpen ? -170 : 0, 0];
  if (layout === "side") return [-lesson.right / 2, 0];
  return [0, Math.min(lesson.height / 2, h * 0.24)];
}

function applyLens(camera: THREE.PerspectiveCamera, w: number, h: number, [x, y]: [number, number]) {
  camera.setViewOffset(w, h, x, y, w, h);
  camera.updateProjectionMatrix();
}

/**
 * The lens for everything but a location's establishing shot, which brings its own.
 * Portrait screens get a wider one, because the court has to fit a narrow frame.
 */
const baseFov = (portrait: boolean) => (portrait ? 55 : 38);

/** The views are composed for a free area about this much wider than it is tall. */
const COMPOSED_ASPECT = 1.15;

/**
 * How much further back the camera stands on a phone held sideways. The lesson's column
 * takes a large share of the width there, so what is left for the court is close to square.
 */
const sideBack = (w: number, h: number, right: number) => THREE.MathUtils.clamp((COMPOSED_ASPECT * h) / Math.max(w - right, 1), 1, 1.6);

/** Eases the lens toward `fov`. */
function easeFov(camera: THREE.Camera, fov: number, t: number) {
  if (!(camera instanceof THREE.PerspectiveCamera) || Math.abs(camera.fov - fov) < 0.02) return;
  camera.fov += (fov - camera.fov) * t;
  camera.updateProjectionMatrix();
}

/** The camera never drops below this height, however the view is tilted. */
const MIN_HEIGHT = 0.6;

/**
 * How far the camera may tilt down around its target. Around a target on the court it
 * stops just above the ground; around a raised target it may sink below it and look up.
 */
function tiltLimit(camera: THREE.Camera, target: THREE.Vector3) {
  const reach = Math.max(camera.position.distanceTo(target), 0.001);
  const lowest = Math.acos(THREE.MathUtils.clamp((MIN_HEIGHT - target.y) / reach, -1, 1));
  return Math.max(Math.PI / 2 - 0.05, lowest);
}

/**
 * In the strokes chapter the camera stands behind and to the right of you, looking past
 * you at the net, and moves with you. `wide` stands it further back for a narrow screen.
 */
function followView(wide: boolean, position: THREE.Vector3, target: THREE.Vector3): boolean {
  const [x, y, z] = playerAnchor.near;
  // The anchor sits below the court until the player has been placed.
  if (y < 0) return false;
  const k = wide ? 1.6 : 1;
  target.set(x * 0.5, 0.9, z - 2.4);
  position.set(x + 2.3 * k, 1.4 + 1.2 * k, z + 4.2 * k);
  return true;
}

/** Orbit camera that glides to a preset view whenever the selected zone changes. */
export function CameraRig() {
  const selected = useApp((s) => s.selected);
  // Practice looks like the chapter its questions come from: the scoring game, or a single play.
  const chapter = useApp((s) => (s.chapter === "quiz" ? (s.quizMode === "call" ? "score" : "cases") : s.chapter));
  const scene = useApp((s) => s.scene);
  // A new stroke example picks the camera back up, even after the user has moved it.
  const strokeId = useApp((s) => s.strokeId);
  const follow = useRef(false);
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const side = layoutOf(size.width, size.height) === "side";
  // Only a sideways phone reframes for the lesson's width; a sheet being pulled must not restart the flight.
  const column = useSheet((s) => (side ? Math.round(s.right) : 0));
  const flight = useRef({
    active: false,
    position: new THREE.Vector3(),
    target: new THREE.Vector3(),
    fov: baseFov(aspect < 1),
  });

  useEffect(() => {
    const portrait = aspect < 1;
    // A location with a landmark opens on a low shot that frames it behind the court.
    const scenic = SCENES[scene];
    const overview = portrait ? (scenic.viewPortrait ?? OVERVIEW_PORTRAIT) : (scenic.view ?? OVERVIEW);
    // The tour shows the court itself: an overview, or a close-up of the selected part.
    const view =
      chapter !== "tour"
        ? portrait
          ? STAGE_PORTRAIT
          : STAGE_VIEW[chapter]
        : selected
          ? ZONE_BY_ID[selected].view
          : overview;
    const f = flight.current;
    // Portrait screens see less width, so zone close-ups pull back to stay in frame.
    const pullBack = (selected && portrait ? 1 + (1 - aspect) * 1.2 : 1) * (side ? sideBack(size.width, size.height, column) : 1);
    f.target.set(...view.target);
    f.position.set(...view.position).sub(f.target).multiplyScalar(pullBack).add(f.target);
    f.fov = view.fov ?? baseFov(portrait);
    f.active = true;
    follow.current = chapter === "strokes";
  }, [selected, chapter, scene, aspect, side, column, size, strokeId]);

  // The lens shift, eased so the picture glides when the panel folds or unfolds.
  const lens = useRef<[number, number] | null>(null);

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    // A new screen size snaps straight to its shift; only folding the panel glides.
    lens.current = lensShift(size.width, size.height, useApp.getState().panelOpen);
    applyLens(camera, size.width, size.height, lens.current);
    return () => camera.clearViewOffset();
  }, [camera, size]);

  useFrame((_, dt) => {
    const at = lens.current;
    if (at && camera instanceof THREE.PerspectiveCamera) {
      const [tx, ty] = lensShift(size.width, size.height, useApp.getState().panelOpen);
      if (Math.abs(tx - at[0]) > 0.5 || Math.abs(ty - at[1]) > 0.5) {
        const k = 1 - Math.exp(-dt * 6);
        at[0] += (tx - at[0]) * k;
        at[1] += (ty - at[1]) * k;
        applyLens(camera, size.width, size.height, at);
      }
    }
    const f = flight.current;
    const ctl = controls.current;
    if (!ctl) return;
    ctl.maxPolarAngle = tiltLimit(camera, ctl.target);
    const t = 1 - Math.exp(-dt * 3.5);
    // The lens keeps easing even after the user grabs the camera, so it never stops half-way.
    easeFov(camera, f.fov, t);
    // Following a player hands the flight its goal afresh every frame, so it never settles.
    if (follow.current && followView(size.width < size.height, f.position, f.target)) f.active = true;
    if (!f.active) return;
    camera.position.lerp(f.position, t);
    ctl.target.lerp(f.target, t);
    ctl.update();
    if (camera.position.distanceTo(f.position) < 0.01) f.active = false;
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      minDistance={2.5}
      maxDistance={34}
      // Hand control back the moment the user grabs the camera.
      onStart={() => {
        flight.current.active = false;
        follow.current = false;
      }}
    />
  );
}
