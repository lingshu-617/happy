import React from 'react';
import { TreeState } from '../types';

interface OverlayProps {
  currentState: TreeState;
  onToggle: () => void;
}

const Overlay: React.FC<OverlayProps> = ({ currentState, onToggle }) => {
  const isTree = currentState === TreeState.TREE_SHAPE;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-8 md:p-12 text-white">
      {/* Header */}
      <div className="flex flex-col items-start space-y-2 opacity-90">
        <h3 className="tracking-[0.15em] text-sm font-semibold text-[#FFD700] uppercase cn-serif-font">
          祝你圣诞节快乐
        </h3>
        <h1 className="serif-font text-5xl md:text-7xl text-white drop-shadow-lg">
          2025
        </h1>
        <p className="text-xs tracking-widest uppercase text-white/60 mt-1">
           from 617
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center justify-end pb-8 pointer-events-auto">
        <button
          onClick={onToggle}
          className="group relative px-8 py-4 bg-transparent border border-[#FFD700]/30 hover:border-[#FFD700] transition-all duration-500 rounded-sm overflow-hidden"
        >
          <div className={`absolute inset-0 bg-[#FFD700] transition-transform duration-500 ease-out origin-left ${isTree ? 'scale-x-0' : 'scale-x-100'} opacity-10`} />
          
          <span className="relative z-10 font-medium tracking-widest text-sm uppercase text-[#FFD700] group-hover:text-white transition-colors duration-300">
            {isTree ? 'Deconstruct' : 'Assemble'}
          </span>
        </button>
        
        <p className="mt-4 text-[10px] tracking-widest text-white/40 uppercase">
          Interactive WebGL Experience
        </p>
      </div>
    </div>
  );
};

export default Overlay;