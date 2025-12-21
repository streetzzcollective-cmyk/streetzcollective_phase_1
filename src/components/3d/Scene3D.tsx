import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, MeshDistortMaterial, Sphere, Box, Torus } from '@react-three/drei';
import { Suspense } from 'react';

function FloatingShapes() {
  return (
    <>
      {/* Large decorative sphere */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={2}>
        <Sphere args={[1, 32, 32]} position={[-3, 1, -2]}>
          <MeshDistortMaterial
            color="#B8860B"
            attach="material"
            distort={0.3}
            speed={2}
            roughness={0.2}
            metalness={0.8}
          />
        </Sphere>
      </Float>

      {/* Floating box */}
      <Float speed={1.5} rotationIntensity={1} floatIntensity={1.5}>
        <Box args={[0.8, 0.8, 0.8]} position={[3, 0, -1]} rotation={[0.5, 0.5, 0]}>
          <meshStandardMaterial
            color="#1f1a16"
            metalness={0.9}
            roughness={0.1}
          />
        </Box>
      </Float>

      {/* Torus ring */}
      <Float speed={1} rotationIntensity={0.8} floatIntensity={1}>
        <Torus args={[1.2, 0.1, 16, 100]} position={[0, -1, -3]} rotation={[Math.PI / 4, 0, 0]}>
          <meshStandardMaterial
            color="#DAA520"
            metalness={0.95}
            roughness={0.05}
          />
        </Torus>
      </Float>

      {/* Small accent spheres */}
      <Float speed={3} rotationIntensity={0.3} floatIntensity={2}>
        <Sphere args={[0.3, 16, 16]} position={[2, 2, -2]}>
          <meshStandardMaterial
            color="#CD853F"
            metalness={0.8}
            roughness={0.2}
          />
        </Sphere>
      </Float>

      <Float speed={2.5} rotationIntensity={0.4} floatIntensity={1.8}>
        <Sphere args={[0.2, 16, 16]} position={[-2, -1.5, -1]}>
          <meshStandardMaterial
            color="#8B4513"
            metalness={0.7}
            roughness={0.3}
          />
        </Sphere>
      </Float>
    </>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={1} color="#f5f1eb" />
      <pointLight position={[-5, 3, 0]} intensity={0.5} color="#DAA520" />
      <pointLight position={[5, -3, 2]} intensity={0.3} color="#8B4513" />
    </>
  );
}

export default function Scene3D() {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
        <Suspense fallback={null}>
          <Lighting />
          <FloatingShapes />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.5}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 3}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
