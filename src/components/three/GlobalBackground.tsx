"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial, Sphere, Float } from "@react-three/drei";

function AnimatedBlob({ position, color, speed, distort, scale }: any) {
  const meshRef = useRef<any>();
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.1 * speed;
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.15 * speed;
    }
  });

  return (
    <Float speed={speed * 1.5} rotationIntensity={0.5} floatIntensity={2}>
      <Sphere ref={meshRef} position={position} args={[1, 64, 64]} scale={scale}>
        <MeshDistortMaterial
          color={color}
          envMapIntensity={0.4}
          clearcoat={0.8}
          clearcoatRoughness={0}
          metalness={0.1}
          roughness={0.4}
          distort={distort}
          speed={speed}
          transparent
          opacity={0.6}
        />
      </Sphere>
    </Float>
  );
}

export default function GlobalBackground() {
  return (
    <Canvas camera={{ position: [0, 0, 10], fov: 35 }}>
      <ambientLight intensity={1} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} color="#FF7B8B" />
      <directionalLight position={[-10, -10, -5]} intensity={1} color="#FFA26B" />
      <directionalLight position={[0, 0, 5]} intensity={0.5} color="#FFF9F2" />
      
      {/* Primary Pink Blob */}
      <AnimatedBlob 
        position={[-3, 2, -2]} 
        color="#FF7B8B" 
        speed={1.2} 
        distort={0.4} 
        scale={2.5} 
      />
      
      {/* Secondary Peach Blob */}
      <AnimatedBlob 
        position={[4, -3, -4]} 
        color="#FFA26B" 
        speed={0.8} 
        distort={0.5} 
        scale={3.5} 
      />
      
      {/* Soft Coral Blob */}
      <AnimatedBlob 
        position={[2, 4, -6]} 
        color="#FF8F8F" 
        speed={1.5} 
        distort={0.3} 
        scale={2} 
      />
    </Canvas>
  );
}
