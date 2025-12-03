import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { TreeState } from '../types';
import { COLORS, COUNTS } from '../constants';
import Foliage from './Foliage';
import Ornaments from './Ornaments';
import PineNeedles from './PineNeedles';
import TopStar from './TopStar';

interface ExperienceProps {
  treeState: TreeState;
}

const Experience: React.FC<ExperienceProps> = ({ treeState }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Slow rotation of the entire tree group
  useFrame((state, delta) => {
    if (groupRef.current && treeState === TreeState.TREE_SHAPE) {
      groupRef.current.rotation.y += delta * 0.8;
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 25]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 1.8}
        minDistance={10}
        maxDistance={40}
        dampingFactor={0.05}
      />

      {/* Lighting */}
      <ambientLight intensity={0.2} color="#001a0f" />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#FFD700" distance={50} decay={2} />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#3CB371" distance={50} decay={2} />
      <spotLight 
        position={[0, 20, 0]} 
        angle={0.5} 
        penumbra={1} 
        intensity={2} 
        color="#FFFFFF" 
        castShadow 
      />

      <Environment preset="city" />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* Main Object Group */}
      <group ref={groupRef}>
        
        {/* Geometric Pine Needles (Opaque - Render First) */}
        <PineNeedles state={treeState} count={COUNTS.needles} />

        {/* Golden Baubles */}
        <Ornaments 
          state={treeState} 
          count={COUNTS.baubles} 
          type="bauble" 
          colorTheme={COLORS.gold} 
        />
        
        {/* Red/Green Accent Baubles */}
        <Ornaments 
          state={treeState} 
          count={50} 
          type="bauble" 
          colorTheme={new THREE.Color("#8B0000")} // Deep Red
        />

        {/* Gift Boxes at the bottom */}
        <Ornaments 
          state={treeState} 
          count={COUNTS.gifts} 
          type="box" 
          colorTheme={COLORS.warmGold} 
        />

        {/* The Particle Tree (Transparent/Additive - Render Last) */}
        <Foliage state={treeState} />

        {/* Top Star */}
        <TopStar state={treeState} />
      </group>

      {/* Post Processing for Cinematic Feel */}
      <EffectComposer enableNormalPass={false}>
        <Bloom 
          luminanceThreshold={0.2} 
          luminanceSmoothing={0.9} 
          height={300} 
          intensity={1.5} 
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
};

export default Experience;