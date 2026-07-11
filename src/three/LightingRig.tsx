import { useGameStore } from "../state/useGameStore";

/** Soft toy-studio lighting; a single shadow light keeps draw cost low. */
export function LightingRig() {
  const quality = useGameStore((s) => s.graphicsQuality);
  const shadows = quality !== "low";
  return (
    <>
      <ambientLight intensity={0.9} color="#e8edff" />
      <hemisphereLight intensity={0.75} color="#fff0f7" groundColor="#5a5480" />
      <directionalLight
        position={[4, 8, 5]}
        intensity={2.1}
        color="#fff4e0"
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      {/* cool rim from the portal side */}
      <directionalLight position={[-5, 3, -4]} intensity={0.7} color="#67e8f9" />
      {/* soft warm fill from the camera side so faces stay readable */}
      <directionalLight position={[0, 4, 9]} intensity={0.55} color="#ffe9f4" />
    </>
  );
}
