import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { toyMat, glowMat } from "../utils";
import { VirusGlitch } from "../effects/VirusGlitch";
import { prizmiFaceTexture } from "./prizmiFace";

type Props = {
  /** 0 = fully infected, 1 = fully purified back into a Prizmi */
  purity?: number;
  caged?: boolean;
  scale?: number;
  restoredColor?: string;
  onClick?: (e: { stopPropagation: () => void }) => void;
};

/**
 * MonoRabbit — a Prizmi corrupted by Calamity's virus. Shares the rabbit
 * silhouette: dark shell, unlit face panel, asymmetric virus crystals,
 * glitch rings, trembling ears and an energy cage. As `purity` rises the
 * black husk flakes away and the original toy colors return.
 */
export function MonoRabbit({ purity = 0, caged = true, scale = 1, restoredColor = "#f8fbff", onClick }: Props) {
  const root = useRef<THREE.Group>(null);
  const earL = useRef<THREE.Group>(null);
  const earR = useRef<THREE.Group>(null);
  const cage = useRef<THREE.Mesh>(null);

  const infected = 1 - purity;

  const shellColor = useMemo(() => {
    const c = new THREE.Color("#f8fbff").lerp(new THREE.Color("#221a2e"), infected);
    return c;
  }, [infected]);
  const paintColor = useMemo(() => {
    return new THREE.Color(restoredColor).lerp(new THREE.Color("#170f22"), infected);
  }, [infected, restoredColor]);

  const shellMat = useMemo(() => toyMat("#fff"), []);
  const paintMat = useMemo(() => toyMat("#fff"), []);
  const crystalMat = useMemo(() => glowMat("#63358a", 1.1, { roughness: 0.2 }), []);
  const darkFaceMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#0b0812", roughness: 0.3 }),
    [],
  );
  const litFaceTex = useMemo(() => prizmiFaceTexture("happy", "classic"), []);
  const litFaceMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: litFaceTex, roughness: 0.2, emissive: "#223", emissiveIntensity: 0.4 }),
    [litFaceTex],
  );

  shellMat.color = shellColor;
  paintMat.color = paintColor;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (root.current) {
      // trembling while infected, relieved bounce once pure
      root.current.position.y = infected > 0.3 ? Math.sin(t * 24) * 0.006 * infected : Math.abs(Math.sin(t * 4)) * 0.05 * purity;
      root.current.rotation.z = Math.sin(t * 18) * 0.015 * infected;
    }
    const shake = infected * 0.25;
    if (earL.current) earL.current.rotation.z = 0.35 + Math.sin(t * 15) * shake - purity * 0.2;
    if (earR.current) earR.current.rotation.z = -0.35 - Math.sin(t * 17) * shake + purity * 0.2;
    if (cage.current) {
      cage.current.rotation.y = t * 0.6;
      const m = cage.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.28 * infected;
      cage.current.visible = caged && infected > 0.05;
    }
  });

  // asymmetric crystals shrink away as purity rises
  const crystals: { pos: [number, number, number]; s: number; rot: number }[] = [
    { pos: [0.16, 0.42, 0.06], s: 0.07, rot: 0.5 },
    { pos: [-0.12, 0.24, 0.14], s: 0.05, rot: 1.9 },
    { pos: [0.05, 0.65, -0.1], s: 0.06, rot: 3.1 },
    { pos: [-0.18, 0.5, -0.05], s: 0.045, rot: 4.2 },
    { pos: [0.1, 0.15, -0.13], s: 0.055, rot: 5.5 },
  ];

  return (
    <group
      scale={scale}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (onClick) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <group ref={root}>
        {/* body */}
        <mesh position={[0, 0.3, 0]} scale={[1, 1.08, 0.92]} material={shellMat}>
          <sphereGeometry args={[0.21, 20, 20]} />
        </mesh>
        {/* side panels */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.17, 0.32, 0]} scale={[0.45, 0.8, 0.7]} material={paintMat}>
            <sphereGeometry args={[0.12, 14, 14]} />
          </mesh>
        ))}
        {/* dim belly tank */}
        <mesh position={[0, 0.27, 0.13]}>
          <sphereGeometry args={[0.115, 16, 16]} />
          <meshPhysicalMaterial color="#3a2c4a" transparent opacity={0.5} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.27, 0.13]}>
          <octahedronGeometry args={[0.035, 0]} />
          <meshStandardMaterial
            color={purity > 0.5 ? "#67e8f9" : "#63358a"}
            emissive={purity > 0.5 ? "#67e8f9" : "#63358a"}
            emissiveIntensity={0.6 + purity * 1.6}
          />
        </mesh>
        {/* arms & legs */}
        {[1, -1].map((s) => (
          <group key={`a${s}`}>
            <mesh position={[s * 0.21, 0.28, 0]} rotation={[0, 0, s * -0.4]} material={shellMat}>
              <capsuleGeometry args={[0.04, 0.1, 6, 10]} />
            </mesh>
            <group position={[s * 0.09, 0.09, 0]}>
              <mesh material={shellMat}>
                <capsuleGeometry args={[0.05, 0.05, 6, 10]} />
              </mesh>
              <mesh position={[0, -0.055, 0.02]} scale={[1, 0.5, 1.35]} material={paintMat}>
                <sphereGeometry args={[0.058, 10, 10]} />
              </mesh>
            </group>
          </group>
        ))}
        {/* tail */}
        <mesh position={[0, 0.28, -0.21]} material={shellMat}>
          <sphereGeometry args={[0.06, 12, 12]} />
        </mesh>
        {/* head */}
        <group position={[0, 0.62, 0]}>
          <mesh material={shellMat}>
            <sphereGeometry args={[0.19, 22, 22]} />
          </mesh>
          {/* face panel: dark until purity > 0.75, then lit eyes */}
          <mesh position={[0, -0.01, 0.155]} rotation={[-0.06, 0, 0]} material={purity > 0.75 ? litFaceMat : darkFaceMat}>
            <sphereGeometry args={[0.145, 20, 16, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.28, Math.PI * 0.5]} />
          </mesh>
          {/* ears */}
          {[1, -1].map((s) => (
            <group key={s} ref={s === 1 ? earL : earR} position={[s * 0.09, 0.16, 0]}>
              <mesh material={shellMat}>
                <sphereGeometry args={[0.045, 12, 12]} />
              </mesh>
              <mesh position={[0, 0.16, 0]} material={shellMat}>
                <capsuleGeometry args={[0.045, 0.24, 6, 12]} />
              </mesh>
              <mesh position={[0, 0.18, 0.03]} scale={[0.6, 0.75, 0.5]} material={paintMat}>
                <capsuleGeometry args={[0.04, 0.2, 6, 12]} />
              </mesh>
            </group>
          ))}
        </group>
        {/* virus crystals */}
        {crystals.map((c, i) => (
          <mesh
            key={i}
            position={c.pos}
            rotation={[c.rot, c.rot * 0.7, 0]}
            scale={Math.max(infected, 0.001)}
            material={crystalMat}
          >
            <octahedronGeometry args={[c.s, 0]} />
          </mesh>
        ))}
        <VirusGlitch strength={infected} radius={0.5} />
      </group>
      {/* energy cage */}
      <mesh ref={cage} position={[0, 0.45, 0]}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshBasicMaterial color="#d14f9f" wireframe transparent opacity={0.28} />
      </mesh>
      {/* shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[0.26, 20]} />
        <meshBasicMaterial color="#000" transparent opacity={0.25} depthWrite={false} />
      </mesh>
    </group>
  );
}
