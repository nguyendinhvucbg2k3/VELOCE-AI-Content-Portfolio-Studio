import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { AgentTaskItem } from './types';

interface ChibiBotProps {
  position: [number, number, number];
  color: string;
  frame: number;
  phaseOffset: number;
  isSleepy: boolean;
  isCelebrating: boolean;
}

const ChibiAgentBot: React.FC<ChibiBotProps> = ({
  position,
  color,
  frame,
  phaseOffset,
  isSleepy,
  isCelebrating,
}) => {
  const t = frame * 0.14 + phaseOffset;
  const bounceY = isCelebrating
    ? Math.abs(Math.sin(frame * 0.28 + phaseOffset)) * 0.52
    : isSleepy
    ? Math.sin(frame * 0.06) * 0.03
    : Math.abs(Math.sin(t)) * 0.14;

  const tiltZ = isSleepy ? 0.22 + Math.sin(frame * 0.08) * 0.06 : Math.sin(t * 0.6) * 0.05;
  const rotY = isCelebrating ? Math.sin(frame * 0.2 + phaseOffset) * 0.35 : 0.35;

  return (
    <group position={[position[0], position[1] + bounceY, position[2]]} rotation={[0, rotY, tiltZ]}>
      {/* Desk / cute pastel workstation in front */}
      <mesh position={[0, -0.35, 0.55]} castShadow receiveShadow>
        <boxGeometry args={[0.76, 0.32, 0.42]} />
        <meshStandardMaterial color="#FFF7ED" roughness={0.55} />
      </mesh>
      {/* Mini glowing monitor */}
      <mesh position={[0, -0.05, 0.55]} castShadow>
        <boxGeometry args={[0.48, 0.32, 0.07]} />
        <meshStandardMaterial color="#1E293B" roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.05, 0.51]}>
        <planeGeometry args={[0.4, 0.24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>

      {/* Cute rounded clay body */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.32, 0.28, 12, 24]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.05} />
      </mesh>

      {/* Big chibi clay head */}
      <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.42, 28, 28]} />
        <meshStandardMaterial color="#FFFDF9" roughness={0.38} metalness={0.02} />
      </mesh>

      {/* Pastel helmet / hood */}
      <mesh position={[0, 0.66, -0.03]} castShadow>
        <sphereGeometry args={[0.435, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>

      {/* Cute cat-ear antennas */}
      <mesh position={[-0.26, 1.0, -0.02]} rotation={[0, 0, 0.25]} castShadow>
        <coneGeometry args={[0.13, 0.24, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh position={[0.26, 1.0, -0.02]} rotation={[0, 0, -0.25]} castShadow>
        <coneGeometry args={[0.13, 0.24, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>

      {/* Glossy chibi eyes */}
      <mesh position={[-0.14, 0.56, 0.37]}>
        <sphereGeometry args={[isSleepy ? 0.032 : 0.062, 16, 16]} />
        <meshStandardMaterial color="#0F172A" roughness={0.15} />
      </mesh>
      <mesh position={[0.14, 0.56, 0.37]}>
        <sphereGeometry args={[isSleepy ? 0.032 : 0.062, 16, 16]} />
        <meshStandardMaterial color="#0F172A" roughness={0.15} />
      </mesh>
      {/* Eye catchlights */}
      {!isSleepy && (
        <>
          <mesh position={[-0.12, 0.585, 0.42]}>
            <sphereGeometry args={[0.02, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.16, 0.585, 0.42]}>
            <sphereGeometry args={[0.02, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </>
      )}

      {/* Rosy pastel cheeks */}
      <mesh position={[-0.24, 0.48, 0.33]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#FDA4AF" roughness={0.6} />
      </mesh>
      <mesh position={[0.24, 0.48, 0.33]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#FDA4AF" roughness={0.6} />
      </mesh>

      {/* Little clay arms */}
      <mesh position={[-0.36, 0.08, 0.14]} rotation={[0.4, 0, 0.3]} castShadow>
        <capsuleGeometry args={[0.085, 0.16, 8, 12]} />
        <meshStandardMaterial color={color} roughness={0.42} />
      </mesh>
      <mesh position={[0.36, 0.08, 0.14]} rotation={[0.4, 0, -0.3]} castShadow>
        <capsuleGeometry args={[0.085, 0.16, 8, 12]} />
        <meshStandardMaterial color={color} roughness={0.42} />
      </mesh>
    </group>
  );
};

interface BossProps {
  frame: number;
  isBooping: boolean;
  isCelebrating: boolean;
}

const VeloceChibiBoss: React.FC<BossProps> = ({ frame, isBooping, isCelebrating }) => {
  const bounce = isCelebrating
    ? Math.abs(Math.sin(frame * 0.25)) * 0.35
    : Math.sin(frame * 0.1) * 0.06;
  const wandRot = isBooping ? -0.9 + Math.sin(frame * 0.7) * 0.55 : -0.2 + Math.sin(frame * 0.12) * 0.12;

  return (
    <group position={[1.35, 0.52 + bounce, -1.35]} rotation={[0, -0.55, 0]}>
      {/* Cozy boss podium */}
      <mesh position={[0, -0.52, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.68, 0.74, 0.22, 28]} />
        <meshStandardMaterial color="#FDE68A" roughness={0.5} />
      </mesh>

      {/* Boss body (VELOCE Blue hoodie) */}
      <mesh position={[0, 0.04, 0]} castShadow>
        <capsuleGeometry args={[0.35, 0.32, 12, 24]} />
        <meshStandardMaterial color="#1E96FC" roughness={0.42} />
      </mesh>

      {/* Boss chibi head */}
      <mesh position={[0, 0.64, 0]} castShadow>
        <sphereGeometry args={[0.46, 28, 28]} />
        <meshStandardMaterial color="#FFE4C9" roughness={0.42} />
      </mesh>

      {/* VELOCE Blue cap */}
      <mesh position={[0, 0.76, -0.02]} castShadow>
        <sphereGeometry args={[0.47, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshStandardMaterial color="#0066D6" roughness={0.38} />
      </mesh>
      {/* Cap visor */}
      <mesh position={[0, 0.75, 0.36]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.52, 0.07, 0.32]} />
        <meshStandardMaterial color="#1E96FC" roughness={0.35} />
      </mesh>

      {/* Eyes & rosy cheeks */}
      <mesh position={[-0.15, 0.62, 0.4]}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshStandardMaterial color="#0F172A" roughness={0.15} />
      </mesh>
      <mesh position={[0.15, 0.62, 0.4]}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshStandardMaterial color="#0F172A" roughness={0.15} />
      </mesh>
      <mesh position={[-0.25, 0.53, 0.36]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#FB7185" roughness={0.6} />
      </mesh>
      <mesh position={[0.25, 0.53, 0.36]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#FB7185" roughness={0.6} />
      </mesh>

      {/* Cute golden star-wand (replaces harsh whip) */}
      <group position={[0.42, 0.16, 0.16]} rotation={[wandRot, 0, -0.25]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.04, 0.85, 12]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.82, 0]} castShadow>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color="#FDE047" emissive="#FACC15" emissiveIntensity={0.45} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
};

interface StageProps {
  agents: AgentTaskItem[];
  isBooping: boolean;
  isCelebrating: boolean;
  sleepyAgentId?: string;
}

export const Cute3DStage: React.FC<StageProps> = ({
  agents,
  isBooping,
  isCelebrating,
  sleepyAgentId,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const introScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90, mass: 0.9 },
  });

  const agentPositions: [number, number, number][] = [
    [-1.65, 0.35, -0.55], // Hook
    [-0.65, 0.35, 0.45],  // Edit
    [0.15, 0.35, 1.35],   // Kaizen
    [1.05, 0.35, 0.55],   // Kịch bản
    [1.65, 0.35, -0.25],  // Chủ đề
  ];

  const orderedIds: AgentTaskItem['id'][] = ['hook', 'edit', 'kaizen', 'script', 'topic'];
  const orderedAgents = orderedIds.map(
    (id) => agents.find((a) => a.id === id) || agents[0]
  );

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      camera={{ position: [9.0, 8.6, 9.4], fov: 35 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      {/* Warm Pastel Studio Lighting */}
      <ambientLight intensity={0.95} color="#FFF8F0" />
      <hemisphereLight args={['#E0F2FE', '#FDE68A', 0.65]} />
      <directionalLight
        position={[6, 12, 8]}
        intensity={1.15}
        color="#FFFBEB"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-5, 4, 4]} intensity={0.45} color="#93C5FD" />

      <group scale={0.78 + introScale * 0.22} position={[0, -0.95, 0]}>
        {/* Cozy Rounded Isometric Studio Base */}
        <mesh position={[0, -0.32, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.4, 0.55, 5.4]} />
          <meshStandardMaterial color="#FDEBD0" roughness={0.62} />
        </mesh>
        {/* Top pastel cream floor */}
        <mesh position={[0, -0.02, 0]} receiveShadow>
          <boxGeometry args={[5.15, 0.08, 5.15]} />
          <meshStandardMaterial color="#FFF9F2" roughness={0.55} />
        </mesh>
        {/* VELOCE soft sky-blue carpet */}
        <mesh position={[0, 0.03, 0.3]} receiveShadow>
          <boxGeometry args={[3.8, 0.03, 3.2]} />
          <meshStandardMaterial color="#DBEAFE" roughness={0.8} />
        </mesh>

        {/* Cute Warehouse Crates (KHO VIDEO) */}
        <group position={[-0.75, 0.35, -1.65]}>
          <mesh position={[0, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.68, 0.82]} />
            <meshStandardMaterial color="#FDBA74" roughness={0.55} />
          </mesh>
          <mesh position={[0.78, -0.08, 0.1]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.52, 0.62]} />
            <meshStandardMaterial color="#93C5FD" roughness={0.5} />
          </mesh>
          <mesh position={[-0.1, 0.58, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.64, 0.48, 0.64]} />
            <meshStandardMaterial color="#F9A8D4" roughness={0.5} />
          </mesh>
        </group>

        {/* Cute Potted Plant */}
        <group position={[-2.1, 0.2, 1.85]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.18, 0.36, 16]} />
            <meshStandardMaterial color="#FB923C" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.46, 0]} castShadow>
            <sphereGeometry args={[0.32, 18, 18]} />
            <meshStandardMaterial color="#4ADE80" roughness={0.55} />
          </mesh>
          <mesh position={[0.18, 0.62, 0.08]} castShadow>
            <sphereGeometry args={[0.2, 14, 14]} />
            <meshStandardMaterial color="#86EFAC" roughness={0.55} />
          </mesh>
        </group>

        {/* 5 Cute Chibi AI Agents */}
        {orderedAgents.map((agent, idx) => (
          <ChibiAgentBot
            key={agent.id}
            position={agentPositions[idx]}
            color={agent.color}
            frame={frame}
            phaseOffset={idx * 1.15}
            isSleepy={agent.id === sleepyAgentId}
            isCelebrating={isCelebrating}
          />
        ))}

        {/* Sếp VELOCE */}
        <VeloceChibiBoss
          frame={frame}
          isBooping={isBooping}
          isCelebrating={isCelebrating}
        />

        {/* Celebratory floating 3D pastel stars in Act 4 */}
        {isCelebrating &&
          [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const angle = (i / 8) * Math.PI * 2 + frame * 0.05;
            const radius = 2.1 + Math.sin(frame * 0.1 + i) * 0.3;
            const y = 1.6 + ((frame * 0.04 + i * 0.4) % 1.8);
            const colors = ['#1E96FC', '#FF8FAB', '#FFD166', '#5EEAD4', '#C084FC'];
            return (
              <mesh
                key={i}
                position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]}
                rotation={[frame * 0.08, frame * 0.1, 0]}
              >
                <octahedronGeometry args={[0.14, 0]} />
                <meshStandardMaterial
                  color={colors[i % colors.length]}
                  emissive={colors[i % colors.length]}
                  emissiveIntensity={0.4}
                />
              </mesh>
            );
          })}
      </group>
    </ThreeCanvas>
  );
};
