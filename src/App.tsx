/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Volume2, VolumeX, Pause, Play, RotateCcw, Monitor, Trophy, Heart } from 'lucide-react';
import { BubbleWhaleGame } from './components/BubbleWhaleGame';
import { VirtualControls } from './components/VirtualControls';
import { toggleMute, getMuted, startBgm } from './audio';

export default function App() {
  const [score, setScore] = useState<number>(0);
  const [round, setRound] = useState<number>(1);
  const [lives, setLives] = useState<number>(3);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = (localStorage.getItem('bubble_whale_high_score') ?? localStorage.getItem('bubble_bobble_high_score'));
    return saved ? parseInt(saved, 10) || 0 : 0;
  });
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isCrtEnabled, setIsCrtEnabled] = useState<boolean>(true);

  // Virtual Controls State
  const [virtualActions, setVirtualActions] = useState<{
    left: boolean;
    right: boolean;
    jump: boolean;
    shoot: boolean;
  }>({
    left: false,
    right: false,
    jump: false,
    shoot: false,
  });

  // Save High Score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('bubble_whale_high_score', score.toString());
    }
  }, [score, highScore]);

  // Audio mute toggle handler
  const handleToggleMute = () => {
    const muted = toggleMute();
    setIsMuted(muted);
  };

  // Start BGM upon first user interaction
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!getMuted()) {
        startBgm();
      }
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('pointerdown', handleFirstInteraction);
    };

    window.addEventListener('keydown', handleFirstInteraction);
    window.addEventListener('pointerdown', handleFirstInteraction);
    return () => {
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('pointerdown', handleFirstInteraction);
    };
  }, []);

  // Action start/end from touch controls
  const handleActionStart = useCallback((action: 'left' | 'right' | 'jump' | 'shoot') => {
    setVirtualActions((prev) => ({ ...prev, [action]: true }));
  }, []);

  const handleActionEnd = useCallback((action: 'left' | 'right' | 'jump' | 'shoot') => {
    setVirtualActions((prev) => ({ ...prev, [action]: false }));
  }, []);

  const handleRestart = () => {
    setScore(0);
    setRound(1);
    setLives(3);
    setGameOver(false);
    setIsPaused(false);
  };

  return (
    <div className="min-h-screen bg-[#07080e] text-white flex flex-col items-center justify-start py-6 px-3">
      {/* Title & Arcade Header */}
      <div className="text-center mb-4">
        <h1 className="text-xl sm:text-2xl font-arcade text-emerald-400 tracking-wider drop-shadow-[0_0_12px_rgba(52,211,153,0.8)]">
          BUBBLE WHALE
        </h1>
        <p className="text-[10px] sm:text-xs font-retro text-neutral-400 mt-1 tracking-widest">
          RETRO ARCADE · 泡泡小鯨大冒險
        </p>
      </div>

      {/* Main Arcade Frame */}
      <div className="w-full max-w-[660px] flex flex-col items-center">
        {/* 手機上：分數列、工具列、遊戲畫面、觸控按鈕一起縮放到一屏內 */}
        <div data-fit="block" className="w-full flex flex-col items-center">
        {/* Top Status Bar (Score, Round, Lives, High Score) */}
        <div data-lf="keep" className="w-full bg-[#181a26] border-2 border-neutral-700 rounded-t-xl px-4 py-2.5 flex items-center justify-between shadow-lg text-[11px] sm:text-[13px] font-arcade">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
            <div>
              <span className="text-neutral-400 text-[9px] block sm:inline mr-1">1UP:</span>
              <span className="text-yellow-400 font-bold">{score}</span>
            </div>
            <div className="flex items-center gap-1 text-cyan-400">
              <Trophy size={13} className="text-amber-400" />
              <span className="text-neutral-400 text-[9px] mr-0.5">HI:</span>
              <span>{highScore}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
            <div>
              <span className="text-neutral-400 text-[9px] mr-1">ROUND:</span>
              <span className="text-emerald-400">{round}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-neutral-400 text-[9px] mr-0.5">LIVES:</span>
              <div className="flex items-center text-rose-500">
                {Array.from({ length: Math.max(0, lives) }).map((_, i) => (
                  <Heart key={i} size={13} className="fill-rose-500 text-rose-500 animate-pulse inline" />
                ))}
                {lives <= 0 && <span className="text-neutral-500 text-[10px]">0</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Toolbar (Audio, CRT, Pause, Reset) */}
        <div data-lf="keep" className="w-full bg-[#11131c] border-x-2 border-b-2 border-neutral-700 px-3 py-1.5 flex items-center justify-between text-xs text-neutral-300">
          <div className="flex items-center gap-2">
            <button
              id="audio-toggle-btn"
              onClick={handleToggleMute}
              className={`p-1.5 rounded transition flex items-center gap-1 text-[10px] font-arcade ${
                isMuted
                  ? 'bg-neutral-800 text-neutral-400 hover:text-white'
                  : 'bg-emerald-900/50 text-emerald-300 hover:bg-emerald-800'
              }`}
              title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span className="hidden sm:inline">{isMuted ? 'MUTED' : '8-BIT SFX'}</span>
            </button>

            <button
              id="crt-toggle-btn"
              onClick={() => setIsCrtEnabled((prev) => !prev)}
              className={`p-1.5 rounded transition flex items-center gap-1 text-[10px] font-arcade ${
                isCrtEnabled
                  ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-800/60'
                  : 'bg-neutral-800 text-neutral-400'
              }`}
              title="Toggle CRT Scanline Effect"
            >
              <Monitor size={14} />
              <span className="hidden sm:inline">CRT {isCrtEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="game-pause-btn"
              onClick={() => setIsPaused((prev) => !prev)}
              className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-[10px] font-arcade flex items-center gap-1 transition"
            >
              {isPaused ? <Play size={12} className="text-emerald-400" /> : <Pause size={12} className="text-yellow-400" />}
              <span>{isPaused ? 'RESUME' : 'PAUSE'}</span>
            </button>

            <button
              id="game-restart-btn"
              onClick={handleRestart}
              className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-rose-900/60 text-neutral-300 hover:text-rose-200 text-[10px] font-arcade flex items-center gap-1 transition"
              title="Restart Game"
            >
              <RotateCcw size={12} />
              <span>RESTART</span>
            </button>
          </div>
        </div>

        {/* Game Screen Canvas */}
        <div data-lf="frame" className="w-full flex justify-center bg-black py-2">
          <BubbleWhaleGame
            score={score}
            setScore={setScore}
            round={round}
            setRound={setRound}
            lives={lives}
            setLives={setLives}
            highScore={highScore}
            setHighScore={setHighScore}
            isPaused={isPaused}
            setIsPaused={setIsPaused}
            gameOver={gameOver}
            setGameOver={setGameOver}
            isCrtEnabled={isCrtEnabled}
            virtualActions={virtualActions}
          />
        </div>

        {/* Virtual Controls for Mobile / Touch / Mouse */}
        <VirtualControls
          onActionStart={handleActionStart}
          onActionEnd={handleActionEnd}
          onPauseToggle={() => setIsPaused((prev) => !prev)}
          onRestart={handleRestart}
          isPaused={isPaused}
          gameOver={gameOver}
        />

        </div>

        {/* Instructions & Game Guide */}
        <div className="w-full bg-[#141622] border-2 border-neutral-800 rounded-xl p-4 mt-2 text-center text-xs text-neutral-400 shadow-inner">
          <div className="font-arcade text-[11px] text-emerald-400 mb-2 flex items-center justify-center gap-2">
            <span>🎮</span>
            <span>KEYBOARD CONTROLS</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] font-arcade text-neutral-300">
            <div className="bg-neutral-900/70 p-2 rounded border border-neutral-800">
              <span className="text-cyan-400 block mb-1">MOVE</span>
              <span>[ ◄ / ► ] 或 [ A / D ]</span>
            </div>
            <div className="bg-neutral-900/70 p-2 rounded border border-neutral-800">
              <span className="text-emerald-400 block mb-1">JUMP</span>
              <span>[ ▲ ] 或 [ W / K ]</span>
            </div>
            <div className="bg-neutral-900/70 p-2 rounded border border-neutral-800">
              <span className="text-yellow-400 block mb-1">BUBBLE</span>
              <span>[ 空白鍵 / J ]</span>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-neutral-300 leading-relaxed">
            <span className="text-emerald-400 font-bold font-arcade mr-1">玩法提示:</span>
            吐出泡泡將怪物包覆困住，跳躍或撞碎包住怪物的泡泡擊破它並獲取掉落的美味水果！
            <br />
            <span className="text-cyan-400 text-[10px]">
              ★ 秘訣：落在漂浮的泡泡頂端可彈跳踩踏，飛向更高層的跳台！
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
