import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { hash01 } from "../utils";

const PRISM_COLORS = ["#ff6fae", "#67e8f9", "#7c9cff", "#ffe58a", "#d9c7ff"];

type Props = {
  count?: number;
  radius?: number;
  height?: number;
  size?: number;
  speed?: number;
  position?: [number, number, number];
};

/** Slowly drifting prism dust — ambient sparkle for the base and missions. */
export function PrismParticles({
  count = 40,
  radius = 5,
  height = 3,
  size = 0.05,
  speed = 0.25,
  position = [0, 0, 0],
}: Props) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        angle: hash01(i) * Math.PI * 2,
        r: 0.4 + hash01(i + 50) * radius,
        y: hash01(i + 100) * height,
        phase: hash01(i + 150) * Math.PI * 2,
        scale: 0.5 + hash01(i + 200),
      })),
    [count, radius, height],
  );

  const colors = useMemo(() => {
    const arr = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      c.set(PRISM_COLORS[i % PRISM_COLORS.length]);
      c.toArray(arr, i * 3);
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime * speed;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const a = s.angle + t * 0.3;
      dummy.position.set(
        Math.cos(a) * s.r,
        s.y + Math.sin(t * 1.3 + s.phase) * 0.25,
        Math.sin(a) * s.r,
      );
      dummy.rotation.set(t + s.phase, t * 0.7, 0);
      dummy.scale.setScalar(s.scale * (0.8 + 0.2 * Math.sin(t * 2 + s.phase)));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} position={position} frustumCulled={false}>
      <octahedronGeometry args={[size, 0]}>
        <instancedBufferAttribute attach="attributes-color" args={[colors, 3]} />
      </octahedronGeometry>
      <meshBasicMaterial vertexColors transparent opacity={0.75} />
    </instancedMesh>
  );
}

/** A burst of energy particles streaming from one point toward another. */
export function EnergyStream({
  from,
  to,
  count = 24,
  color = "#67e8f9",
  active,
}: {
  from: [number, number, number];
  to: [number, number, number];
  count?: number;
  color?: string;
  active: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const a = useMemo(() => new THREE.Vector3(...from), [from]);
  const b = useMemo(() => new THREE.Vector3(...to), [to]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    mesh.visible = active;
    if (!active) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const p = ((t * 0.6 + i / count) % 1 + 1) % 1;
      dummy.position.lerpVectors(a, b, p);
      dummy.position.y += Math.sin(p * Math.PI) * 0.35;
      dummy.position.x += Math.sin(t * 3 + i) * 0.06;
      const s = 0.5 + 0.5 * Math.sin(p * Math.PI);
      dummy.scale.setScalar(s);
      dummy.rotation.set(t * 2 + i, t + i, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <octahedronGeometry args={[0.045, 0]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} />
    </instancedMesh>
  );
}
