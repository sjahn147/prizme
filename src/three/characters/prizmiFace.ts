import * as THREE from "three";

export type PrizmiExpression = "happy" | "sleepy" | "worried" | "excited" | "sync";

const cache = new Map<string, THREE.CanvasTexture>();

/** Draws the rabbit's face display screen (eyes + mouth) for each mood. */
export function prizmiFaceTexture(expression: PrizmiExpression, faceStyle: string): THREE.CanvasTexture {
  const key = `${expression}:${faceStyle}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const g = c.getContext("2d")!;

  // screen background
  const grad = g.createLinearGradient(0, 0, 0, 160);
  if (faceStyle === "heart") {
    grad.addColorStop(0, "#2b1b2e");
    grad.addColorStop(1, "#3d2038");
  } else {
    grad.addColorStop(0, "#101828");
    grad.addColorStop(1, "#1b2440");
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 160);

  const ink = faceStyle === "heart" ? "#ff8fc0" : "#7ff3ff";
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = 9;
  g.lineCap = "round";

  const eyeY = 66;
  const lx = 82;
  const rx = 174;

  const drawHeart = (x: number, y: number, s: number) => {
    g.beginPath();
    g.moveTo(x, y + s * 0.6);
    g.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.3);
    g.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.6);
    g.fill();
  };
  const drawStar = (x: number, y: number, s: number) => {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s : s * 0.45;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  };

  switch (expression) {
    case "happy":
      if (faceStyle === "heart") {
        drawHeart(lx, eyeY, 22);
        drawHeart(rx, eyeY, 22);
      } else {
        // ^ ^ arc eyes
        g.beginPath();
        g.arc(lx, eyeY + 10, 20, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
        g.beginPath();
        g.arc(rx, eyeY + 10, 20, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      }
      g.beginPath();
      g.arc(128, 108, 16, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
      break;
    case "sleepy":
      g.beginPath();
      g.moveTo(lx - 20, eyeY);
      g.lineTo(lx + 20, eyeY);
      g.moveTo(rx - 20, eyeY);
      g.lineTo(rx + 20, eyeY);
      g.stroke();
      g.font = "bold 34px monospace";
      g.fillText("z", 210, 40);
      g.font = "bold 22px monospace";
      g.fillText("z", 232, 24);
      g.beginPath();
      g.arc(128, 114, 9, 0, Math.PI * 2);
      g.stroke();
      break;
    case "worried":
      g.beginPath();
      g.arc(lx, eyeY, 13, 0, Math.PI * 2);
      g.arc(rx, eyeY, 13, 0, Math.PI * 2);
      g.fill();
      // slanted brows
      g.beginPath();
      g.moveTo(lx - 22, eyeY - 30);
      g.lineTo(lx + 14, eyeY - 40);
      g.moveTo(rx + 22, eyeY - 30);
      g.lineTo(rx - 14, eyeY - 40);
      g.stroke();
      // wavy mouth
      g.beginPath();
      g.moveTo(104, 112);
      g.quadraticCurveTo(116, 102, 128, 112);
      g.quadraticCurveTo(140, 122, 152, 112);
      g.stroke();
      break;
    case "excited":
      drawStar(lx, eyeY, 24);
      drawStar(rx, eyeY, 24);
      g.beginPath();
      g.arc(128, 104, 20, 0.1 * Math.PI, 0.9 * Math.PI);
      g.stroke();
      g.beginPath();
      g.moveTo(108, 104);
      g.lineTo(148, 104);
      g.stroke();
      break;
    case "sync":
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(128, 80, 18 + i * 20, Math.PI * (0.2 + i * 0.25), Math.PI * (1.2 + i * 0.25));
        g.stroke();
      }
      g.beginPath();
      g.arc(128, 80, 6, 0, Math.PI * 2);
      g.fill();
      break;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 2;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}
