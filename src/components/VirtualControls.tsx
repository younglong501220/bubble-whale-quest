import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Sparkles, Pause, Play, RotateCcw } from 'lucide-react';

interface VirtualControlsProps {
  onActionStart: (action: 'left' | 'right' | 'jump' | 'shoot') => void;
  onActionEnd: (action: 'left' | 'right' | 'jump' | 'shoot') => void;
  onPauseToggle: () => void;
  onRestart: () => void;
  isPaused: boolean;
  gameOver: boolean;
}

export const VirtualControls: React.FC<VirtualControlsProps> = ({
  onActionStart,
  onActionEnd,
  onPauseToggle,
  onRestart,
  isPaused,
  gameOver
}) => {
  const bindButton = (action: 'left' | 'right' | 'jump' | 'shoot') => {
    return {
      onPointerDown: (e: React.PointerEvent) => {
        e.preventDefault();
        onActionStart(action);
      },
      onPointerUp: (e: React.PointerEvent) => {
        e.preventDefault();
        onActionEnd(action);
      },
      onPointerLeave: (e: React.PointerEvent) => {
        e.preventDefault();
        onActionEnd(action);
      },
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    };
  };

  return (
    <div id="virtual-controls" className="w-full max-w-[640px] px-2 py-3 select-none touch-none">
      {/* Quick utility bar for touch */}
      <div data-lf="hide" className="flex justify-between items-center mb-2 px-1 text-xs text-neutral-400">
        <span className="font-arcade text-[10px] text-emerald-400 tracking-wider">TOUCH CONTROLS</span>
        <div className="flex gap-2">
          <button
            id="touch-pause-btn"
            onClick={onPauseToggle}
            className="flex items-center gap-1 px-3 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 text-[11px] font-arcade transition active:scale-95"
          >
            {isPaused ? <Play size={12} className="text-emerald-400" /> : <Pause size={12} className="text-yellow-400" />}
            {isPaused ? 'RESUME' : 'PAUSE'}
          </button>
          {gameOver && (
            <button
              id="touch-restart-btn"
              onClick={onRestart}
              className="flex items-center gap-1 px-3 py-1 rounded bg-rose-900/80 hover:bg-rose-800 text-rose-200 border border-rose-700 text-[11px] font-arcade transition active:scale-95 animate-pulse"
            >
              <RotateCcw size={12} />
              RESTART
            </button>
          )}
        </div>
      </div>

      {/* Main D-pad & Action Buttons */}
      <div data-lf="controls" className="flex justify-between items-center gap-4 bg-neutral-900/90 p-3 rounded-2xl border-2 border-neutral-800 shadow-xl backdrop-blur-sm">
        {/* D-Pad (Left, Right) */}
        <div className="flex items-center gap-3">
          <button
            id="touch-btn-left"
            {...bindButton('left')}
            className="w-14 h-14 rounded-xl bg-neutral-800 active:bg-emerald-600 active:text-white border-2 border-neutral-700 text-neutral-200 flex items-center justify-center shadow-lg transition-transform active:scale-90"
            aria-label="Move Left"
          >
            <ArrowLeft size={28} />
          </button>
          <button
            id="touch-btn-right"
            {...bindButton('right')}
            className="w-14 h-14 rounded-xl bg-neutral-800 active:bg-emerald-600 active:text-white border-2 border-neutral-700 text-neutral-200 flex items-center justify-center shadow-lg transition-transform active:scale-90"
            aria-label="Move Right"
          >
            <ArrowRight size={28} />
          </button>
        </div>

        {/* Action Buttons (Bubble Shoot & Jump) */}
        <div className="flex items-center gap-3">
          {/* Shoot Bubble */}
          <button
            id="touch-btn-shoot"
            {...bindButton('shoot')}
            className="w-14 h-14 rounded-full bg-cyan-600 active:bg-cyan-400 text-white border-2 border-cyan-400/80 flex flex-col items-center justify-center shadow-lg shadow-cyan-900/30 transition-transform active:scale-90"
            aria-label="Shoot Bubble"
          >
            <Sparkles size={20} />
            <span className="text-[8px] font-arcade mt-0.5 font-bold">BUBBLE</span>
          </button>

          {/* Jump */}
          <button
            id="touch-btn-jump"
            {...bindButton('jump')}
            className="w-14 h-14 rounded-full bg-emerald-600 active:bg-emerald-400 text-white border-2 border-emerald-400/80 flex flex-col items-center justify-center shadow-lg shadow-emerald-900/30 transition-transform active:scale-90"
            aria-label="Jump"
          >
            <ArrowUp size={22} />
            <span className="text-[8px] font-arcade mt-0.5 font-bold">JUMP</span>
          </button>
        </div>
      </div>
    </div>
  );
};
