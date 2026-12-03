import * as THREE from "three";
import type { DisplayTelemetry } from "@/lib/display-telemetry";

export function drawDeviceScreenCanvas(
  canvas: HTMLCanvasElement,
  telemetry: DisplayTelemetry,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle dark charcoal studio display surface
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#14161b");
  bg.addColorStop(1, "#0d0f13");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Show only the live viewport dimensions on the model's display
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f3f4f6";
  ctx.font =
    "600 84px -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif";
  ctx.fillText(
    `${telemetry.viewportWidth} × ${telemetry.viewportHeight}`,
    w / 2,
    h / 2,
  );
}

export function createScreenTexture(): {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 768;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { canvas, texture };
}

export function updateScreenTexture(
  screen: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture },
  telemetry: DisplayTelemetry,
) {
  drawDeviceScreenCanvas(screen.canvas, telemetry);
  screen.texture.needsUpdate = true;
}
