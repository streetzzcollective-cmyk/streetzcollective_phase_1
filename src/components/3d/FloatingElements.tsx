import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';

function DiamondShape({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.3;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} position={position}>
        <octahedronGeometry args={[0.5, 0]} />
        <MeshDistortMaterial
          color={color}
          metalness={0.9}
          roughness={0.1}
          distort={0.2}
          speed={2}
        />
      </mesh>
    </Float>
  );
}

function RingShape({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.4;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.8}>
      <mesh ref={meshRef} position={position}>
        <torusGeometry args={[0.6, 0.15, 16, 32]} />
        <meshStandardMaterial
          color={color}
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>
    </Float>
  );
}

function CubeShape({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <Float speed={1.8} rotationIntensity={0.4} floatIntensity={1.2}>
      <mesh ref={meshRef} position={position}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <MeshWobbleMaterial
          color={color}
          metalness={0.8}
          roughness={0.2}
          factor={0.3}
          speed={2}
        />
      </mesh>
    </Float>
  );
}

function PyramidShape({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  return (
    <Float speed={2.2} rotationIntensity={0.6} floatIntensity={0.9}>
      <mesh ref={meshRef} position={position}>
        <coneGeometry args={[0.4, 0.7, 4]} />
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
    </Float>
  );
}

export default function FloatingElements() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} color="#DAA520" />
        <directionalLight position={[-5, -5, 5]} intensity={0.4} color="#8B4513" />
        <pointLight position={[0, 0, 3]} intensity={0.5} color="#CD853F" />

        <DiamondShape position={[-3, 1.5, 0]} color="#DAA520" />
        <DiamondShape position={[3, -1, 0]} color="#8B4513" />
        <RingShape position={[-2.5, -1.5, -1]} color="#CD853F" />
        <RingShape position={[2.5, 1.5, -1]} color="#B8860B" />
        <CubeShape position={[-1.5, 2, -0.5]} color="#A0522D" />
        <CubeShape position={[1.5, -2, -0.5]} color="#D2691E" />
        <PyramidShape position={[0, 2.5, -1]} color="#F4A460" />
        <PyramidShape position={[0, -2.5, -1]} color="#DAA520" />
      </Canvas>
    </div>
  );
}
