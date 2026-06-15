"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Float, Text3D, Center } from "@react-three/drei";

function FloatingTokens() {
  const group = useRef<any>();
  
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    }
  });

  return (
    <group ref={group}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1.5} position={[-2, 1, 0]}>
        <mesh>
          <boxGeometry args={[1.5, 2, 0.2]} />
          <meshStandardMaterial color="#FF7B8B" roughness={0.2} metalness={0.8} />
        </mesh>
      </Float>
      <Float speed={1.5} rotationIntensity={0.8} floatIntensity={2} position={[2, -0.5, 1]}>
        <mesh>
          <boxGeometry args={[1.5, 2, 0.2]} />
          <meshStandardMaterial color="#FFA26B" roughness={0.2} metalness={0.8} />
        </mesh>
      </Float>
      <Float speed={2.5} rotationIntensity={0.2} floatIntensity={1} position={[0, -2, -1]}>
        <mesh>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshStandardMaterial color="#FF8F8F" roughness={0.1} metalness={0.5} />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} color="#FFF" />
      <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#FFA26B" />
      <FloatingTokens />
      <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2 + 0.2} minPolarAngle={Math.PI / 2 - 0.2} />
      <Environment preset="city" />
    </Canvas>
  );
}
