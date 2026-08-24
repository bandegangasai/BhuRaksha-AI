import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, PerspectiveCamera, Float } from '@react-three/drei';
import * as THREE from 'three';
import { AlertTriangle, Cpu, Radio, Shield, Gauge } from 'lucide-react';
import { FallbackRoad2D } from './FallbackRoad2D';
import { useLanguage } from '../../context/LanguageContext';

// Animated Road Surface with Lane Dashes
const RoadMesh: React.FC = () => {
  const roadRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    if (roadRef.current) {
      roadRef.current.position.z = (roadRef.current.position.z + delta * 8) % 10;
    }
  });

  return (
    <group>
      {/* Asphalt Highway Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[14, 80]} />
        <meshStandardMaterial color="#171E2E" roughness={0.88} metalness={0.12} />
      </mesh>

      {/* Road Shoulder / Curbs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.2, 0.05, 0]}>
        <planeGeometry args={[0.5, 80]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.2, 0.05, 0]}>
        <planeGeometry args={[0.5, 80]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Side White Boundary Strips */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5.8, 0.01, 0]}>
        <planeGeometry args={[0.3, 80]} />
        <meshBasicMaterial color="#E2E8F0" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.8, 0.01, 0]}>
        <planeGeometry args={[0.3, 80]} />
        <meshBasicMaterial color="#E2E8F0" />
      </mesh>

      {/* Moving Yellow Center Dashes */}
      <group ref={roadRef}>
        {Array.from({ length: 16 }).map((_, i) => (
          <React.Fragment key={i}>
            {/* Center Yellow Divider */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0.02, -35 + i * 5]}
            >
              <planeGeometry args={[0.35, 2.8]} />
              <meshBasicMaterial color="#FBBF24" />
            </mesh>
            {/* Left Lane White Dash */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[-2.9, 0.01, -35 + i * 5]}
            >
              <planeGeometry args={[0.2, 2.2]} />
              <meshBasicMaterial color="#94A3B8" />
            </mesh>
            {/* Right Lane White Dash */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[2.9, 0.01, -35 + i * 5]}
            >
              <planeGeometry args={[0.2, 2.2]} />
              <meshBasicMaterial color="#94A3B8" />
            </mesh>
          </React.Fragment>
        ))}
      </group>
    </group>
  );
};

// 3D Pothole Defect with Laser Scanning Grid & Pulsing Ring
const PotholeHazard3D: React.FC = () => {
  const { t } = useLanguage();
  const ringRef = useRef<THREE.Mesh | null>(null);
  const scanBeamRef = useRef<THREE.Mesh | null>(null);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1 + Math.sin(elapsed * 4) * 0.15;
      ringRef.current.scale.set(s, s, 1);
    }
    if (scanBeamRef.current) {
      scanBeamRef.current.position.z = Math.sin(elapsed * 1.5) * 8 - 4;
    }
  });

  return (
    <group position={[-1.8, 0.02, -5]}>
      {/* Sunken Asphalt Crater Geometry */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.25, 32]} />
        <meshStandardMaterial color="#0A0E17" roughness={0.98} />
      </mesh>

      {/* Outer Broken Edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[1.2, 1.45, 32]} />
        <meshStandardMaterial color="#78350F" roughness={0.9} />
      </mesh>

      {/* Pulsing Warning Perimeter Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[1.6, 1.85, 32]} />
        <meshBasicMaterial color="#EF4444" transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>

      {/* Floating 3D Telemetry Billboard */}
      <Html position={[0, 2.4, 0]} center distanceFactor={14}>
        <div className="bg-slate-950/90 backdrop-blur-md border border-red-500/80 px-4 py-2.5 rounded-xl shadow-2xl text-left pointer-events-none min-w-[220px] transform -translate-y-2">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5 mb-1.5">
            <span className="flex items-center gap-1 text-[11px] font-bold text-red-400 font-mono">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
              {t('hero.detectedTag')}
            </span>
            <span className="bg-red-500/20 text-red-400 text-[9px] font-mono px-1.5 py-0.5 rounded font-bold">
              CRITICAL (P1)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
            <div>
              <span className="text-slate-400 block">{t('hero.confidenceLabel')}</span>
              <span className="text-emerald-400 font-bold">96.4%</span>
            </div>
            <div>
              <span className="text-slate-400 block">Est. Depth</span>
              <span className="text-amber-400 font-bold">11.2 cm</span>
            </div>
            <div>
              <span className="text-slate-400 block">Area</span>
              <span className="text-cyan-400 font-bold">0.34 m²</span>
            </div>
            <div>
              <span className="text-slate-400 block">2-Wheeler Risk</span>
              <span className="text-red-400 font-bold">9.8 / 10</span>
            </div>
          </div>
        </div>
      </Html>

      {/* Moving AI Laser Scanning Beam Grid */}
      <mesh ref={scanBeamRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[12, 0.6]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.6} />
      </mesh>
    </group>
  );
};

// Stylized Indian Auto-Rickshaw & Passing Vehicle
const IndianVehicles: React.FC = () => {
  const rickshawRef = useRef<THREE.Group | null>(null);
  const bikeRef = useRef<THREE.Group | null>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (rickshawRef.current) {
      rickshawRef.current.position.z = -18 + (t * 4.5) % 36;
      rickshawRef.current.position.y = 0.35 + Math.sin(t * 12) * 0.02; // subtle engine vibration
    }
    if (bikeRef.current) {
      bikeRef.current.position.z = -25 + (t * 8.0) % 45;
      // Slight swerve around the pothole!
      const zPos = bikeRef.current.position.z;
      if (zPos > -9 && zPos < -1) {
        bikeRef.current.position.x = 2.4 + Math.sin((zPos + 5) / 2) * 0.8;
      } else {
        bikeRef.current.position.x = 2.4;
      }
    }
  });

  return (
    <group>
      {/* Indian Auto-Rickshaw (Yellow & Green) */}
      <group ref={rickshawRef} position={[-2.8, 0.35, -12]}>
        {/* Chassis / Green Lower Body */}
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[1.4, 0.6, 2.4]} />
          <meshStandardMaterial color="#15803D" roughness={0.4} metalness={0.3} />
        </mesh>
        {/* Yellow Canopy Top */}
        <mesh position={[0, 0.85, 0.1]} castShadow>
          <boxGeometry args={[1.35, 0.55, 1.8]} />
          <meshStandardMaterial color="#EAB308" roughness={0.5} />
        </mesh>
        {/* Front Windshield */}
        <mesh position={[0, 0.75, 1.05]} rotation={[-0.2, 0, 0]}>
          <planeGeometry args={[1.2, 0.5]} />
          <meshStandardMaterial color="#0284C7" roughness={0.1} metalness={0.9} transparent opacity={0.7} />
        </mesh>
        {/* Headlight */}
        <mesh position={[0, 0.35, 1.25]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color="#FEF08A" />
        </mesh>
      </group>

      {/* 2-Wheeler Motorcycle */}
      <group ref={bikeRef} position={[2.4, 0.3, -20]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.35, 0.5, 1.4]} />
          <meshStandardMaterial color="#DC2626" roughness={0.3} />
        </mesh>
        {/* Commuter Rider Model */}
        <mesh position={[0, 0.75, -0.1]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        {/* Helmet */}
        <mesh position={[0, 0.85, -0.1]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#EA580C" />
        </mesh>
        {/* Headlight */}
        <mesh position={[0, 0.35, 0.75]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>
    </group>
  );
};

export const HeroRoad3D: React.FC = () => {
  const { t } = useLanguage();
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const [force2D, setForce2D] = useState<boolean>(false);

  useEffect(() => {
    // Check WebGL availability
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }
  }, []);

  if (!hasWebGL || force2D) {
    return (
      <div className="relative">
        <FallbackRoad2D />
        <button
          onClick={() => setForce2D(false)}
          className="absolute top-4 right-4 bg-slate-900/90 hover:bg-slate-800 text-xs text-amber-400 font-mono px-3 py-1.5 rounded-lg border border-amber-500/40 shadow-lg"
        >
          Enable 3D WebGL Mode
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[460px] lg:h-[580px] rounded-3xl overflow-hidden bg-gradient-to-b from-[#070B16] via-[#0A0F1D] to-[#0D1527] border border-slate-800/80 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
      <Canvas shadows gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}>
        <PerspectiveCamera makeDefault position={[0, 4.2, 7.5]} fov={55} rotation={[-0.42, 0, 0]} />
        
        {/* Environmental Lighting */}
        <ambientLight intensity={0.65} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          color="#FFF7ED"
        />
        {/* Subtle Cyber Cyan and Saffron Ambient Points */}
        <pointLight position={[-4, 3, -4]} intensity={2.0} color="#00E5FF" distance={15} />
        <pointLight position={[4, 3, -6]} intensity={1.5} color="#FF6F00" distance={15} />

        {/* 3D Road Scene Content */}
        <RoadMesh />
        <PotholeHazard3D />
        <IndianVehicles />
      </Canvas>

      {/* Floating Header Badge */}
      <div className="absolute top-6 left-6 bg-slate-900/90 backdrop-blur-md border border-amber-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3">
        <div className="relative">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <div className="absolute inset-0 w-3 h-3 rounded-full bg-emerald-500 animate-ping opacity-75" />
        </div>
        <div>
          <div className="text-[11px] font-mono tracking-wider text-amber-400 font-semibold uppercase flex items-center gap-1.5">
            <Radio className="w-3 h-3 text-amber-400 animate-pulse" />
            {t('hero.scanningLabel')}
          </div>
          <div className="text-xs text-slate-300 font-mono">
            NH-44 Express Corridor • Hyderabad Smart Grid
          </div>
        </div>
      </div>

      {/* 3D / 2D Toggle Switch */}
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <button
          onClick={() => setForce2D(true)}
          className="bg-slate-900/80 hover:bg-slate-800 text-[11px] text-slate-300 hover:text-white font-mono px-3 py-1.5 rounded-xl border border-slate-700 backdrop-blur-md transition-all shadow-md"
          title="Switch to lightweight 2D Canvas"
        >
          2D Mode
        </button>
      </div>

      {/* Bottom Live Telemetry Strip */}
      <div className="absolute bottom-4 left-4 right-4 bg-slate-900/85 backdrop-blur-md border border-slate-800/90 px-4 py-2.5 rounded-2xl flex items-center justify-between text-xs font-mono text-slate-300">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-cyan-400">
            <Cpu className="w-4 h-4 text-cyan-400" />
            BhuRaksha-YOLOv8 Edge: 24.5ms
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:inline text-emerald-400">
            Precision: 94.2% • Recall: 92.8%
          </span>
        </div>
        <div className="flex items-center gap-2 text-amber-400">
          <Shield className="w-3.5 h-3.5" />
          <span className="text-[11px]">JeevaRaksha Grid Sync Active</span>
        </div>
      </div>
    </div>
  );
};
