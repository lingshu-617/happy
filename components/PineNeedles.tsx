import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState } from '../types';
import { getRandomSpherePoint, getTreePoint, TREE_HEIGHT, TREE_RADIUS, COLORS } from '../constants';

interface PineNeedlesProps {
  state: TreeState;
  count: number;
}

const PineNeedles: React.FC<PineNeedlesProps> = ({ state, count }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const progress = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Precompute instance data
  const instances = useMemo(() => {
    return new Array(count).fill(0).map(() => {
      // Tree Shape Position
      const treePosRaw = getTreePoint(TREE_HEIGHT, TREE_RADIUS, -TREE_HEIGHT / 2);
      const treePos = new THREE.Vector3(...treePosRaw);
      
      // Calculate rotation to point "out and down" like heavy branches
      const centerVec = new THREE.Vector3(0, treePos.y, 0);
      const dir = new THREE.Vector3().subVectors(treePos, centerVec).normalize();
      dir.y -= 0.3; // Bias downwards for a "heavy branch" look
      dir.normalize();
      
      const treeQ = new THREE.Quaternion();
      // Tetrahedron default tip points +Y? We align +Y to our dir
      treeQ.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

      // Random Scatter Position & Rotation
      const scatterRaw = getRandomSpherePoint(12);
      const scatterPos = new THREE.Vector3(scatterRaw[0], scatterRaw[1] + 5, scatterRaw[2]);
      const scatterQ = new THREE.Quaternion().random();

      return {
        tree: treePos,
        scatter: scatterPos,
        treeRot: treeQ,
        scatterRot: scatterQ,
        scale: Math.random() * 0.8 + 0.6,
        randomPhase: Math.random() * Math.PI * 2
      };
    });
  }, [count]);

  useFrame((stateObj, delta) => {
    if (!meshRef.current) return;
    
    // Smooth transition logic
    const target = state === TreeState.TREE_SHAPE ? 1 : 0;
    progress.current = THREE.MathUtils.damp(progress.current, target, 2.5, delta);
    const t = progress.current;
    
    // Non-linear easing
    const easeT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

    instances.forEach((data, i) => {
      // Interpolate Position
      dummy.position.lerpVectors(data.scatter, data.tree, easeT);
      
      // Interpolate Rotation (Slerp)
      dummy.quaternion.slerpQuaternions(data.scatterRot, data.treeRot, easeT);
      
      // Add subtle idle animation (wind effect)
      if (t > 0.8) {
         const wind = Math.sin(stateObj.clock.elapsedTime * 1.5 + data.randomPhase) * 0.03;
         dummy.rotation.x += wind;
         dummy.rotation.z += wind * 0.5;
      } else if (t < 0.2) {
         // Float rotation when scattered
         dummy.rotation.x += delta * 0.2;
         dummy.rotation.y += delta * 0.1;
      }

      // Scale transition (smaller when scattered)
      const currentScale = data.scale * (0.6 + 0.4 * easeT);
      dummy.scale.setScalar(currentScale);
      
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      {/* Tetrahedron creates a fuller, clumpier leaf look compared to Cone */}
      <tetrahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial 
        color={COLORS.emerald} 
        roughness={0.6} 
        metalness={0.1}
        flatShading={true}
      />
    </instancedMesh>
  );
};

export default PineNeedles;