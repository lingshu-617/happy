import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState } from '../types';
import { TREE_HEIGHT, COLORS } from '../constants';

interface TopStarProps {
  state: TreeState;
}

const TopStar: React.FC<TopStarProps> = ({ state }) => {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((stateObj, delta) => {
    if (!meshRef.current) return;

    // Transition Logic
    const targetScale = state === TreeState.TREE_SHAPE ? 1 : 0.001;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 3);

    // Rotation
    meshRef.current.rotation.y += delta * 0.5;
    meshRef.current.rotation.z = Math.sin(stateObj.clock.elapsedTime) * 0.1;
  });

  return (
    <group ref={meshRef} position={[0, TREE_HEIGHT / 2 + 0.5, 0]}>
      {/* Core Star */}
      <mesh>
        <icosahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial 
          color={COLORS.gold} 
          emissive={COLORS.gold} 
          emissiveIntensity={2} 
          roughness={0.1}
          metalness={1}
        />
      </mesh>

      {/* Outer Glow Halo */}
      <mesh scale={[1.5, 1.5, 1.5]}>
        <icosahedronGeometry args={[0.6, 0]} />
        <meshBasicMaterial 
          color={COLORS.warmGold} 
          transparent 
          opacity={0.3} 
          wireframe
        />
      </mesh>
      
      {/* Light Source */}
      <pointLight intensity={3} color="#FFD700" distance={15} decay={2} />
    </group>
  );
};

export default TopStar;