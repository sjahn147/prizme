import { useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { sfx } from "../../audio/useAudio";

type Props = {
  children: ReactNode;
  label: string;
  onActivate: () => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
  ringRadius?: number;
  labelHeight?: number;
  /** pulsing attention beacon (e.g. mission available) */
  attention?: boolean;
};

/**
 * Interactive object wrapper: hover ring + floating label (shape AND text
 * feedback, not color alone), click sound, pointer cursor.
 */
export function Hotspot({
  children,
  label,
  onActivate,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  ringRadius = 0.8,
  labelHeight = 1.7,
  attention = false,
}: Props) {
  const [hover, setHover] = useState(false);
  const ring = useRef<THREE.Mesh>(null);
  const beacon = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ring.current) {
      ring.current.visible = hover;
      ring.current.scale.setScalar(1 + Math.sin(t * 5) * 0.05);
    }
    if (beacon.current) {
      beacon.current.visible = attention && !hover;
      beacon.current.position.y = labelHeight + 0.12 + Math.sin(t * 3) * 0.08;
      beacon.current.rotation.y = t * 2;
    }
  });

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        sfx.select();
        onActivate();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = "auto";
      }}
    >
      {children}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} visible={false}>
        <ringGeometry args={[ringRadius * 0.9, ringRadius, 32]} />
        <meshBasicMaterial color="#67e8f9" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={beacon} visible={false}>
        <octahedronGeometry args={[0.07, 0]} />
        <meshBasicMaterial color="#ffe58a" />
      </mesh>
      {hover && (
        <Html position={[0, labelHeight, 0]} center distanceFactor={7} style={{ pointerEvents: "none" }}>
          <div className="hotspot-label">{label}</div>
        </Html>
      )}
    </group>
  );
}
