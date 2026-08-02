import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { hash01 } from "../utils";

/**
 * Corruption ring + dark particles that orbit an infected object.
 * `strength` (0..1) fades the effect out as purification progresses.
 */
export function VirusGlitch({ strength = 1, radius = 0.7 }: { strength?: number; radius?: number }) {
  const ring = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const parts = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const COUNT = 14;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ring.current) {
      ring.current.rotation.z = t * 1.4;
      ring.current.scale.setScalar(1 + Math.sin(t * 7) * 0.04);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * strength;
      ring.current.visible = strength > 0.02;
    }
    if (ring2.current) {
      ring2.current.rotation.z = -t * 0.9;
      (ring2.current.material as THREE.MeshBasicMaterial).opacity = 0.3 * strength;
      ring2.current.visible = strength > 0.02;
    }
    const mesh = parts.current;
    if (mesh) {
      mesh.visible = strength > 0.02;
      for (let i = 0; i < COUNT; i++) {
        const a = t * (0.5 + hash01(i) * 0.8) + i;
        const r = radius * (0.9 + hash01(i + 30) * 0.5);
        dummy.position.set(Math.cos(a) * r, 0.3 + Math.sin(t * 2 + i) * 0.25, Math.sin(a) * r);
        dummy.scale.setScalar((0.4 + hash01(i + 60) * 0.6) * strength);
        dummy.rotation.set(a, a * 0.7, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh ref={ring} position={[0, 0.35, 0]}>
        <torusGeometry args={[radius, 0.015, 6, 48]} />
        <meshBasicMaterial color="#d14f9f" transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh ref={ring2} position={[0, 0.55, 0]} rotation={[Math.PI / 2.3, 0, 0]}>
        <torusGeometry args={[radius * 0.8, 0.01, 6, 40]} />
        <meshBasicMaterial color="#63358a" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <instancedMesh ref={parts} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <tetrahedronGeometry args={[0.05, 0]} />
        <meshBasicMaterial color="#2a1636" transparent opacity={0.9} />
      </instancedMesh>
    </group>
  );
}
