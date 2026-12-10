import * as THREE from "three";
import type { V3 } from "@/lib/trajectory";

/*
 * Joint maths shared by every body: turning a point in the player's own
 * [right, up, forward] frame into world space, two-bone IK for arms and legs,
 * and aiming a bone along a basis. Bones hang along -y at rest.
 */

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
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _pq = new THREE.Quaternion();

/** A point in the player's own [right, up, forward] frame, in world space. The rig faces +z, so right is -x. */
export function worldPoint(root: THREE.Object3D, p: V3, out: THREE.Vector3) {
  return root.localToWorld(out.set(-p[0], p[1], p[2]));
}
export function worldDir(root: THREE.Object3D, p: V3, out: THREE.Vector3) {
  return out.set(-p[0], p[1], p[2]).transformDirection(root.matrixWorld);
}

/** Sets a bone's world rotation to the basis (x, y, z). */
export function setWorldBasis(bone: THREE.Object3D, x: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3) {
  _m.makeBasis(x, y, z);
  _q.setFromRotationMatrix(_m);
  bone.parent!.getWorldQuaternion(_pq);
  bone.quaternion.copy(_pq.invert().multiply(_q));
}

/**
 * Two-bone IK: turns the upper bone and bends the lower one about its x axis so
 * the end of a limb `a` + `b` long reaches `target`, with the middle joint
 * pointing toward `pole`.
 */
export function reach(upper: THREE.Object3D, lower: THREE.Object3D, target: THREE.Vector3, pole: THREE.Vector3, a: number, b: number) {
  upper.getWorldPosition(_s);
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
  setWorldBasis(upper, _x, _y, _z);
  lower.rotation.set(Math.atan2(-_f.dot(_z), -_f.dot(_y)), 0, 0);
}

/** Turns a bone so its +y runs along `axis` and its +z leans toward `face`. */
export function aim(bone: THREE.Object3D, axis: THREE.Vector3, face: THREE.Vector3) {
  _y.copy(axis).normalize();
  _z.copy(face).addScaledVector(_y, -face.dot(_y));
  if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1).addScaledVector(_y, -_y.z);
  _z.normalize();
  _x.crossVectors(_y, _z);
  setWorldBasis(bone, _x, _y, _z);
}
