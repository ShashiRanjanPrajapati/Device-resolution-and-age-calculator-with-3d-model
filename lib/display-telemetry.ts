"use client";

import { useCallback, useEffect, useState } from "react";

export type DeviceCategory = "phone" | "tablet" | "laptop" | "monitor";
export type ColorGamut = "rec2020" | "p3" | "srgb" | "unknown";
export type PointerType = "fine" | "coarse" | "none";
export type OrientationType = "landscape" | "portrait" | "square";

export interface DisplayTelemetry {
  screenWidth: number;
  screenHeight: number;
  availWidth: number;
  availHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  physicalWidth: number;
  physicalHeight: number;
  pixelRatio: number;
  aspectRatioLabel: string;
  aspectRatioDecimal: number;
  viewportAspectLabel: string;
  orientation: OrientationType;
  tailwindBreakpoint: "base" | "sm" | "md" | "lg" | "xl" | "2xl";
  deviceCategory: DeviceCategory;
  colorDepth: number;
  pixelDepth: number;
  colorGamut: ColorGamut;
  hdrSupported: boolean;
  prefersDark: boolean;
  reducedMotion: boolean;
  touchPoints: number;
  pointerType: PointerType;
  hoverSupported: boolean;
  refreshRateHz: number | null;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatAspectRatio(width: number, height: number): string {
  if (width <= 0 || height <= 0) return "—";
  const divisor = gcd(width, height);
  const w = Math.round(width / divisor);
  const h = Math.round(height / divisor);

  // If the simplified ratio has huge integers (e.g. 1366x768 -> 683:384),
  // express it in a clean normalized form like 16:9 or 16:10 or X.XX:1.
  if (w > 32 || h > 32) {
    const ratio = width / height;
    const common: Array<[number, string]> = [
      [16 / 9, "16:9"],
      [16 / 10, "16:10"],
      [21 / 9, "21:9"],
      [32 / 9, "32:9"],
      [4 / 3, "4:3"],
      [3 / 2, "3:2"],
      [9 / 16, "9:16"],
      [9 / 19.5, "9:19.5"],
      [9 / 20, "9:20"],
    ];
    for (const [target, label] of common) {
      if (Math.abs(ratio - target) < 0.03) {
        return label;
      }
    }
    return `${ratio.toFixed(2)}:1`;
  }
  return `${w}:${h}`;
}

function getTailwindBreakpoint(
  width: number,
): DisplayTelemetry["tailwindBreakpoint"] {
  if (width >= 1536) return "2xl";
  if (width >= 1280) return "xl";
  if (width >= 1024) return "lg";
  if (width >= 768) return "md";
  if (width >= 640) return "sm";
  return "base";
}

function inferDeviceCategory(
  viewportWidth: number,
  screenWidth: number,
  pointerType: PointerType,
  touchPoints: number,
): DeviceCategory {
  const refWidth = Math.max(viewportWidth, Math.min(screenWidth, 2560));
  if (viewportWidth < 640 || (pointerType === "coarse" && screenWidth < 600)) {
    return "phone";
  }
  if (
    viewportWidth < 1024 ||
    (touchPoints > 0 && pointerType === "coarse" && screenWidth <= 1366)
  ) {
    return "tablet";
  }
  if (refWidth >= 1920 && screenWidth >= 1920) {
    return "monitor";
  }
  return "laptop";
}

function detectColorGamut(): ColorGamut {
  if (typeof window === "undefined" || !window.matchMedia) return "unknown";
  if (window.matchMedia("(color-gamut: rec2020)").matches) return "rec2020";
  if (window.matchMedia("(color-gamut: p3)").matches) return "p3";
  if (window.matchMedia("(color-gamut: srgb)").matches) return "srgb";
  return "unknown";
}

function detectPointerType(): PointerType {
  if (typeof window === "undefined" || !window.matchMedia) return "none";
  if (window.matchMedia("(pointer: fine)").matches) return "fine";
  if (window.matchMedia("(pointer: coarse)").matches) return "coarse";
  return "none";
}

function snapRefreshRate(rawHz: number): number {
  const standardRates = [24, 30, 50, 60, 75, 90, 100, 120, 144, 165, 240, 360];
  for (const rate of standardRates) {
    if (Math.abs(rawHz - rate) <= 3.5) {
      return rate;
    }
  }
  return Math.round(rawHz);
}

export function readDisplayTelemetry(
  refreshRateHz: number | null,
): DisplayTelemetry {
  const screenWidth = window.screen.width;
  const screenHeight = window.screen.height;
  const availWidth = window.screen.availWidth;
  const availHeight = window.screen.availHeight;
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const pixelRatio = window.devicePixelRatio || 1;
  const touchPoints = navigator.maxTouchPoints ?? 0;
  const pointerType = detectPointerType();

  const orientation: OrientationType =
    viewportWidth > viewportHeight
      ? "landscape"
      : viewportWidth < viewportHeight
        ? "portrait"
        : "square";

  return {
    screenWidth,
    screenHeight,
    availWidth,
    availHeight,
    viewportWidth,
    viewportHeight,
    physicalWidth: Math.round(screenWidth * pixelRatio),
    physicalHeight: Math.round(screenHeight * pixelRatio),
    pixelRatio,
    aspectRatioLabel: formatAspectRatio(screenWidth, screenHeight),
    aspectRatioDecimal:
      screenHeight > 0
        ? Number((screenWidth / screenHeight).toFixed(2))
        : 1.78,
    viewportAspectLabel: formatAspectRatio(viewportWidth, viewportHeight),
    orientation,
    tailwindBreakpoint: getTailwindBreakpoint(viewportWidth),
    deviceCategory: inferDeviceCategory(
      viewportWidth,
      screenWidth,
      pointerType,
      touchPoints,
    ),
    colorDepth: window.screen.colorDepth,
    pixelDepth: window.screen.pixelDepth,
    colorGamut: detectColorGamut(),
    hdrSupported: window.matchMedia?.("(dynamic-range: high)").matches ?? false,
    prefersDark:
      window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true,
    reducedMotion:
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
    touchPoints,
    pointerType,
    hoverSupported: window.matchMedia?.("(hover: hover)").matches ?? true,
    refreshRateHz,
  };
}

export function useDisplayTelemetry() {
  const [refreshRateHz, setRefreshRateHz] = useState<number | null>(null);
  const [isMeasuringHz, setIsMeasuringHz] = useState(true);
  const [telemetry, setTelemetry] = useState<DisplayTelemetry | null>(null);
  const [measureTrigger, setMeasureTrigger] = useState(0);

  const remeasureRefreshRate = useCallback(() => {
    setIsMeasuringHz(true);
    setMeasureTrigger((n) => n + 1);
  }, []);

  useEffect(() => {
    function sync() {
      setTelemetry(readDisplayTelemetry(refreshRateHz));
    }

    const frame = requestAnimationFrame(sync);
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", sync);

    const queries = [
      window.matchMedia("(color-gamut: p3)"),
      window.matchMedia("(dynamic-range: high)"),
      window.matchMedia("(prefers-color-scheme: dark)"),
      window.matchMedia("(prefers-reduced-motion: reduce)"),
    ];
    for (const mq of queries) {
      mq.addEventListener("change", sync);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
      for (const mq of queries) {
        mq.removeEventListener("change", sync);
      }
    };
  }, [refreshRateHz]);

  useEffect(() => {
    let rafId = 0;
    let cancelled = false;
    const timestamps: number[] = [];
    const sampleCount = 36;

    function tick(now: number) {
      if (cancelled) return;
      timestamps.push(now);
      if (timestamps.length < sampleCount) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Compute median frame delta to ignore single GC/tab-switch spikes
      const deltas: number[] = [];
      for (let i = 1; i < timestamps.length; i++) {
        const dt = timestamps[i] - timestamps[i - 1];
        if (dt > 1 && dt < 100) {
          deltas.push(dt);
        }
      }

      if (deltas.length > 0) {
        deltas.sort((a, b) => a - b);
        const medianDt = deltas[Math.floor(deltas.length / 2)];
        const estimatedHz = snapRefreshRate(1000 / medianDt);
        setRefreshRateHz(estimatedHz);
      }
      setIsMeasuringHz(false);
    }

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [measureTrigger]);

  return { telemetry, isMeasuringHz, remeasureRefreshRate };
}
