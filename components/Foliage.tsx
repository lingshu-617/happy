import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { COUNTS, TREE_HEIGHT, TREE_RADIUS, getRandomSpherePoint, getTreePoint, COLORS } from '../constants';
import { TreeState } from '../types';

// Custom Shader Material
const FoliageMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uProgress: { value: 0 }, // 0 = Scatter, 1 = Tree
    uColorHigh: { value: new THREE.Color('#3CB371') },
    uColorLow: { value: COLORS.emerald },
    uColorGold: { value: COLORS.gold },
  },
  vertexShader: `
    uniform float uTime;
    uniform float uProgress;
    
    attribute vec3 aScatterPos;
    attribute vec3 aTreePos;
    attribute float aRandom;
    attribute float aSize;

    varying vec3 vColor;
    varying float vAlpha;

    // Easing function for smooth transition
    float easeInOutCubic(float x) {
      return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
    }

    void main() {
      float t = easeInOutCubic(uProgress);
      
      // Interpolate position
      vec3 pos = mix(aScatterPos, aTreePos, t);
      
      // Add "Breathing" and floating noise
      float noiseFreq = 2.0;
      float noiseAmp = 0.2 * (1.0 - t * 0.8); // Less noise when in tree shape
      
      pos.x += sin(uTime * noiseFreq + aRandom * 10.0) * noiseAmp;
      pos.y += cos(uTime * noiseFreq * 0.8 + aRandom * 20.0) * noiseAmp;
      pos.z += sin(uTime * noiseFreq * 0.5 + aRandom * 5.0) * noiseAmp;

      // Spin effect during transition
      if (t > 0.01 && t < 0.99) {
         float angle = (1.0 - t) * aRandom * 10.0;
         float s = sin(angle);
         float c = cos(angle);
         // Rotate around Y
         float nx = pos.x * c - pos.z * s;
         float nz = pos.x * s + pos.z * c;
         pos.x = nx;
         pos.z = nz;
      }

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      
      // Size attenuation
      gl_PointSize = aSize * (300.0 / -mvPosition.z);
      
      // Pass randomness to fragment
      vAlpha = 0.6 + 0.4 * sin(uTime * 2.0 + aRandom * 100.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColorHigh;
    uniform vec3 uColorLow;
    uniform vec3 uColorGold;
    
    varying float vAlpha;

    void main() {
      // Circular particle
      vec2 center = gl_PointCoord - 0.5;
      float dist = length(center);
      if (dist > 0.5) discard;

      // Soft glow gradient
      float strength = 1.0 - (dist * 2.0);
      strength = pow(strength, 1.5);

      // Mix colors based on strength for a "core" look
      vec3 color = mix(uColorLow, uColorHigh, strength);
      
      // Add gold sparkles randomly (handled by vAlpha pulsing)
      if (vAlpha > 0.9) {
        color = mix(color, uColorGold, 0.5);
      }

      gl_FragColor = vec4(color, strength * 0.9); // High transparency
    }
  `
};

interface FoliageProps {
  state: TreeState;
}

const Foliage: React.FC<FoliageProps> = ({ state }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  const particles = useMemo(() => {
    const count = COUNTS.foliage;
    const scatterPos = new Float32Array(count * 3);
    const treePos = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Scatter Position (Large Sphere)
      const sPos = getRandomSpherePoint(15);
      scatterPos[i * 3] = sPos[0];
      scatterPos[i * 3 + 1] = sPos[1] + 2; // Lift slightly
      scatterPos[i * 3 + 2] = sPos[2];

      // Tree Position (Cone)
      const tPos = getTreePoint(TREE_HEIGHT, TREE_RADIUS, -TREE_HEIGHT / 2 + 1);
      treePos[i * 3] = tPos[0];
      treePos[i * 3 + 1] = tPos[1];
      treePos[i * 3 + 2] = tPos[2];

      randoms[i] = Math.random();
      sizes[i] = Math.random() * 3 + 2; // Size variance
    }

    return { scatterPos, treePos, randoms, sizes };
  }, []);

  useFrame((stateObj, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = stateObj.clock.elapsedTime;
      
      const targetProgress = state === TreeState.TREE_SHAPE ? 1 : 0;
      // Smooth lerp for the uniform
      const current = shaderRef.current.uniforms.uProgress.value;
      const speed = 1.5;
      
      if (Math.abs(current - targetProgress) > 0.001) {
         shaderRef.current.uniforms.uProgress.value += (targetProgress - current) * delta * speed;
      } else {
        shaderRef.current.uniforms.uProgress.value = targetProgress;
      }
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position" // Initial usage, shader overrides
          count={particles.scatterPos.length / 3}
          array={particles.scatterPos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScatterPos"
          count={particles.scatterPos.length / 3}
          array={particles.scatterPos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTreePos"
          count={particles.treePos.length / 3}
          array={particles.treePos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={particles.randoms.length}
          array={particles.randoms}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={particles.sizes.length}
          array={particles.sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        args={[FoliageMaterial]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default Foliage;