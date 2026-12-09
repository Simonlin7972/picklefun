"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { onImpact } from "./impacts";

/** The largest turn of the view on the hardest hit, in radians: about a fifth of a degree. */
const KICK = 0.0035;
/** How quickly the flinch dies away, per second. */
const SETTLE = 28;

const turn = new THREE.Quaternion();
const euler = new THREE.Euler();

/**
 * The view flinches, very slightly, at the moment of each paddle hit, harder for harder hits.
 * The turn is added after the camera controls have placed the camera and taken off again
 * before they next do, so it never builds up or fights them. Off for anyone who asks the
 * system for reduced motion.
 */
export function HitShake() {
  const shake = useRef({ amount: 0, age: 0, applied: new THREE.Quaternion(), on: false });

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    return onImpact(({ kind, strength }) => {
      if (kind !== "hit" || still.matches) return;
      const s = shake.current;
      s.amount = Math.max(s.amount * Math.exp(-s.age * SETTLE), KICK * THREE.MathUtils.clamp(strength, 0.3, 1.3));
      s.age = 0;
    });
  }, []);

  // First thing in the frame: take off last frame's turn.
  useFrame(({ camera }) => {
    const s = shake.current;
    if (!s.on) return;
    camera.quaternion.multiply(turn.copy(s.applied).invert());
    s.on = false;
  }, -3);

  // After the controls: add this frame's turn.
  useFrame(({ camera }, dt) => {
    const s = shake.current;
    s.age += dt;
    const a = s.amount * Math.exp(-s.age * SETTLE);
    if (a < 1e-5) return;
    euler.set(Math.sin(s.age * 90) * a, Math.sin(s.age * 71 + 1.3) * a * 0.6, 0);
    s.applied.setFromEuler(euler);
    camera.quaternion.multiply(s.applied);
    s.on = true;
  });

  return null;
}
