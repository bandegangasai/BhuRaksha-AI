import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import {
  Layers,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Info,
  Maximize2,
  RefreshCw,
  Eye
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface DefectMarker3DProps {
  id: string;
  position: [number, number, number];
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  confidence: number;
  depthCm: number;
  areaSqm: number;
  status: string;
  isSelected: boolean;
  onSelect: () => void;
}

const DefectMarker3D: React.FC<DefectMarker3DProps> = ({
  id,
  position,
  title,
  severity,
  confidence,
  depthCm,
  areaSqm,
  status,
  isSelected,
  onSelect,
}) => {
  const pinRef = useRef<THREE.Group | null>(null);

  useFrame(({ clock }) => {
    if (pinRef.current) {
      pinRef.current.position.y = position[1] + 0.4 + Math.sin(clock.getElapsedTime() * 3 + position[0]) * 0.12;
    }
  });

  const colorMap = {
    CRITICAL: '#DC2626',
    HIGH: '#F97316',
    MODERATE: '#FBBF24',
    LOW: '#10B981',
  };
  const color = colorMap[severity] || '#F97316';

  return (
    <group position={position}>
      {/* 3D Crater Indentation on Road Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.9, 24]} />
        <meshStandardMaterial color="#0B0F19" roughness={0.9} />
      </mesh>

      {/* Pulsing Base Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[0.95, 1.15, 24]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} />
      </mesh>

      {/* Floating 3D Pin Marker */}
      <group ref={pinRef} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
        {/* Pin Cone */}
        <mesh rotation={[Math.PI, 0, 0]} position={[0, 0.4, 0]}>
          <coneGeometry args={[0.3, 0.7, 16]} />
          <meshStandardMaterial color={color} roughness={0.3} metalness={0.4} />
        </mesh>
        {/* Pin Sphere Head */}
        <mesh position={[0, 0.8, 0]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
        </mesh>

        {/* Small Tag on Hover/Select */}
        {isSelected && (
          <Html position={[0, 1.4, 0]} center distanceFactor={12}>
            <div className="bg-slate-950/95 backdrop-blur-md border border-amber-500/80 px-3 py-1.5 rounded-lg shadow-2xl text-[11px] font-mono text-white whitespace-nowrap pointer-events-none">
              <span className="font-bold text-amber-400">{id}</span> • {severity}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

// Twin Road Pavement Segment Mesh with Subsurface Layers
const TwinRoadMesh: React.FC<{ showWireframe: boolean; showLidar: boolean }> = ({
  showWireframe,
  showLidar,
}) => {
  return (
    <group>
      {/* Asphalt Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 36, 32, 64]} />
        <meshStandardMaterial
          color="#1E293B"
          wireframe={showWireframe}
          roughness={0.8}
        />
      </mesh>

      {/* Subsurface Base Layer (Aggregate / Soil Cross-section) */}
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[12, 0.7, 36]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>

      {/* Road Markings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[0.35, 34]} />
        <meshBasicMaterial color="#FBBF24" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.2, 0.015, 0]}>
        <planeGeometry args={[0.2, 34]} />
        <meshBasicMaterial color="#94A3B8" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.2, 0.015, 0]}>
        <planeGeometry args={[0.2, 34]} />
        <meshBasicMaterial color="#94A3B8" />
      </mesh>

      {/* Optional LiDAR Elevation Contour Grid */}
      {showLidar && (
        <gridHelper
          args={[36, 36, '#00E5FF', '#1E3A8A']}
          position={[0, 0.05, 0]}
        />
      )}
    </group>
  );
};

export const RoadDigitalTwin3D: React.FC = () => {
  const { t } = useLanguage();
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [lidar, setLidar] = useState<boolean>(true);
  const [selectedDefectId, setSelectedDefectId] = useState<string>('BR-01');

  const sampleHazards = [
    {
      id: 'BR-01',
      position: [-2.2, 0, -6] as [number, number, number],
      title: 'Severe Pothole Cluster',
      severity: 'CRITICAL' as const,
      confidence: 0.962,
      depthCm: 11.2,
      areaSqm: 0.34,
      status: 'under_repair',
      road: 'NH-44 Hyderabad Express KM 14.2',
      pciImpact: -18.5,
      motorcycleRisk: 9.8,
    },
    {
      id: 'BR-02',
      position: [1.8, 0, 2] as [number, number, number],
      title: 'Structural Alligator Cracking',
      severity: 'HIGH' as const,
      confidence: 0.915,
      depthCm: 3.2,
      areaSqm: 0.78,
      status: 'assigned',
      road: 'NH-44 Hyderabad Express KM 14.8',
      pciImpact: -9.0,
      motorcycleRisk: 6.5,
    },
    {
      id: 'BR-03',
      position: [-1.2, 0, 8] as [number, number, number],
      title: 'Submerged Water Damage',
      severity: 'CRITICAL' as const,
      confidence: 0.948,
      depthCm: 14.0,
      areaSqm: 0.45,
      status: 'detected',
      road: 'NH-44 Hyderabad Express KM 15.1',
      pciImpact: -22.0,
      motorcycleRisk: 9.9,
    },
  ];

  const currentDefect = sampleHazards.find((h) => h.id === selectedDefectId) || sampleHazards[0];

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-xl">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-amber-500 font-mono text-xs uppercase tracking-wider font-semibold">
            <Activity className="w-4 h-4" />
            {t('digitalTwin.title')}
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">
            NH-44 Pavement Digital Twin & 3D Distress Model
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            {t('digitalTwin.subtitle')}
          </p>
        </div>

        {/* 3D View Layer Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWireframe(!wireframe)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition-all ${
              wireframe
                ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {t('digitalTwin.toggleMesh')}
          </button>
          <button
            onClick={() => setLidar(!lidar)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition-all ${
              lidar
                ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {t('digitalTwin.toggleLidar')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 3D WebGL Canvas Viewport */}
        <div className="lg:col-span-2 relative h-[420px] lg:h-[500px] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner">
          <Canvas shadows>
            <PerspectiveCamera makeDefault position={[8, 12, 16]} fov={45} />
            <OrbitControls
              enableDamping
              dampingFactor={0.05}
              maxPolarAngle={Math.PI / 2.1}
              minDistance={6}
              maxDistance={32}
            />

            <ambientLight intensity={0.7} />
            <directionalLight position={[10, 20, 10]} intensity={1.4} castShadow />
            <pointLight position={[0, 4, 0]} intensity={1.2} color="#00E5FF" />

            <TwinRoadMesh showWireframe={wireframe} showLidar={lidar} />

            {sampleHazards.map((hazard) => (
              <DefectMarker3D
                key={hazard.id}
                id={hazard.id}
                position={hazard.position}
                title={hazard.title}
                severity={hazard.severity}
                confidence={hazard.confidence}
                depthCm={hazard.depthCm}
                areaSqm={hazard.areaSqm}
                status={hazard.status}
                isSelected={selectedDefectId === hazard.id}
                onSelect={() => setSelectedDefectId(hazard.id)}
              />
            ))}
          </Canvas>

          {/* Interactive Navigation Hint */}
          <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-400">
            {t('digitalTwin.instruction')}
          </div>
        </div>

        {/* Selected Defect Inspector Panel */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <span className="text-xs font-mono text-slate-400 uppercase">
                {t('digitalTwin.markerInfo')}
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                  currentDefect.severity === 'CRITICAL'
                    ? 'bg-red-500/20 text-red-400 border-red-500/40'
                    : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                }`}
              >
                {currentDefect.severity}
              </span>
            </div>

            <h3 className="text-lg font-bold text-white mb-1">{currentDefect.title}</h3>
            <p className="text-xs font-mono text-slate-400 mb-4">{currentDefect.road}</p>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">{t('digitalTwin.defectId')}</span>
                <span className="text-amber-400 font-bold">{currentDefect.id}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">AI Confidence</span>
                <span className="text-emerald-400 font-bold">
                  {(currentDefect.confidence * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Estimated Depth</span>
                <span className="text-white font-bold">{currentDefect.depthCm} cm</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Surface Area</span>
                <span className="text-cyan-400 font-bold">{currentDefect.areaSqm} m²</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">2-Wheeler Hazard</span>
                <span className="text-red-400 font-bold">{currentDefect.motorcycleRisk} / 10</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Pavement Health Impact</span>
                <span className="text-amber-400 font-bold">{currentDefect.pciImpact} pts</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-slate-400">Workflow Status</span>
                <span className="text-blue-400 font-bold uppercase">{currentDefect.status}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="text-[10px] text-slate-500 font-mono">
              Future-ready: Supports mobile LiDAR point clouds, 3D photogrammetry, and drone GSD imagery.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
