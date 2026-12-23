import React, { useEffect, useMemo } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";

const M = "/models/member-man.glb";
const W = "/models/member-woman.glb";
const PI = Math.PI;

// [model, position, turn, scale, animation, speed]
const MEMBERS = [
  [M, [-8, 0.85, -6.6], 0, 0.88, "Run", 0.9],
  [W, [-7, 0.85, -6.6], 0, 0.86, "Walk", 1],
  [W, [-3.2, 0.7, -6.7], 0, 0.86, "Sitting Idle", 1], // spin bike
  [M, [4.8, 0.6, 0.5], PI / 2, 0.9, "Lunge", 0.8], // by the dumbbells
  [M, [6.2, 0.6, 5.9], 0, 0.92, "Push", 0.7], // cable crossover
  [W, [-5.3, 0.75, -0.6], PI / 2, 0.85, "Stretch", 0.8] // mat
];

function Character({ url, position, turn, scale, clip, speed = 1 }) {
  const { scene, animations } = useGLTF(url);
  const model = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, model);

  useEffect(() => {
    const action = actions[clip] || actions.Idle;
    action?.reset().setEffectiveTimeScale(speed).fadeIn(0.3).play();
    return () => action?.fadeOut(0.2);
  }, [actions, clip, speed]);

  return <primitive object={model} position={position} rotation={[0, turn, 0]} scale={scale} />;
}

export function Members() {
  return MEMBERS.map(([url, position, turn, scale, clip, speed], i) => (
    <Character key={i} {...{ url, position, turn, scale, clip, speed }} />
  ));
}

export function Receptionist({ onOpen }) {
  return (
    <group
      onClick={e => {
        e.stopPropagation();
        if (e.delta <= 5) onOpen();
      }}
    >
      <Character url={W} position={[8.45, 0.6, -5.2]} turn={-PI / 2} scale={0.9} clip="Idle" />
      {/* invisible, easy-to-click area */}
      <mesh position={[8.45, 1.7, -5.2]} visible={false}>
        <boxGeometry args={[0.5, 1.5, 0.7]} />
      </mesh>
    </group>
  );
}
