import * as THREE from "three";

/** Glossy toy-plastic look shared by every assembled asset. */
export function toyMat(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.32,
    metalness: 0.05,
    ...opts,
  });
}

export function glowMat(color: string, intensity = 1.4, opts: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
    roughness: 0.4,
    metalness: 0,
    ...opts,
  });
}

export function acrylicMat(color: string, opacity = 0.35, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    transparent: true,
    opacity,
    roughness: 0.15,
    metalness: 0,
    transmission: 0,
    depthWrite: false,
    ...opts,
  });
}

export function hologramMat(color: string, opacity = 0.5): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** Canvas texture with a drawn glyph — used for emblems and stickers. */
export function glyphTexture(glyph: string, fg: string, bg: string | null = null): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  if (bg) {
    g.fillStyle = bg;
    g.beginPath();
    g.arc(64, 64, 62, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = fg;
  g.font = "84px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(glyph, 64, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 2;
  return tex;
}

export const EMBLEM_GLYPHS: Record<string, string> = {
  star: "★",
  heart: "♥",
  bolt: "⚡",
  moon: "☾",
  diamond: "◆",
  clover: "☘",
};

/** deterministic pseudo-random for scattering props */
export function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
