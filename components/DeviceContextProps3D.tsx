"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

interface StudioTableProps {
  visibleWeight: React.MutableRefObject<number>;
  deckBottomY: React.MutableRefObject<number>;
}

/**
 * Minimalist studio desk that appears under the laptop form factor.
 */
export function StudioTable({
  visibleWeight,
  deckBottomY,
}: StudioTableProps) {
  const tableRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!tableRef.current) return;
    const s = visibleWeight.current;
    tableRef.current.visible = s > 0.02;
    tableRef.current.scale.set(s, s, s);
    // Top surface of tabletop (height 0.14) meets deckBottomY
    tableRef.current.position.set(0, deckBottomY.current - 0.07, 0.55);
  });

  return (
    <group ref={tableRef}>
      {/* Matte dark walnut / slate tabletop */}
      <RoundedBox
        args={[6.4, 0.14, 3.6]}
        radius={0.03}
        smoothness={4}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial
          color="#2b2724"
          roughness={0.74}
          metalness={0.08}
        />
      </RoundedBox>

      {/* Subtle charcoal desk mat under the laptop */}
      <RoundedBox
        position={[0, 0.075, -0.08]}
        args={[4.2, 0.012, 2.3]}
        radius={0.005}
        smoothness={2}
        receiveShadow
      >
        <meshStandardMaterial
          color="#17191e"
          roughness={0.9}
          metalness={0.02}
        />
      </RoundedBox>

      {/* Four brushed steel legs */}
      {[
        [-2.7, -0.75, -1.4],
        [2.7, -0.75, -1.4],
        [-2.7, -0.75, 1.4],
        [2.7, -0.75, 1.4],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow receiveShadow>
          <cylinderGeometry args={[0.055, 0.045, 1.38, 16]} />
          <meshStandardMaterial
            color="#4b5563"
            metalness={0.7}
            roughness={0.32}
          />
        </mesh>
      ))}
    </group>
  );
}

interface HumanHolderProps {
  phoneWeight: React.MutableRefObject<number>;
  tabletWeight: React.MutableRefObject<number>;
  outerWidth: React.MutableRefObject<number>;
  outerHeight: React.MutableRefObject<number>;
  chassisDepth: React.MutableRefObject<number>;
  deviceY: React.MutableRefObject<number>;
}

/**
 * Stylized sculptural human figure holding the phone (one hand) or tablet (two hands).
 */
export function HumanHolder({
  phoneWeight,
  tabletWeight,
  outerWidth,
  outerHeight,
  chassisDepth,
  deviceY,
}: HumanHolderProps) {
  const rootRef = useRef<THREE.Group>(null);
  const rightHandRef = useRef<THREE.Group>(null);
  const leftHandRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!rootRef.current) return;
    const pW = phoneWeight.current;
    const tW = tabletWeight.current;
    const totalW = Math.min(1, pW + tW);

    rootRef.current.visible = totalW > 0.02;
    if (totalW <= 0.02) return;

    const w = outerWidth.current;
    const h = outerHeight.current;
    const d = chassisDepth.current;
    const y = deviceY.current;

    // Position the stylized human behind and slightly below the device
    if (bodyRef.current) {
      bodyRef.current.scale.setScalar(totalW);
      bodyRef.current.position.set(0, y - 0.85, -1.75);
    }

    // Right hand holds phone (centered-right) or tablet (right bezel)
    if (rightHandRef.current) {
      const handX = THREE.MathUtils.lerp(w * 0.38, w * 0.48, tW);
      const handY = THREE.MathUtils.lerp(y - h * 0.14, y - h * 0.05, tW);
      rightHandRef.current.scale.setScalar(totalW);
      rightHandRef.current.position.set(handX, handY, -d * 0.5 - 0.06);
    }

    // Right forearm connects hand to right shoulder
    if (rightArmRef.current) {
      rightArmRef.current.scale.setScalar(totalW);
      const handX = THREE.MathUtils.lerp(w * 0.38, w * 0.48, tW);
      const handY = THREE.MathUtils.lerp(y - h * 0.14, y - h * 0.05, tW);
      const shoulderX = 0.72;
      const shoulderY = y - 0.42;
      const shoulderZ = -1.65;

      const midX = (handX + shoulderX) * 0.5;
      const midY = (handY + shoulderY) * 0.5 - 0.12;
      const midZ = (-d * 0.5 - 0.06 + shoulderZ) * 0.5;
      rightArmRef.current.position.set(midX, midY, midZ);
      rightArmRef.current.lookAt(handX, handY, -d * 0.5 - 0.06);
    }

    // Left hand only appears for tablet
    if (leftHandRef.current) {
      leftHandRef.current.visible = tW > 0.02;
      leftHandRef.current.scale.setScalar(tW);
      leftHandRef.current.position.set(
        -w * 0.48,
        y - h * 0.05,
        -d * 0.5 - 0.06,
      );
    }

    // Left forearm connects left hand to left shoulder (tablet)
    if (leftArmRef.current) {
      leftArmRef.current.visible = tW > 0.02;
      leftArmRef.current.scale.setScalar(tW);
      const handX = -w * 0.48;
      const handY = y - h * 0.05;
      const shoulderX = -0.72;
      const shoulderY = y - 0.42;
      const shoulderZ = -1.65;

      const midX = (handX + shoulderX) * 0.5;
      const midY = (handY + shoulderY) * 0.5 - 0.12;
      const midZ = (-d * 0.5 - 0.06 + shoulderZ) * 0.5;
      leftArmRef.current.position.set(midX, midY, midZ);
      leftArmRef.current.lookAt(handX, handY, -d * 0.5 - 0.06);
    }
  });

  const skinColor = "#c8a282";
  const garmentColor = "#2a2e38";

  return (
    <group ref={rootRef}>
      {/* Stylized Human Torso & Head */}
      <group ref={bodyRef}>
        {/* Torso */}
        <RoundedBox
          position={[0, -0.35, 0]}
          args={[1.38, 1.85, 0.68]}
          radius={0.28}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={garmentColor}
            roughness={0.82}
            metalness={0.04}
          />
        </RoundedBox>

        {/* Neck */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.19, 0.35, 20]} />
          <meshStandardMaterial
            color={skinColor}
            roughness={0.72}
            metalness={0.02}
          />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.15, 0.06]} castShadow>
          <sphereGeometry args={[0.38, 28, 28]} />
          <meshStandardMaterial
            color={skinColor}
            roughness={0.7}
            metalness={0.02}
          />
        </mesh>

        {/* Left & Right Shoulders */}
        <mesh position={[-0.74, 0.36, 0.05]} castShadow>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshStandardMaterial
            color={garmentColor}
            roughness={0.82}
            metalness={0.04}
          />
        </mesh>
        <mesh position={[0.74, 0.36, 0.05]} castShadow>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshStandardMaterial
            color={garmentColor}
            roughness={0.82}
            metalness={0.04}
          />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.11, 1.45, 12, 20]} />
          <meshStandardMaterial
            color={garmentColor}
            roughness={0.82}
            metalness={0.04}
          />
        </mesh>
      </group>

      {/* Left Arm (Tablet) */}
      <group ref={leftArmRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.11, 1.45, 12, 20]} />
          <meshStandardMaterial
            color={garmentColor}
            roughness={0.82}
            metalness={0.04}
          />
        </mesh>
      </group>

      {/* Right Hand (wraps behind + thumb on outer edge) */}
      <group ref={rightHandRef}>
        {/* Palm */}
        <RoundedBox
          position={[0, 0, -0.05]}
          args={[0.38, 0.48, 0.14]}
          radius={0.05}
          smoothness={3}
          castShadow
        >
          <meshStandardMaterial
            color={skinColor}
            roughness={0.72}
            metalness={0.02}
          />
        </RoundedBox>
        {/* Thumb gripping right edge */}
        <mesh
          position={[0.16, 0.12, 0.11]}
          rotation={[0.35, 0, -0.25]}
          castShadow
        >
          <capsuleGeometry args={[0.048, 0.2, 8, 12]} />
          <meshStandardMaterial
            color={skinColor}
            roughness={0.72}
            metalness={0.02}
          />
        </mesh>
        {/* Curled fingers behind device */}
        {[-0.12, -0.04, 0.04, 0.12].map((fy, idx) => (
          <mesh
            key={idx}
            position={[-0.12, fy, -0.02]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <capsuleGeometry args={[0.036, 0.24, 8, 12]} />
            <meshStandardMaterial
              color={skinColor}
              roughness={0.72}
              metalness={0.02}
            />
          </mesh>
        ))}
      </group>

      {/* Left Hand (for Tablet) */}
      <group ref={leftHandRef}>
        {/* Palm */}
        <RoundedBox
          position={[0, 0, -0.05]}
          args={[0.38, 0.48, 0.14]}
          radius={0.05}
          smoothness={3}
          castShadow
        >
          <meshStandardMaterial
            color={skinColor}
            roughness={0.72}
            metalness={0.02}
          />
        </RoundedBox>
        {/* Thumb gripping left edge */}
        <mesh
          position={[-0.16, 0.12, 0.11]}
          rotation={[0.35, 0, 0.25]}
          castShadow
        >
          <capsuleGeometry args={[0.048, 0.2, 8, 12]} />
          <meshStandardMaterial
            color={skinColor}
            roughness={0.72}
            metalness={0.02}
          />
        </mesh>
        {/* Curled fingers behind device */}
        {[-0.12, -0.04, 0.04, 0.12].map((fy, idx) => (
          <mesh
            key={idx}
            position={[0.12, fy, -0.02]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <capsuleGeometry args={[0.036, 0.24, 8, 12]} />
            <meshStandardMaterial
              color={skinColor}
              roughness={0.72}
              metalness={0.02}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
