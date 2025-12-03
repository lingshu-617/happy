import React, { useLayoutEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { DualPosition, TreeState, OrnamentType } from '../types';
import { getRandomSpherePoint, getTreePoint, TREE_HEIGHT, TREE_RADIUS, COLORS } from '../constants';

interface OrnamentsProps {
  state: TreeState;
  count: number;
  type: OrnamentType;
  colorTheme: THREE.Color;
}

const Ornaments: React.FC<OrnamentsProps> = ({ state, count, type, colorTheme }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Data generation
  const instances = useMemo(() => {
    const data: DualPosition[] = [];
    for (let i = 0; i < count; i++) {
      const scatter = getRandomSpherePoint(12);
      // Box ornaments are generally lower on the tree, baubles everywhere
      const yOffset = type === 'box' ? -TREE_HEIGHT/2 + Math.random() * (TREE_HEIGHT * 0.4) : -TREE_HEIGHT/2 + 0.5;
      const h = type === 'box' ? TREE_HEIGHT * 0.4 : TREE_HEIGHT;
      const r = type === 'box' ? TREE_RADIUS * 1.2 : TREE_RADIUS * 0.9;
      
      const tree = getTreePoint(h, r, yOffset);
      
      // Push boxes slightly out to sit "under" tree or at base
      if (type === 'box') {
        tree[1] = -TREE_HEIGHT/2 + Math.random(); // Near floor
      }

      data.push({
        scatter: [scatter[0], scatter[1] + 5, scatter[2]], // Scatter higher up
        tree: [tree[0], tree[1], tree[2]],
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        scale: Math.random() * 0.5 + 0.5,
      });
    }
    return data;
  }, [count, type]);

  // Temp object for matrix calculation to avoid GC
  const tempObject = useMemo(() => new THREE.Object3D(), []);
  const progress = useRef(0);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    const target = state === TreeState.TREE_SHAPE ? 1 : 0;
    // Damping logic for smooth transition
    progress.current = THREE.MathUtils.damp(progress.current, target, 2.5, delta);

    const t = progress.current;
    
    // Non-linear ease for visual flair
    const easeT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; 

    instances.forEach((data, i) => {
      // Lerp Position
      const x = THREE.MathUtils.lerp(data.scatter[0], data.tree[0], easeT);
      const y = THREE.MathUtils.lerp(data.scatter[1], data.tree[1], easeT);
      const z = THREE.MathUtils.lerp(data.scatter[2], data.tree[2], easeT);

      // Add a little floating rotation
      tempObject.position.set(x, y, z);
      
      // Rotate differently based on state
      const spinSpeed = (1 - easeT) * 0.5; // Spin faster when scattered
      tempObject.rotation.x = data.rotation[0] + (state === 'SCATTERED' ? _.clock.elapsedTime * spinSpeed : data.rotation[0]);
      tempObject.rotation.y = data.rotation[1] + _.clock.elapsedTime * 0.2;
      tempObject.rotation.z = data.rotation[2];

      // Scale up when assembling
      const scaleMult = type === 'box' ? 0.6 : 0.25;
      tempObject.scale.setScalar(data.scale * scaleMult * (0.5 + 0.5 * easeT));

      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      {type === 'box' ? (
        <boxGeometry args={[1, 1, 1]} />
      ) : (
        <sphereGeometry args={[1, 32, 32]} />
      )}
      <meshStandardMaterial
        color={colorTheme}
        roughness={type === 'box' ? 0.2 : 0.05}
        metalness={type === 'box' ? 0.1 : 0.9}
        emissive={colorTheme}
        emissiveIntensity={0.2}
      />
    </instancedMesh>
  );
};

export default Ornaments;