"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import * as THREE from "three";
import type { AgeGroupId, AgeGroupInfo } from "@/lib/age-calculator";

interface AgeHumanStage3DProps {
  ageGroup: AgeGroupInfo;
}

interface StageProportions {
  totalScale: number;
  headRadius: number;
  torsoHeight: number;
  torsoWidth: number;
  torsoDepth: number;
  legLength: number;
  legRadius: number;
  armLength: number;
  armRadius: number;
  shoulderWidth: number;
  hipSpread: number;
  armAngle: number;
  torsoTilt: number;
  seated: boolean;
  topColor: string;
  accentColor: string;
  bottomColor: string;
  hairColor: string;
  shoeColor: string;
  hasBeanie: boolean;
  hasOveralls: boolean;
  hasHoodie: boolean;
  hasBackpack: boolean;
  hasHeadphones: boolean;
  hasJacket: boolean;
  hasGlasses: boolean;
  hasCardigan: boolean;
  hasCane: boolean;
}

const STAGE_CONFIG: Record<AgeGroupId, StageProportions> = {
  infant: {
    totalScale: 0.76,
    headRadius: 0.34,
    torsoHeight: 0.52,
    torsoWidth: 0.44,
    torsoDepth: 0.32,
    legLength: 0.34,
    legRadius: 0.095,
    armLength: 0.32,
    armRadius: 0.075,
    shoulderWidth: 0.31,
    hipSpread: 0.16,
    armAngle: 0.42,
    torsoTilt: 0.08,
    seated: true,
    topColor: "#38bdf8",
    accentColor: "#fb923c",
    bottomColor: "#0284c7",
    hairColor: "#6b4423",
    shoeColor: "#fde68a",
    hasBeanie: true,
    hasOveralls: false,
    hasHoodie: false,
    hasBackpack: false,
    hasHeadphones: false,
    hasJacket: false,
    hasGlasses: false,
    hasCardigan: false,
    hasCane: false,
  },
  toddler: {
    totalScale: 0.8,
    headRadius: 0.3,
    torsoHeight: 0.62,
    torsoWidth: 0.48,
    torsoDepth: 0.3,
    legLength: 0.5,
    legRadius: 0.095,
    armLength: 0.42,
    armRadius: 0.072,
    shoulderWidth: 0.33,
    hipSpread: 0.15,
    armAngle: 0.26,
    torsoTilt: 0.03,
    seated: false,
    topColor: "#fbbf24",
    accentColor: "#f59e0b",
    bottomColor: "#2563eb",
    hairColor: "#5c3d24",
    shoeColor: "#ef4444",
    hasBeanie: false,
    hasOveralls: true,
    hasHoodie: false,
    hasBackpack: false,
    hasHeadphones: false,
    hasJacket: false,
    hasGlasses: false,
    hasCardigan: false,
    hasCane: false,
  },
  "young-child": {
    totalScale: 0.88,
    headRadius: 0.27,
    torsoHeight: 0.72,
    torsoWidth: 0.5,
    torsoDepth: 0.28,
    legLength: 0.68,
    legRadius: 0.088,
    armLength: 0.52,
    armRadius: 0.068,
    shoulderWidth: 0.35,
    hipSpread: 0.14,
    armAngle: 0.2,
    torsoTilt: 0,
    seated: false,
    topColor: "#10b981",
    accentColor: "#fde047",
    bottomColor: "#1e3a8a",
    hairColor: "#4a3222",
    shoeColor: "#f97316",
    hasBeanie: false,
    hasOveralls: false,
    hasHoodie: false,
    hasBackpack: false,
    hasHeadphones: false,
    hasJacket: false,
    hasGlasses: false,
    hasCardigan: false,
    hasCane: false,
  },
  "school-age-child": {
    totalScale: 0.94,
    headRadius: 0.25,
    torsoHeight: 0.84,
    torsoWidth: 0.54,
    torsoDepth: 0.29,
    legLength: 0.88,
    legRadius: 0.086,
    armLength: 0.64,
    armRadius: 0.068,
    shoulderWidth: 0.38,
    hipSpread: 0.14,
    armAngle: 0.15,
    torsoTilt: 0,
    seated: false,
    topColor: "#2563eb",
    accentColor: "#60a5fa",
    bottomColor: "#926c47",
    hairColor: "#3d281a",
    shoeColor: "#38bdf8",
    hasBeanie: false,
    hasOveralls: false,
    hasHoodie: true,
    hasBackpack: true,
    hasHeadphones: false,
    hasJacket: false,
    hasGlasses: false,
    hasCardigan: false,
    hasCane: false,
  },
  teenager: {
    totalScale: 1.0,
    headRadius: 0.23,
    torsoHeight: 0.98,
    torsoWidth: 0.6,
    torsoDepth: 0.3,
    legLength: 1.08,
    legRadius: 0.09,
    armLength: 0.78,
    armRadius: 0.072,
    shoulderWidth: 0.43,
    hipSpread: 0.15,
    armAngle: 0.12,
    torsoTilt: 0,
    seated: false,
    topColor: "#b91c1c",
    accentColor: "#f3f4f6",
    bottomColor: "#1e293b",
    hairColor: "#291d16",
    shoeColor: "#3b82f6",
    hasBeanie: false,
    hasOveralls: false,
    hasHoodie: false,
    hasBackpack: false,
    hasHeadphones: true,
    hasJacket: true,
    hasGlasses: false,
    hasCardigan: false,
    hasCane: false,
  },
  adult: {
    totalScale: 1.04,
    headRadius: 0.23,
    torsoHeight: 1.04,
    torsoWidth: 0.68,
    torsoDepth: 0.34,
    legLength: 1.12,
    legRadius: 0.105,
    armLength: 0.82,
    armRadius: 0.082,
    shoulderWidth: 0.49,
    hipSpread: 0.17,
    armAngle: 0.1,
    torsoTilt: 0,
    seated: false,
    topColor: "#0f766e",
    accentColor: "#f8fafc",
    bottomColor: "#44403c",
    hairColor: "#231b15",
    shoeColor: "#78350f",
    hasBeanie: false,
    hasOveralls: false,
    hasHoodie: false,
    hasBackpack: false,
    hasHeadphones: false,
    hasJacket: true,
    hasGlasses: false,
    hasCardigan: false,
    hasCane: false,
  },
  "older-adult": {
    totalScale: 1.0,
    headRadius: 0.23,
    torsoHeight: 1.0,
    torsoWidth: 0.66,
    torsoDepth: 0.35,
    legLength: 1.06,
    legRadius: 0.1,
    armLength: 0.78,
    armRadius: 0.078,
    shoulderWidth: 0.46,
    hipSpread: 0.17,
    armAngle: 0.12,
    torsoTilt: 0.07,
    seated: false,
    topColor: "#9f1239",
    accentColor: "#fef3c7",
    bottomColor: "#334155",
    hairColor: "#e2e8f0",
    shoeColor: "#57534e",
    hasBeanie: false,
    hasOveralls: false,
    hasHoodie: false,
    hasBackpack: false,
    hasHeadphones: false,
    hasJacket: false,
    hasGlasses: true,
    hasCardigan: true,
    hasCane: true,
  },
};

function AgeHumanMesh({
  ageGroupId,
  reducedMotion,
}: {
  ageGroupId: AgeGroupId;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const spec = useMemo(() => STAGE_CONFIG[ageGroupId], [ageGroupId]);

  useFrame((state) => {
    if (!rootRef.current) return;
    if (!reducedMotion) {
      rootRef.current.position.y =
        Math.sin(state.clock.elapsedTime * 1.25) * 0.014;
    } else {
      rootRef.current.position.y = 0;
    }
  });

  const skinColor = "#caa483";
  const groundY = -1.45;
  const footHeight = 0.09;
  const hipY = spec.seated
    ? groundY + 0.28
    : groundY + footHeight + spec.legLength;
  const shoulderY = hipY + spec.torsoHeight - 0.12;
  const neckY = hipY + spec.torsoHeight + 0.08;
  const headY = neckY + spec.headRadius * 0.92 + 0.04;

  const upperArmLen = spec.armLength * 0.48;
  const forearmLen = spec.armLength * 0.48;
  const thighLen = spec.legLength * 0.48;
  const shinLen = spec.legLength * 0.46;

  return (
    <group ref={rootRef} scale={spec.totalScale}>
      {/* Subtle studio plinth */}
      <mesh position={[0, groundY - 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[0.92, 0.98, 0.06, 40]} />
        <meshStandardMaterial
          color="#1b1e25"
          roughness={0.65}
          metalness={0.2}
        />
      </mesh>

      {/* Seated cushion for infant */}
      {spec.seated && (
        <RoundedBox
          position={[0, groundY + 0.1, 0]}
          args={[1.05, 0.2, 0.95]}
          radius={0.08}
          smoothness={4}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial color="#232834" roughness={0.86} />
        </RoundedBox>
      )}

      {/* Upper Body Group */}
      <group position={[0, hipY, 0]} rotation={[spec.torsoTilt, 0, 0]}>
        {/* Main Torso */}
        <RoundedBox
          position={[0, spec.torsoHeight * 0.5, 0]}
          args={[spec.torsoWidth, spec.torsoHeight, spec.torsoDepth]}
          radius={0.12}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={spec.topColor}
            roughness={0.78}
            metalness={0.05}
          />
        </RoundedBox>

        {/* Waist / Belt band for standing figures */}
        {!spec.seated && !spec.hasOveralls && (
          <RoundedBox
            position={[0, 0.04, 0]}
            args={[
              spec.torsoWidth * 1.01,
              0.075,
              spec.torsoDepth * 1.01,
            ]}
            radius={0.02}
            smoothness={2}
          >
            <meshStandardMaterial color="#11141a" roughness={0.55} />
          </RoundedBox>
        )}

        {/* Young child chest stripe */}
        {ageGroupId === "young-child" && (
          <RoundedBox
            position={[0, spec.torsoHeight * 0.58, 0]}
            args={[
              spec.torsoWidth * 1.01,
              spec.torsoHeight * 0.18,
              spec.torsoDepth * 1.01,
            ]}
            radius={0.02}
            smoothness={2}
          >
            <meshStandardMaterial color={spec.accentColor} roughness={0.75} />
          </RoundedBox>
        )}

        {/* Toddler overalls bib, pocket, buttons & straps */}
        {spec.hasOveralls && (
          <group>
            <RoundedBox
              position={[
                0,
                spec.torsoHeight * 0.34,
                spec.torsoDepth * 0.5 + 0.01,
              ]}
              args={[spec.torsoWidth * 0.72, spec.torsoHeight * 0.55, 0.03]}
              radius={0.015}
              smoothness={2}
            >
              <meshStandardMaterial color={spec.bottomColor} roughness={0.8} />
            </RoundedBox>
            {/* Front pocket */}
            <RoundedBox
              position={[
                0,
                spec.torsoHeight * 0.28,
                spec.torsoDepth * 0.5 + 0.028,
              ]}
              args={[spec.torsoWidth * 0.34, spec.torsoHeight * 0.2, 0.015]}
              radius={0.008}
              smoothness={2}
            >
              <meshStandardMaterial color="#273c52" roughness={0.82} />
            </RoundedBox>
            {[-0.12, 0.12].map((sx, idx) => (
              <group key={idx}>
                <mesh
                  position={[
                    sx,
                    spec.torsoHeight * 0.74,
                    spec.torsoDepth * 0.5 + 0.01,
                  ]}
                >
                  <boxGeometry args={[0.055, spec.torsoHeight * 0.36, 0.025]} />
                  <meshStandardMaterial
                    color={spec.bottomColor}
                    roughness={0.8}
                  />
                </mesh>
                {/* Brass button */}
                <mesh
                  position={[
                    sx,
                    spec.torsoHeight * 0.58,
                    spec.torsoDepth * 0.5 + 0.028,
                  ]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.018, 0.018, 0.01, 12]} />
                  <meshStandardMaterial
                    color="#cbd5e1"
                    metalness={0.7}
                    roughness={0.3}
                  />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {/* School-age child hoodie collar & front pocket */}
        {spec.hasHoodie && (
          <group>
            {/* Hood resting behind neck */}
            <RoundedBox
              position={[0, spec.torsoHeight - 0.04, -spec.torsoDepth * 0.36]}
              args={[spec.torsoWidth * 0.56, 0.14, 0.18]}
              radius={0.05}
              smoothness={3}
            >
              <meshStandardMaterial color="#2f5a8a" roughness={0.8} />
            </RoundedBox>
            {/* Kangaroo pocket */}
            <RoundedBox
              position={[
                0,
                spec.torsoHeight * 0.24,
                spec.torsoDepth * 0.5 + 0.015,
              ]}
              args={[spec.torsoWidth * 0.58, spec.torsoHeight * 0.22, 0.03]}
              radius={0.015}
              smoothness={2}
            >
              <meshStandardMaterial color="#2f5a8a" roughness={0.8} />
            </RoundedBox>
          </group>
        )}

        {/* Teenager / Adult layered jacket lapels & inner tee */}
        {spec.hasJacket && (
          <group>
            {/* Inner shirt strip */}
            <mesh
              position={[
                0,
                spec.torsoHeight * 0.54,
                spec.torsoDepth * 0.5 + 0.008,
              ]}
            >
              <boxGeometry
                args={[spec.torsoWidth * 0.22, spec.torsoHeight * 0.78, 0.016]}
              />
              <meshStandardMaterial color={spec.accentColor} roughness={0.75} />
            </mesh>
            {/* Collar */}
            <RoundedBox
              position={[0, spec.torsoHeight - 0.02, 0]}
              args={[spec.torsoWidth * 0.44, 0.09, spec.torsoDepth * 0.72]}
              radius={0.03}
              smoothness={2}
            >
              <meshStandardMaterial color={spec.topColor} roughness={0.75} />
            </RoundedBox>
          </group>
        )}

        {/* Older adult cardigan placket & buttons */}
        {spec.hasCardigan && (
          <group>
            <mesh
              position={[
                0,
                spec.torsoHeight * 0.54,
                spec.torsoDepth * 0.5 + 0.008,
              ]}
            >
              <boxGeometry
                args={[spec.torsoWidth * 0.16, spec.torsoHeight * 0.76, 0.015]}
              />
              <meshStandardMaterial color={spec.accentColor} roughness={0.8} />
            </mesh>
            {[0.25, 0.42, 0.59, 0.76].map((ratio, idx) => (
              <mesh
                key={idx}
                position={[
                  0.04,
                  spec.torsoHeight * ratio,
                  spec.torsoDepth * 0.5 + 0.02,
                ]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.015, 0.015, 0.01, 10]} />
                <meshStandardMaterial color="#1e293b" roughness={0.5} />
              </mesh>
            ))}
          </group>
        )}

        {/* School-age child backpack + front straps */}
        {spec.hasBackpack && (
          <group>
            <group
              position={[
                0,
                spec.torsoHeight * 0.48,
                -spec.torsoDepth * 0.5 - 0.12,
              ]}
            >
              <RoundedBox
                args={[spec.torsoWidth * 0.76, spec.torsoHeight * 0.62, 0.22]}
                radius={0.06}
                smoothness={3}
                castShadow
              >
                <meshStandardMaterial color="#dc2626" roughness={0.72} />
              </RoundedBox>
              <RoundedBox
                position={[0, -0.08, -0.11]}
                args={[spec.torsoWidth * 0.58, spec.torsoHeight * 0.3, 0.06]}
                radius={0.03}
                smoothness={2}
              >
                <meshStandardMaterial color="#fbbf24" roughness={0.7} />
              </RoundedBox>
            </group>
            {/* Front backpack straps */}
            {[-spec.torsoWidth * 0.26, spec.torsoWidth * 0.26].map((sx, idx) => (
              <mesh
                key={idx}
                position={[
                  sx,
                  spec.torsoHeight * 0.58,
                  spec.torsoDepth * 0.5 + 0.008,
                ]}
              >
                <boxGeometry args={[0.045, spec.torsoHeight * 0.66, 0.015]} />
                <meshStandardMaterial color="#b91c1c" roughness={0.75} />
              </mesh>
            ))}
          </group>
        )}

        {/* Neck */}
        <mesh position={[0, spec.torsoHeight + 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.1, 0.18, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>

        {/* Head & Facial Details */}
        <group position={[0, headY - hipY, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[spec.headRadius, 32, 32]} />
            <meshStandardMaterial color={skinColor} roughness={0.68} />
          </mesh>

          {/* Ears */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * spec.headRadius * 0.96, -0.01, 0]}
              castShadow
            >
              <sphereGeometry args={[spec.headRadius * 0.22, 14, 14]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>
          ))}

          {/* Expressive Eyes */}
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[
                side * spec.headRadius * 0.34,
                spec.headRadius * 0.06,
                spec.headRadius * 0.9,
              ]}
            >
              <mesh>
                <sphereGeometry args={[spec.headRadius * 0.11, 14, 14]} />
                <meshStandardMaterial color="#18181b" roughness={0.25} />
              </mesh>
              {/* Subtle eye specular highlight */}
              <mesh
                position={[
                  spec.headRadius * 0.03,
                  spec.headRadius * 0.03,
                  spec.headRadius * 0.09,
                ]}
              >
                <sphereGeometry args={[spec.headRadius * 0.028, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}

          {/* Nose */}
          <mesh
            position={[0, -spec.headRadius * 0.06, spec.headRadius * 0.98]}
            castShadow
          >
            <sphereGeometry args={[spec.headRadius * 0.09, 12, 12]} />
            <meshStandardMaterial color="#bc9270" roughness={0.72} />
          </mesh>

          {/* Gentle Smile */}
          <mesh
            position={[0, -spec.headRadius * 0.28, spec.headRadius * 0.88]}
            rotation={[Math.PI * 0.12, 0, Math.PI]}
          >
            <torusGeometry
              args={[spec.headRadius * 0.18, 0.01, 8, 18, Math.PI]}
            />
            <meshStandardMaterial color="#8c5e47" roughness={0.6} />
          </mesh>

          {/* Stylized hair cap */}
          <mesh position={[0, spec.headRadius * 0.22, -0.02]} castShadow>
            <sphereGeometry
              args={[
                spec.headRadius * 1.04,
                28,
                24,
                0,
                Math.PI * 2,
                0,
                Math.PI * 0.56,
              ]}
            />
            <meshStandardMaterial color={spec.hairColor} roughness={0.85} />
          </mesh>

          {/* Infant knit beanie */}
          {spec.hasBeanie && (
            <group position={[0, spec.headRadius * 0.32, 0]}>
              <mesh castShadow>
                <sphereGeometry
                  args={[
                    spec.headRadius * 1.08,
                    24,
                    24,
                    0,
                    Math.PI * 2,
                    0,
                    Math.PI * 0.5,
                  ]}
                />
                <meshStandardMaterial color={spec.accentColor} roughness={0.85} />
              </mesh>
              <mesh position={[0, spec.headRadius * 0.52, 0]}>
                <sphereGeometry args={[0.075, 16, 16]} />
                <meshStandardMaterial color="#fef3c7" roughness={0.9} />
              </mesh>
            </group>
          )}

          {/* Older adult glasses */}
          {spec.hasGlasses && (
            <group position={[0, spec.headRadius * 0.06, spec.headRadius * 0.95]}>
              {[-spec.headRadius * 0.34, spec.headRadius * 0.34].map(
                (gx, idx) => (
                  <mesh key={idx} position={[gx, 0, 0]}>
                    <torusGeometry args={[0.052, 0.01, 10, 24]} />
                    <meshStandardMaterial
                      color="#9ca3af"
                      metalness={0.75}
                      roughness={0.25}
                    />
                  </mesh>
                ),
              )}
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[0.06, 0.012, 0.012]} />
                <meshStandardMaterial color="#9ca3af" metalness={0.75} />
              </mesh>
            </group>
          )}
        </group>

        {/* Teenager headphones around neck */}
        {spec.hasHeadphones && (
          <group
            position={[0, spec.torsoHeight + 0.02, 0.04]}
            rotation={[0.35, 0, 0]}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.17, 0.02, 10, 24, Math.PI * 1.3]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            {[-0.16, 0.16].map((hx, idx) => (
              <mesh
                key={idx}
                position={[hx, -0.02, 0.06]}
                rotation={[0, Math.PI / 2, 0]}
              >
                <cylinderGeometry args={[0.055, 0.055, 0.04, 16]} />
                <meshStandardMaterial color="#06b6d4" roughness={0.35} />
              </mesh>
            ))}
          </group>
        )}

        {/* Articulated Arms (Upper Arm -> Elbow -> Forearm -> Hand) */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * spec.shoulderWidth, shoulderY - hipY, 0]}
            rotation={[0, 0, side * spec.armAngle]}
          >
            {/* Shoulder cap */}
            <mesh castShadow>
              <sphereGeometry args={[spec.armRadius * 1.15, 14, 14]} />
              <meshStandardMaterial color={spec.topColor} roughness={0.78} />
            </mesh>
            {/* Upper Arm */}
            <mesh position={[0, -upperArmLen * 0.5, 0]} castShadow>
              <capsuleGeometry
                args={[spec.armRadius, upperArmLen * 0.85, 10, 16]}
              />
              <meshStandardMaterial color={spec.topColor} roughness={0.78} />
            </mesh>
            {/* Forearm angled slightly forward */}
            <group
              position={[0, -upperArmLen, 0]}
              rotation={[-0.16, 0, -side * 0.05]}
            >
              <mesh position={[0, -forearmLen * 0.5, 0]} castShadow>
                <capsuleGeometry
                  args={[spec.armRadius * 0.88, forearmLen * 0.85, 10, 16]}
                />
                <meshStandardMaterial
                  color={
                    ageGroupId === "young-child" ? skinColor : spec.topColor
                  }
                  roughness={0.76}
                />
              </mesh>
              {/* Hand */}
              <mesh position={[0, -forearmLen - 0.03, 0]} castShadow>
                <sphereGeometry args={[spec.armRadius * 1.02, 14, 14]} />
                <meshStandardMaterial color={skinColor} roughness={0.7} />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      {/* Articulated Legs & Sneakers */}
      {spec.seated ? (
        [-1, 1].map((side) => (
          <group
            key={side}
            position={[side * spec.hipSpread, hipY, 0.12]}
            rotation={[Math.PI / 2.2, 0, side * 0.18]}
          >
            <mesh position={[0, -spec.legLength * 0.45, 0]} castShadow>
              <capsuleGeometry
                args={[spec.legRadius, spec.legLength, 10, 16]}
              />
              <meshStandardMaterial color={spec.bottomColor} roughness={0.8} />
            </mesh>
            <mesh position={[0, -spec.legLength - 0.04, 0.03]} castShadow>
              <sphereGeometry args={[spec.legRadius * 1.1, 14, 14]} />
              <meshStandardMaterial color={spec.shoeColor} roughness={0.6} />
            </mesh>
          </group>
        ))
      ) : (
        [-1, 1].map((side) => (
          <group key={side} position={[side * spec.hipSpread, hipY, 0]}>
            {/* Thigh */}
            <mesh position={[0, -thighLen * 0.5, 0]} castShadow>
              <capsuleGeometry
                args={[spec.legRadius * 1.05, thighLen * 0.85, 10, 16]}
              />
              <meshStandardMaterial color={spec.bottomColor} roughness={0.8} />
            </mesh>
            {/* Shin */}
            <mesh position={[0, -thighLen - shinLen * 0.5, 0]} castShadow>
              <capsuleGeometry
                args={[
                  spec.legRadius * 0.9,
                  Math.max(0.08, shinLen * 0.85),
                  10,
                  16,
                ]}
              />
              <meshStandardMaterial
                color={
                  ageGroupId === "young-child" ? skinColor : spec.bottomColor
                }
                roughness={0.8}
              />
            </mesh>
            {/* Shoe upper + sole */}
            <group position={[0, -spec.legLength - footHeight * 0.45, 0.04]}>
              <RoundedBox
                args={[spec.legRadius * 2.1, footHeight, spec.legRadius * 3.1]}
                radius={0.03}
                smoothness={3}
                castShadow
              >
                <meshStandardMaterial color={spec.shoeColor} roughness={0.55} />
              </RoundedBox>
              <RoundedBox
                position={[0, -footHeight * 0.42, 0]}
                args={[
                  spec.legRadius * 2.16,
                  footHeight * 0.28,
                  spec.legRadius * 3.16,
                ]}
                radius={0.012}
                smoothness={2}
              >
                <meshStandardMaterial color="#f3f4f6" roughness={0.65} />
              </RoundedBox>
            </group>
          </group>
        ))
      )}

      {/* Older adult walking cane */}
      {spec.hasCane && (
        <group
          position={[
            spec.shoulderWidth + 0.16,
            groundY + (shoulderY - groundY) * 0.36,
            0.14,
          ]}
        >
          <mesh castShadow>
            <cylinderGeometry
              args={[0.022, 0.018, shoulderY - groundY - 0.35, 12]}
            />
            <meshStandardMaterial
              color="#78716c"
              metalness={0.5}
              roughness={0.35}
            />
          </mesh>
          <RoundedBox
            position={[-0.04, (shoulderY - groundY - 0.35) * 0.5, 0]}
            args={[0.14, 0.04, 0.04]}
            radius={0.015}
            smoothness={2}
          >
            <meshStandardMaterial color="#44403c" roughness={0.5} />
          </RoundedBox>
        </group>
      )}
    </group>
  );
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function HumanFallback({ ageGroup }: { ageGroup: AgeGroupInfo }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
      <svg
        viewBox="0 0 64 96"
        className="h-24 w-16 text-neutral-500"
        fill="currentColor"
        aria-hidden="true"
      >
        <circle cx="32" cy="16" r="10" />
        <rect x="20" y="30" width="24" height="32" rx="8" />
        <rect x="21" y="64" width="9" height="26" rx="4" />
        <rect x="34" y="64" width="9" height="26" rx="4" />
      </svg>
      <div>
        <p className="text-sm font-medium text-neutral-200">{ageGroup.label}</p>
        <p className="mt-1 text-xs text-neutral-500">
          3D preview unavailable in this browser context.
        </p>
      </div>
    </div>
  );
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(1.3, 0.7, 4.6);
const DEFAULT_TARGET = new THREE.Vector3(0, -0.25, 0);

export function AgeHumanStage3D({ ageGroup }: AgeHumanStage3DProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglReady, setWebglReady] = useState(true);
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls> | null>(
    null,
  );

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq) {
      const update = () => setReducedMotion(mq.matches);
      const frame = requestAnimationFrame(update);
      mq.addEventListener("change", update);

      return () => {
        cancelAnimationFrame(frame);
        mq.removeEventListener("change", update);
      };
    }
  }, []);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      if (!gl) {
        const frame = requestAnimationFrame(() => setWebglReady(false));
        return () => cancelAnimationFrame(frame);
      }
    } catch {
      const frame = requestAnimationFrame(() => setWebglReady(false));
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  function handleZoom(factor: number) {
    const controls = controlsRef.current;
    if (!controls) return;
    const camera = controls.object;
    const offset = camera.position.clone().sub(controls.target);
    const nextLength = THREE.MathUtils.clamp(
      offset.length() * factor,
      2.4,
      7.5,
    );
    offset.setLength(nextLength);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  function handleResetView() {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.copy(DEFAULT_TARGET);
    controls.object.position.copy(DEFAULT_CAMERA_POS);
    controls.update();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-[380px] w-full overflow-hidden rounded-2xl bg-[#14161a] sm:h-[460px]">
        <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 text-xs font-medium text-neutral-400">
          <span>3D figure</span>
          <span className="text-neutral-600">·</span>
          <span className="text-neutral-200">{ageGroup.label}</span>
        </div>

        <div className="pointer-events-none absolute top-4 right-4 z-10 hidden text-xs text-neutral-500 sm:block">
          Drag to rotate · Scroll to zoom
        </div>

        {webglReady ? (
          <CanvasErrorBoundary fallback={<HumanFallback ageGroup={ageGroup} />}>
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [1.3, 0.7, 4.6], fov: 36 }}
              gl={{ antialias: true, alpha: false }}
            >
              <color attach="background" args={["#14161a"]} />
              <fog attach="fog" args={["#14161a", 10, 20]} />

              <Environment resolution={256}>
                <group rotation={[-Math.PI / 3, 0, 1]}>
                  <Lightformer
                    form="rect"
                    intensity={2.0}
                    position={[0, 5, -9]}
                    scale={[10, 5, 1]}
                    color="#f9fafb"
                  />
                  <Lightformer
                    form="rect"
                    intensity={1.4}
                    position={[-6, 2, 2]}
                    scale={[6, 4, 1]}
                    color="#e5e7eb"
                    target={[0, 0, 0]}
                  />
                  <Lightformer
                    form="rect"
                    intensity={1.3}
                    position={[6, 2, 2]}
                    scale={[6, 4, 1]}
                    color="#d1d5db"
                    target={[0, 0, 0]}
                  />
                </group>
              </Environment>

              <ambientLight intensity={0.6} />
              <directionalLight
                position={[3.5, 5.5, 4.5]}
                intensity={1.65}
                color="#ffffff"
                castShadow
                shadow-mapSize={[1024, 1024]}
              />
              <directionalLight
                position={[-4, 3, -3]}
                intensity={0.85}
                color="#e5e7eb"
              />

              <AgeHumanMesh
                ageGroupId={ageGroup.id}
                reducedMotion={reducedMotion}
              />

              <ContactShadows
                position={[0, -1.46, 0]}
                opacity={0.45}
                scale={8}
                blur={2.6}
                far={3.5}
                color="#000000"
              />

              <OrbitControls
                ref={controlsRef}
                target={[0, -0.25, 0]}
                enablePan={false}
                enableZoom
                minDistance={2.4}
                maxDistance={7.5}
                minPolarAngle={Math.PI * 0.22}
                maxPolarAngle={Math.PI * 0.58}
              />
            </Canvas>
          </CanvasErrorBoundary>
        ) : (
          <HumanFallback ageGroup={ageGroup} />
        )}
      </div>

      {/* Zoom & Reset Controls below preview */}
      {webglReady && (
        <div className="flex items-center justify-between rounded-xl bg-[#181a20] px-3 py-2">
          <span className="text-xs text-neutral-400">
            {ageGroup.label} · {ageGroup.rangeLabel}
          </span>

          <div
            role="group"
            aria-label="3D view controls"
            className="flex items-center gap-1"
          >
            <button
              type="button"
              onClick={() => handleZoom(0.82)}
              aria-label="Zoom in"
              title="Zoom in"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              <span>Zoom in</span>
            </button>

            <button
              type="button"
              onClick={() => handleZoom(1.22)}
              aria-label="Zoom out"
              title="Zoom out"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70"
            >
              <ZoomOut className="h-3.5 w-3.5" />
              <span>Zoom out</span>
            </button>

            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset camera view"
              title="Reset view"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-400 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
