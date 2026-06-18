"use client";

import { Canvas } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Stars } from "@react-three/drei";
import { Suspense } from "react";

function FloatingShape({
  position,
  color,
  scale = 1,
  speed = 1,
}: {
  position: [number, number, number];
  color: string;
  scale?: number;
  speed?: number;
}) {
  return (
    <Float speed={speed} rotationIntensity={1.2} floatIntensity={1.6}>
      <mesh position={position} scale={scale}>
        <icosahedronGeometry args={[1, 4]} />
        <MeshDistortMaterial
          color={color}
          distort={0.4}
          speed={2}
          roughness={0.15}
          metalness={0.6}
        />
      </mesh>
    </Float>
  );
}

export function Scene3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <pointLight position={[-5, -3, 2]} intensity={2} color="#db2777" />
        <pointLight position={[5, 3, -2]} intensity={2} color="#6d28d9" />

        <FloatingShape position={[0, 0, 0]} color="#8b5cf6" scale={1.6} speed={1} />
        <FloatingShape
          position={[-2.6, 1.2, -1]}
          color="#ec4899"
          scale={0.55}
          speed={1.4}
        />
        <FloatingShape
          position={[2.7, -1, -0.5]}
          color="#f5b301"
          scale={0.45}
          speed={1.8}
        />

        <Stars
          radius={50}
          depth={40}
          count={2500}
          factor={4}
          saturation={0}
          fade
          speed={1}
        />
      </Suspense>
    </Canvas>
  );
}
