import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { HeroConfig } from "../../state/types";
import { toyMat, glowMat, glyphTexture, EMBLEM_GLYPHS } from "../utils";

export type HeroPose = "idle" | "wave" | "hero" | "transform" | "beam" | "victory";

type Props = {
  config: HeroConfig;
  pose?: HeroPose;
  /** false = casual clothes, true = hero suit */
  suited?: boolean;
  /** 0..1 — transformation assembly, parts appear feet-first */
  buildProgress?: number;
  scale?: number;
  onClick?: (e: { stopPropagation: () => void }) => void;
};

/** scale-in helper for the transform sequence */
function partScale(build: number, threshold: number): number {
  if (build >= 1) return 1;
  const p = (build - threshold) / 0.12;
  return THREE.MathUtils.clamp(p, 0.001, 1);
}

function Hair({ style, color }: { style: string; color: string }) {
  const mat = useMemo(() => toyMat(color, { roughness: 0.45 }), [color]);
  return (
    <group>
      {/* back mass — shared cap */}
      <mesh position={[0, 0.03, -0.02]} scale={[1.12, 1.05, 1.12]} material={mat}>
        <sphereGeometry args={[0.155, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      </mesh>
      {/* front bangs */}
      <group position={[0, 0.1, 0.1]}>
        {[-0.07, 0, 0.07].map((x, i) => (
          <mesh key={i} position={[x, -0.02 - Math.abs(x) * 0.3, 0.045]} rotation={[0.35, 0, x * 2]} material={mat}>
            <coneGeometry args={[0.035, 0.11, 8]} />
          </mesh>
        ))}
      </group>
      {style === "bob" && (
        <group>
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.13, -0.05, 0]} scale={[0.55, 1, 0.8]} material={mat}>
              <sphereGeometry args={[0.11, 12, 12]} />
            </mesh>
          ))}
        </group>
      )}
      {style === "ponytail" && (
        <group position={[0, 0.08, -0.16]} rotation={[0.5, 0, 0]}>
          <mesh material={mat}>
            <sphereGeometry args={[0.055, 10, 10]} />
          </mesh>
          <mesh position={[0, -0.18, 0.05]} rotation={[-0.3, 0, 0]} material={mat}>
            <capsuleGeometry args={[0.05, 0.28, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.34, 0.12]} material={mat}>
            <coneGeometry args={[0.045, 0.12, 10]} />
          </mesh>
        </group>
      )}
      {style === "wave" && (
        <group>
          {[1, -1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.12, -0.1, -0.02]} rotation={[0, 0, s * 0.25]} material={mat}>
                <capsuleGeometry args={[0.05, 0.16, 6, 10]} />
              </mesh>
              <mesh position={[s * 0.15, -0.24, 0]} rotation={[0, 0, s * -0.4]} material={mat}>
                <capsuleGeometry args={[0.04, 0.1, 6, 10]} />
              </mesh>
            </group>
          ))}
        </group>
      )}
      {style === "twintail" && (
        <group>
          {[1, -1].map((s) => (
            <group key={s} position={[s * 0.15, 0.06, -0.05]} rotation={[0.15, 0, s * 0.6]}>
              <mesh material={mat}>
                <sphereGeometry args={[0.05, 10, 10]} />
              </mesh>
              <mesh position={[s * 0.03, -0.17, 0]} rotation={[0, 0, s * 0.15]} material={mat}>
                <capsuleGeometry args={[0.045, 0.22, 6, 12]} />
              </mesh>
              <mesh position={[s * 0.055, -0.32, 0]} material={mat}>
                <coneGeometry args={[0.04, 0.1, 10]} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

function Accessory({ id, accent }: { id: string; accent: string }) {
  const accMat = useMemo(() => toyMat(accent), [accent]);
  const goldMat = useMemo(() => toyMat("#ffd166", { metalness: 0.5, roughness: 0.25 }), []);
  const glassMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#67e8f9", transparent: true, opacity: 0.45, roughness: 0.1 }),
    [],
  );
  const glow = useMemo(() => glowMat("#ffe58a", 1.4), []);
  switch (id) {
    case "prism-goggles":
    case "neo-goggles":
      return (
        <group position={[0, 0.05, 0.13]}>
          <mesh material={glassMat} scale={[1.15, 0.5, 0.5]}>
            <sphereGeometry args={[0.11, 14, 10]} />
          </mesh>
          <mesh position={[0, 0, -0.02]} rotation={[Math.PI / 2, 0, 0]} material={accMat}>
            <torusGeometry args={[0.13, 0.014, 8, 24]} />
          </mesh>
        </group>
      );
    case "hero-earpiece":
      return (
        <group position={[0.15, -0.01, 0.02]}>
          <mesh material={accMat}>
            <sphereGeometry args={[0.035, 10, 10]} />
          </mesh>
          <mesh position={[0.005, 0, 0.05]} rotation={[0, 0.4, 0]} material={accMat}>
            <cylinderGeometry args={[0.008, 0.008, 0.07, 6]} />
          </mesh>
          <mesh position={[0, 0.005, 0]} material={glow}>
            <sphereGeometry args={[0.012, 6, 6]} />
          </mesh>
        </group>
      );
    case "tiny-crown":
      return (
        <group position={[0.07, 0.18, 0.03]} rotation={[0, 0, -0.25]}>
          <mesh material={goldMat}>
            <cylinderGeometry args={[0.05, 0.055, 0.035, 8]} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[(i - 1) * 0.032, 0.035, 0]} material={goldMat}>
              <coneGeometry args={[0.013, 0.035, 6]} />
            </mesh>
          ))}
        </group>
      );
    case "star-pin":
    case "star-hairpin":
      return (
        <group position={[0.1, 0.12, 0.09]} rotation={[0, 0.5, 0]}>
          <mesh material={glow}>
            <octahedronGeometry args={[0.035, 0]} />
          </mesh>
          <mesh position={[0, -0.02, 0]} material={goldMat}>
            <cylinderGeometry args={[0.006, 0.006, 0.04, 6]} />
          </mesh>
        </group>
      );
    default:
      return null;
  }
}

/**
 * The player hero — fully configurable assembled character.
 * Head/face/hair, chest armor with prism core + emblem, shoulder pads,
 * jointed arms with gloves, legs with boots, belt and back ornament.
 */
export function Hero({ config, pose = "idle", suited = true, buildProgress = 1, scale = 1, onClick }: Props) {
  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const foreL = useRef<THREE.Group>(null);
  const foreR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);

  const skin = useMemo(() => toyMat(config.skinTone, { roughness: 0.55 }), [config.skinTone]);
  const primary = useMemo(() => toyMat(config.primaryColor), [config.primaryColor]);
  const accent = useMemo(() => toyMat(config.accentColor), [config.accentColor]);
  const white = useMemo(() => toyMat("#f8fbff"), []);
  const dark = useMemo(() => toyMat("#3a3f5c", { roughness: 0.5 }), []);
  const core = useMemo(() => glowMat("#67e8f9", 2.2), []);
  const casualTop = useMemo(() => toyMat("#d9c7ff", { roughness: 0.7 }), []);
  const casualBottom = useMemo(() => toyMat("#4a5578", { roughness: 0.7 }), []);
  const emblemTex = useMemo(
    () => glyphTexture(EMBLEM_GLYPHS[config.emblem] ?? "★", config.accentColor, "#ffffff22"),
    [config.emblem, config.accentColor],
  );

  const b = suited ? buildProgress : 0;
  const suitVisible = suited && buildProgress > 0.01;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const g = root.current;
    if (!g) return;
    const T = torso.current!;
    const H = head.current!;
    const AL = armL.current!;
    const AR = armR.current!;
    const FL = foreL.current!;
    const FR = foreR.current!;
    const LL = legL.current!;
    const LR = legR.current!;
    if (!T || !H || !AL || !AR || !LL || !LR) return;

    // neutral
    T.position.y = 0.62;
    T.rotation.set(0, 0, 0);
    H.rotation.set(0, 0, 0);
    AL.rotation.set(0, 0, 0.12);
    AR.rotation.set(0, 0, -0.12);
    FL.rotation.set(-0.15, 0, 0);
    FR.rotation.set(-0.15, 0, 0);
    LL.rotation.set(0, 0, 0);
    LR.rotation.set(0, 0, 0);
    g.rotation.y = 0;

    const breathe = Math.sin(t * 1.8) * 0.012;
    switch (pose) {
      case "idle":
        T.position.y += breathe;
        H.rotation.y = Math.sin(t * 0.55) * 0.14;
        H.rotation.z = Math.sin(t * 0.8) * 0.03;
        AL.rotation.x = Math.sin(t * 1.8) * 0.05;
        AR.rotation.x = -Math.sin(t * 1.8) * 0.05;
        break;
      case "wave":
        T.position.y += breathe;
        AR.rotation.set(0, 0, -2.4 + Math.sin(t * 6) * 0.25);
        FR.rotation.set(0, 0, Math.sin(t * 6) * 0.3);
        H.rotation.z = 0.08;
        break;
      case "hero":
        T.position.y += breathe;
        T.rotation.x = -0.06;
        AL.rotation.set(0.4, 0, 0.9);
        AR.rotation.set(0.4, 0, -0.9);
        FL.rotation.x = -1.6;
        FR.rotation.x = -1.6;
        LL.rotation.z = 0.12;
        LR.rotation.z = -0.12;
        H.rotation.x = -0.08;
        break;
      case "transform":
        g.rotation.y = t * 2.4;
        AL.rotation.set(0, 0, 2.6);
        AR.rotation.set(0, 0, -2.6);
        T.position.y += Math.sin(t * 3) * 0.03;
        break;
      case "beam":
        AR.rotation.set(-1.35, 0, -0.15);
        FR.rotation.set(-0.2, 0, 0);
        AL.rotation.set(0.3, 0, 0.5);
        T.rotation.y = -0.15;
        break;
      case "victory":
        T.position.y += Math.abs(Math.sin(t * 4)) * 0.05;
        AL.rotation.set(0, 0, 2.6 + Math.sin(t * 4) * 0.15);
        AR.rotation.set(0, 0, -2.6 - Math.sin(t * 4) * 0.15);
        H.rotation.x = -0.1;
        break;
    }
  });

  const isSkirtSuit = config.suitStyle === "prism-spark";
  const isRacer = config.suitStyle === "neo-racer";
  const isAngel = config.suitStyle === "angel-protocol";

  return (
    <group
      ref={root}
      scale={scale}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = onClick ? "pointer" : "auto";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* ================= legs ================= */}
      {[1, -1].map((s) => {
        const ref = s === 1 ? legL : legR;
        return (
          <group key={s} ref={ref} position={[s * 0.09, 0.62, 0]}>
            {/* thigh */}
            <mesh
              position={[0, -0.12, 0]}
              material={suitVisible ? primary : casualBottom}
              scale={[1, suitVisible ? partScale(b, 0.25) : 1, 1]}
            >
              <capsuleGeometry args={[0.055, 0.14, 6, 12]} />
            </mesh>
            {/* calf */}
            <mesh
              position={[0, -0.32, 0]}
              material={suitVisible ? white : skin}
              scale={[1, suitVisible ? partScale(b, 0.2) : 1, 1]}
            >
              <capsuleGeometry args={[0.045, 0.14, 6, 12]} />
            </mesh>
            {/* boot */}
            <group scale={suitVisible ? partScale(b, 0.1) : 1}>
              <mesh position={[0, -0.47, 0.01]} material={suitVisible ? accent : dark}>
                <capsuleGeometry args={[0.05, 0.06, 6, 12]} />
              </mesh>
              <mesh position={[0, -0.53, 0.035]} scale={[1, 0.5, 1.5]} material={suitVisible ? accent : dark}>
                <sphereGeometry args={[0.055, 12, 10]} />
              </mesh>
              {suitVisible && (
                <mesh position={[0, -0.44, 0.05]} material={core}>
                  <sphereGeometry args={[0.014, 8, 8]} />
                </mesh>
              )}
            </group>
          </group>
        );
      })}

      {/* ================= pelvis / skirt / belt ================= */}
      <group position={[0, 0.66, 0]} scale={suitVisible ? Math.max(partScale(b, 0.35), 0.001) : 1}>
        <mesh material={suitVisible ? primary : casualBottom}>
          <sphereGeometry args={[0.115, 16, 12]} />
        </mesh>
        {suitVisible && (
          <>
            <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} material={accent}>
              <torusGeometry args={[0.115, 0.02, 8, 24]} />
            </mesh>
            <mesh position={[0, 0.06, 0.115]} material={core}>
              <octahedronGeometry args={[0.028, 0]} />
            </mesh>
            {isSkirtSuit && (
              <mesh position={[0, -0.04, 0]} material={primary}>
                <coneGeometry args={[0.19, 0.16, 12, 1, true]} />
              </mesh>
            )}
          </>
        )}
      </group>

      {/* ================= torso ================= */}
      <group ref={torso} position={[0, 0.62, 0]}>
        <group position={[0, 0.28, 0]}>
          {/* chest */}
          <mesh material={suitVisible ? white : casualTop} scale={[1, 1.25, 0.78]}>
            <sphereGeometry args={[0.135, 18, 16]} />
          </mesh>
          {suitVisible && (
            <group scale={Math.max(partScale(b, 0.45), 0.001)}>
              {/* chest armor plate */}
              <mesh position={[0, 0.03, 0.05]} scale={[1.02, 0.85, 0.6]} material={primary}>
                <sphereGeometry args={[0.14, 18, 14]} />
              </mesh>
              {/* prism core */}
              <mesh position={[0, 0.05, 0.135]} material={core} scale={Math.max(partScale(b, 0.7), 0.001)}>
                <octahedronGeometry args={[0.045, 0]} />
              </mesh>
              <mesh position={[0, 0.05, 0.13]} rotation={[Math.PI / 2, 0, 0]} material={accent} scale={Math.max(partScale(b, 0.7), 0.001)}>
                <torusGeometry args={[0.062, 0.011, 8, 20]} />
              </mesh>
              {/* emblem */}
              <mesh position={[0.075, -0.05, 0.1]} rotation={[-0.25, 0.25, 0]} scale={Math.max(partScale(b, 0.85), 0.001)}>
                <circleGeometry args={[0.035, 20]} />
                <meshBasicMaterial map={emblemTex} transparent />
              </mesh>
              {/* shoulder pads */}
              {[1, -1].map((s) => (
                <mesh key={s} position={[s * 0.16, 0.09, 0]} scale={[0.8, 0.55, 0.8]} material={accent}>
                  <sphereGeometry args={[0.075, 12, 10]} />
                </mesh>
              ))}
              {/* back ornament per suit style */}
              {isSkirtSuit && (
                <group position={[0, 0.02, -0.12]}>
                  {[1, -1].map((s) => (
                    <mesh key={s} position={[s * 0.07, 0, 0]} rotation={[0.2, 0, s * 1]} material={accent}>
                      <coneGeometry args={[0.05, 0.16, 4]} />
                    </mesh>
                  ))}
                  <mesh material={core}>
                    <sphereGeometry args={[0.03, 10, 10]} />
                  </mesh>
                </group>
              )}
              {isRacer && (
                <group position={[0, 0.05, -0.12]}>
                  {[1, -1].map((s) => (
                    <mesh key={s} position={[s * 0.05, 0, -0.02]} rotation={[-0.5, 0, s * 0.2]} material={accent}>
                      <boxGeometry args={[0.03, 0.18, 0.05]} />
                    </mesh>
                  ))}
                  <mesh position={[0, -0.02, -0.03]} material={core}>
                    <boxGeometry args={[0.08, 0.03, 0.03]} />
                  </mesh>
                </group>
              )}
              {isAngel && (
                <mesh position={[0, 0.15, -0.1]} rotation={[0.9, 0, 0]} material={core}>
                  <torusGeometry args={[0.09, 0.012, 8, 28]} />
                </mesh>
              )}
            </group>
          )}
        </group>

        {/* ================= arms ================= */}
        {[1, -1].map((s) => {
          const upper = s === 1 ? armL : armR;
          const fore = s === 1 ? foreL : foreR;
          return (
            <group key={s} ref={upper} position={[s * 0.17, 0.36, 0]}>
              <mesh position={[s * 0.015, -0.09, 0]} material={suitVisible ? white : casualTop}>
                <capsuleGeometry args={[0.042, 0.1, 6, 10]} />
              </mesh>
              <group ref={fore} position={[s * 0.02, -0.18, 0]}>
                <mesh position={[0, -0.06, 0]} material={suitVisible ? primary : skin}>
                  <capsuleGeometry args={[0.038, 0.09, 6, 10]} />
                </mesh>
                {/* glove */}
                <group scale={suitVisible ? Math.max(partScale(b, 0.55), 0.001) : 1}>
                  <mesh position={[0, -0.145, 0]} material={suitVisible ? accent : skin}>
                    <sphereGeometry args={[0.048, 12, 12]} />
                  </mesh>
                  {suitVisible && (
                    <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]} material={white}>
                      <torusGeometry args={[0.045, 0.012, 8, 16]} />
                    </mesh>
                  )}
                </group>
              </group>
            </group>
          );
        })}

        {/* ================= neck + head ================= */}
        <mesh position={[0, 0.44, 0]} material={skin}>
          <cylinderGeometry args={[0.035, 0.04, 0.06, 10]} />
        </mesh>
        <group ref={head} position={[0, 0.58, 0]}>
          <mesh material={skin}>
            <sphereGeometry args={[0.15, 22, 20]} />
          </mesh>
          {/* eyes */}
          {[1, -1].map((s) => (
            <group key={s} position={[s * 0.055, 0.005, 0.125]}>
              <mesh scale={[1, 1.4, 0.5]}>
                <sphereGeometry args={[0.022, 10, 10]} />
                <meshStandardMaterial color="#2b2438" roughness={0.2} />
              </mesh>
              <mesh position={[s * 0.006, 0.012, 0.008]} scale={[1, 1, 0.4]}>
                <sphereGeometry args={[0.007, 6, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
          {/* brows */}
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.055, 0.055, 0.13]} rotation={[0, 0, s * -0.15]} scale={[1, 0.25, 0.3]}>
              <sphereGeometry args={[0.024, 8, 6]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.6} />
            </mesh>
          ))}
          {/* mouth — half-torus flipped into a smile */}
          <mesh position={[0, -0.045, 0.135]} rotation={[0.3, 0, Math.PI]}>
            <torusGeometry args={[0.02, 0.006, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#c96a6a" roughness={0.5} />
          </mesh>
          {/* blush */}
          {[1, -1].map((s) => (
            <mesh key={s} position={[s * 0.095, -0.035, 0.1]} scale={[1, 0.6, 0.4]}>
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshStandardMaterial color="#ffb3c7" roughness={0.8} />
            </mesh>
          ))}
          <group scale={suitVisible ? Math.max(partScale(b, 0.8), 0.6) : 1}>
            <Hair style={config.hairStyle} color={config.hairColor} />
          </group>
          {config.equippedAccessory && suitVisible && buildProgress > 0.85 && (
            <Accessory id={config.equippedAccessory} accent={config.accentColor} />
          )}
        </group>
      </group>

      {/* contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[0.3, 20]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );
}
