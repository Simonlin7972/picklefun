"use client";

import { useRef, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { playerAnchor } from "@/lib/labels";
import { BODY, playerPose, type Side } from "@/lib/rally";
import { clock, useApp } from "@/lib/store";

const LIMB = "#e9e5dc";
export const SHIRT: Record<Side, string> = { near: "#f0673a", far: "#1f9aa6" };

/** How high above the court a player's name tag floats. */
export const TAG_HEIGHT = 1.95;

function Limb({ color = LIMB, ...props }: { color?: string } & React.ComponentProps<"mesh">) {
  return (
    <mesh castShadow {...props}>
      {props.children}
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
}

/**
 * A simplified figure, 1.75 m tall, with the paddle in its right hand.
 * The owner moves it through `body` and swings the paddle arm through `arm`.
 */
export function Mannequin({ side, body, arm }: { side: Side; body: Ref<THREE.Group>; arm?: Ref<THREE.Group> }) {
  return (
    // Built facing +z; the near player turns around to face the far side.
    <group ref={body} rotation-y={side === "near" ? Math.PI : 0}>
      <Limb position={[0.1, 0.44, 0]}>
        <capsuleGeometry args={[0.07, 0.74, 6, 14]} />
      </Limb>
      <Limb position={[-0.1, 0.44, 0]}>
        <capsuleGeometry args={[0.07, 0.74, 6, 14]} />
      </Limb>
      <Limb color={SHIRT[side]} position={[0, 1.1, 0]}>
        <capsuleGeometry args={[0.17, 0.36, 8, 18]} />
      </Limb>
      <Limb position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.115, 24, 18]} />
      </Limb>
      {/* Free arm */}
      <Limb position={[BODY.armX, 1.06, 0]}>
        <capsuleGeometry args={[0.045, 0.5, 6, 12]} />
      </Limb>
      {/* Paddle arm, pivoting at the shoulder */}
      <group ref={arm} position={[-BODY.armX, BODY.shoulderY, 0]} rotation-x={-0.25}>
        <Limb position={[0, -0.29, 0]}>
          <capsuleGeometry args={[0.045, 0.5, 6, 12]} />
        </Limb>
        <mesh position={[0, -0.6, 0]} castShadow>
          <boxGeometry args={[0.032, 0.12, 0.032]} />
          <meshStandardMaterial color="#1b1d21" roughness={0.6} />
        </mesh>
        <mesh position={[0, -BODY.arm - 0.02, 0]} castShadow>
          <boxGeometry args={[0.2, 0.26, 0.014]} />
          <meshStandardMaterial color="#20242b" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

/** A player in a rally. Position and arm swing come from the current rally, read every frame. */
export function Player({ side }: { side: Side }) {
  const body = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);

  useFrame(() => {
    const keys = useApp.getState().rally?.players[side];
    if (!keys || !body.current || !arm.current) return;
    const pose = playerPose(keys, clock.t);
    body.current.position.set(pose.pos[0], 0, pose.pos[2]);
    // Rotating about x swings the hanging arm toward -z, so forward needs a negative angle.
    arm.current.rotation.x = -pose.arm;
    const anchor = playerAnchor[side];
    anchor[0] = pose.pos[0];
    anchor[1] = TAG_HEIGHT;
    anchor[2] = pose.pos[2];
  });

  return <Mannequin side={side} body={body} arm={arm} />;
}
