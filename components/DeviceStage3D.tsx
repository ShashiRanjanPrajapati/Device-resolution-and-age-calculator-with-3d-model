"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import {
  Grid3x3,
  Laptop,
  Monitor,
  RotateCw,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";
import type { DeviceCategory, DisplayTelemetry } from "@/lib/display-telemetry";
import {
  createScreenTexture,
  updateScreenTexture,
} from "./device-screen-texture";
import { HumanHolder, StudioTable } from "./DeviceContextProps3D";

interface DeviceStage3DProps {
  telemetry: DisplayTelemetry;
}

type ModeSelection = "auto" | DeviceCategory;

interface FormTarget {
  width: number;
  height: number;
  depth: number;
  bezel: number;
  yOffset: number;
  laptopDeck: number;
  monitorStand: number;
  phoneNotch: number;
}

function getFormTarget(
  category: DeviceCategory,
  telemetry: DisplayTelemetry,
): FormTarget {
  const rawAspect =
    telemetry.viewportHeight > 0
      ? telemetry.viewportWidth / telemetry.viewportHeight
      : 1.6;

  switch (category) {
    case "phone": {
      const clampedAspect = THREE.MathUtils.clamp(rawAspect, 0.42, 0.65);
      const height = 3.1;
      return {
        width: height * clampedAspect,
        height,
        depth: 0.14,
        bezel: 0.12,
        yOffset: 0.15,
        laptopDeck: 0,
        monitorStand: 0,
        phoneNotch: 1,
      };
    }
    case "tablet": {
      const isLandscape = rawAspect > 1.05;
      const clampedAspect = isLandscape
        ? THREE.MathUtils.clamp(rawAspect, 1.25, 1.5)
        : THREE.MathUtils.clamp(rawAspect, 0.68, 0.85);
      const height = isLandscape ? 2.35 : 3.05;
      return {
        width: height * clampedAspect,
        height,
        depth: 0.12,
        bezel: 0.16,
        yOffset: 0.1,
        laptopDeck: 0,
        monitorStand: 0,
        phoneNotch: 0,
      };
    }
    case "laptop": {
      const clampedAspect = THREE.MathUtils.clamp(rawAspect, 1.45, 1.85);
      const height = 2.25;
      return {
        width: height * clampedAspect,
        height,
        depth: 0.08,
        bezel: 0.14,
        yOffset: 0.45,
        laptopDeck: 1,
        monitorStand: 0,
        phoneNotch: 0,
      };
    }
    case "monitor": {
      const clampedAspect = THREE.MathUtils.clamp(rawAspect, 1.55, 2.4);
      const height = 2.45;
      return {
        width: height * clampedAspect,
        height,
        depth: 0.11,
        bezel: 0.12,
        yOffset: 0.58,
        laptopDeck: 0,
        monitorStand: 1,
        phoneNotch: 0,
      };
    }
  }
}

function MorphingDeviceMesh({
  telemetry,
  activeCategory,
  autoRotate,
}: {
  telemetry: DisplayTelemetry;
  activeCategory: DeviceCategory;
  autoRotate: boolean;
}) {
  const sceneRootRef = useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);
  const chassisRef = useRef<THREE.Mesh>(null);
  const screenRef = useRef<THREE.Mesh>(null);
  const screenMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const laptopDeckRef = useRef<THREE.Group>(null);
  const monitorStandRef = useRef<THREE.Group>(null);
  const notchRef = useRef<THREE.Mesh>(null);
  const screenResourceRef = useRef<ReturnType<
    typeof createScreenTexture
  > | null>(null);

  const laptopWeightRef = useRef(activeCategory === "laptop" ? 1 : 0);
  const phoneWeightRef = useRef(activeCategory === "phone" ? 1 : 0);
  const tabletWeightRef = useRef(activeCategory === "tablet" ? 1 : 0);
  const outerWidthRef = useRef(3);
  const outerHeightRef = useRef(2);
  const chassisDepthRef = useRef(0.1);
  const deviceYRef = useRef(0.4);
  const deckBottomYRef = useRef(-0.8);

  const current = useRef<FormTarget>(getFormTarget(activeCategory, telemetry));
  const target = useMemo(
    () => getFormTarget(activeCategory, telemetry),
    [activeCategory, telemetry],
  );

  useEffect(() => {
    if (!screenResourceRef.current) {
      screenResourceRef.current = createScreenTexture();
    }
    const resource = screenResourceRef.current;
    updateScreenTexture(resource, telemetry);
    if (screenMatRef.current) {
      screenMatRef.current.map = resource.texture;
      screenMatRef.current.emissiveMap = resource.texture;
      screenMatRef.current.needsUpdate = true;
    }
  }, [telemetry]);

  useEffect(() => {
    return () => {
      screenResourceRef.current?.texture.dispose();
      screenResourceRef.current = null;
    };
  }, []);

  useFrame((state, delta) => {
    const speed = telemetry.reducedMotion ? 1 : Math.min(1, delta * 7);
    const c = current.current;

    c.width = THREE.MathUtils.lerp(c.width, target.width, speed);
    c.height = THREE.MathUtils.lerp(c.height, target.height, speed);
    c.depth = THREE.MathUtils.lerp(c.depth, target.depth, speed);
    c.bezel = THREE.MathUtils.lerp(c.bezel, target.bezel, speed);
    c.yOffset = THREE.MathUtils.lerp(c.yOffset, target.yOffset, speed);
    c.laptopDeck = THREE.MathUtils.lerp(c.laptopDeck, target.laptopDeck, speed);
    c.monitorStand = THREE.MathUtils.lerp(
      c.monitorStand,
      target.monitorStand,
      speed,
    );
    c.phoneNotch = THREE.MathUtils.lerp(c.phoneNotch, target.phoneNotch, speed);

    laptopWeightRef.current = THREE.MathUtils.lerp(
      laptopWeightRef.current,
      activeCategory === "laptop" ? 1 : 0,
      speed,
    );
    phoneWeightRef.current = THREE.MathUtils.lerp(
      phoneWeightRef.current,
      activeCategory === "phone" ? 1 : 0,
      speed,
    );
    tabletWeightRef.current = THREE.MathUtils.lerp(
      tabletWeightRef.current,
      activeCategory === "tablet" ? 1 : 0,
      speed,
    );

    const isResting = activeCategory === "laptop" || activeCategory === "monitor";
    const floatY =
      telemetry.reducedMotion || isResting
        ? 0
        : Math.sin(state.clock.elapsedTime * 1.1) * 0.02;

    if (groupRef.current) {
      groupRef.current.position.y = c.yOffset + floatY;
    }

    if (sceneRootRef.current && autoRotate && !telemetry.reducedMotion) {
      sceneRootRef.current.rotation.y += delta * 0.22;
    }

    const outerW = c.width + c.bezel * 2;
    const outerH = c.height + c.bezel * 2;
    outerWidthRef.current = outerW;
    outerHeightRef.current = outerH;
    chassisDepthRef.current = c.depth;
    deviceYRef.current = c.yOffset + floatY;
    deckBottomYRef.current = c.yOffset - outerH * 0.5 - 0.055;

    if (chassisRef.current) {
      chassisRef.current.scale.set(outerW, outerH, c.depth);
    }

    if (screenRef.current) {
      screenRef.current.scale.set(c.width, c.height, 1);
      screenRef.current.position.z = c.depth * 0.5 + 0.004;
    }

    if (notchRef.current) {
      const s = c.phoneNotch;
      notchRef.current.visible = s > 0.02;
      notchRef.current.scale.set(0.42 * s, 0.09 * s, 0.02 * s);
      notchRef.current.position.set(
        0,
        c.height * 0.5 - 0.11,
        c.depth * 0.5 + 0.01,
      );
    }

    if (laptopDeckRef.current) {
      const s = c.laptopDeck;
      laptopDeckRef.current.visible = s > 0.02;
      laptopDeckRef.current.scale.set(outerW, 1, outerH * 0.68 * s);
      laptopDeckRef.current.position.set(
        0,
        -outerH * 0.5 - 0.02,
        outerH * 0.32 * s,
      );
    }

    if (monitorStandRef.current) {
      const s = c.monitorStand;
      monitorStandRef.current.visible = s > 0.02;
      monitorStandRef.current.scale.set(1, s, 1);
      monitorStandRef.current.position.set(0, -outerH * 0.5, -0.06);
    }
  });

  return (
    <group ref={sceneRootRef}>
      <group ref={groupRef}>
      {/* Main anodized aluminum chassis */}
      <RoundedBox
        ref={chassisRef}
        args={[1, 1, 1]}
        radius={0.045}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#6b7280"
          metalness={0.68}
          roughness={0.28}
        />
      </RoundedBox>

      {/* Live CanvasTexture Screen */}
      <mesh ref={screenRef}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial
          ref={screenMatRef}
          emissive="#ffffff"
          emissiveIntensity={0.68}
          roughness={0.14}
          metalness={0.04}
        />
      </mesh>

      {/* Phone Dynamic Island / Camera Pill */}
      <RoundedBox ref={notchRef} args={[1, 1, 1]} radius={0.4} smoothness={3}>
        <meshStandardMaterial color="#090a0d" roughness={0.25} metalness={0.3} />
      </RoundedBox>

      {/* Laptop Lower Deck */}
      <group ref={laptopDeckRef}>
        <RoundedBox
          args={[1, 0.07, 1]}
          radius={0.02}
          smoothness={3}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#6b7280"
            metalness={0.7}
            roughness={0.28}
          />
        </RoundedBox>
        {/* Keyboard recess */}
        <mesh position={[0, 0.038, -0.08]}>
          <boxGeometry args={[0.84, 0.01, 0.48]} />
          <meshStandardMaterial
            color="#181a1f"
            metalness={0.2}
            roughness={0.7}
          />
        </mesh>
        {/* Trackpad */}
        <mesh position={[0, 0.038, 0.28]}>
          <boxGeometry args={[0.32, 0.01, 0.22]} />
          <meshStandardMaterial
            color="#374151"
            metalness={0.4}
            roughness={0.38}
          />
        </mesh>
      </group>

      {/* Monitor CNC Stand */}
      <group ref={monitorStandRef}>
        {/* Neck */}
        <mesh position={[0, -0.45, -0.05]} castShadow>
          <boxGeometry args={[0.24, 0.95, 0.08]} />
          <meshStandardMaterial
            color="#71717a"
            metalness={0.74}
            roughness={0.24}
          />
        </mesh>
        {/* Base Plate */}
        <RoundedBox
          position={[0, -0.92, 0.14]}
          args={[1.55, 0.05, 0.72]}
          radius={0.02}
          smoothness={3}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#6b7280"
            metalness={0.74}
            roughness={0.26}
          />
        </RoundedBox>
      </group>
      </group>

      {/* Contextual 3D Props: Desk for Laptop, Stylized Human & Hand(s) for Phone/Tablet */}
      <StudioTable
        visibleWeight={laptopWeightRef}
        deckBottomY={deckBottomYRef}
      />
      <HumanHolder
        phoneWeight={phoneWeightRef}
        tabletWeight={tabletWeightRef}
        outerWidth={outerWidthRef}
        outerHeight={outerHeightRef}
        chassisDepth={chassisDepthRef}
        deviceY={deviceYRef}
      />
    </group>
  );
}

const MODE_OPTIONS: Array<{
  id: ModeSelection;
  label: string;
  icon: typeof Sparkles;
}> = [
  { id: "auto", label: "Auto", icon: Sparkles },
  { id: "phone", label: "Phone", icon: Smartphone },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "laptop", label: "Laptop", icon: Laptop },
  { id: "monitor", label: "Monitor", icon: Monitor },
];

export function DeviceStage3D({ telemetry }: DeviceStage3DProps) {
  const [mode, setMode] = useState<ModeSelection>("auto");
  const [showGrid, setShowGrid] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);

  const activeCategory: DeviceCategory =
    mode === "auto" ? telemetry.deviceCategory : mode;

  return (
    <div className="flex flex-col gap-3">
      {/* 3D Preview Stage */}
      <div className="relative h-[380px] w-full overflow-hidden rounded-2xl bg-[#14161a] sm:h-[480px]">
        <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 text-xs font-medium text-neutral-400">
          <span>Device preview</span>
          <span className="text-neutral-600">·</span>
          <span className="capitalize text-neutral-200">{activeCategory}</span>
        </div>

        <div className="pointer-events-none absolute top-4 right-4 z-10 hidden text-xs text-neutral-500 sm:block">
          Drag to orbit · Scroll to zoom
        </div>

        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [1.85, 1.25, 6.4], fov: 38 }}
          gl={{ antialias: true, alpha: false }}
        >
          <color attach="background" args={["#14161a"]} />
          <fog attach="fog" args={["#14161a", 12, 24]} />

          {/* Soft neutral studio environment (procedural, zero network calls) */}
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={2.2}
                position={[0, 5, -9]}
                scale={[10, 5, 1]}
                color="#f9fafb"
              />
              <Lightformer
                form="rect"
                intensity={1.5}
                position={[-6, 2, 2]}
                scale={[6, 4, 1]}
                color="#e5e7eb"
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.4}
                position={[6, 2, 2]}
                scale={[6, 4, 1]}
                color="#d1d5db"
                target={[0, 0, 0]}
              />
              <Lightformer
                form="ring"
                intensity={1.0}
                position={[0, 8, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[8, 8, 1]}
                color="#f3f4f6"
              />
            </group>
          </Environment>

          {/* Soft studio lighting */}
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[4, 6, 5]}
            intensity={1.8}
            color="#ffffff"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight
            position={[-5, 3, -3]}
            intensity={0.9}
            color="#e5e7eb"
          />

          <MorphingDeviceMesh
            telemetry={telemetry}
            activeCategory={activeCategory}
            autoRotate={autoRotate}
          />

          <ContactShadows
            position={[0, -1.85, 0]}
            opacity={0.45}
            scale={11}
            blur={2.8}
            far={4}
            color="#000000"
          />

          {showGrid && (
            <gridHelper
              args={[24, 24, "#2d323b", "#1e2229"]}
              position={[0, -1.86, 0]}
            />
          )}

          <OrbitControls
            target={[0, 0.05, 0]}
            enablePan={false}
            minDistance={3.6}
            maxDistance={11}
            minPolarAngle={Math.PI * 0.18}
            maxPolarAngle={Math.PI * 0.62}
          />
        </Canvas>
      </div>

      {/* Controls below the preview */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#181a20] p-2">
        <div
          role="group"
          aria-label="Device form factor"
          className="flex flex-wrap items-center gap-1"
        >
          {MODE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isActive = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setMode(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 ${
                  isActive
                    ? "bg-blue-500/15 text-blue-300"
                    : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={showGrid}
            onClick={() => setShowGrid((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 ${
              showGrid
                ? "bg-blue-500/15 text-blue-300"
                : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
            }`}
          >
            <Grid3x3 className="h-3.5 w-3.5" />
            <span>Grid</span>
          </button>

          <button
            type="button"
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 ${
              autoRotate
                ? "bg-blue-500/15 text-blue-300"
                : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Spin</span>
          </button>
        </div>
      </div>
    </div>
  );
}
