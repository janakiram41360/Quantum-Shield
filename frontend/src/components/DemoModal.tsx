import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  X,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Zap,
  CheckCircle,
  Radio,
  Cpu
} from 'lucide-react';
import { DemoScenario, DemoScene, QKDResult } from '../types';

interface DemoModalProps {
  scenario: DemoScenario | null;
  isOpen: boolean;
  onClose: () => void;
  onSceneChange: (scene: DemoScene) => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({
  scenario,
  isOpen,
  onClose,
  onSceneChange,
}) => {
  const [currentSceneIdx, setCurrentSceneIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(8);

  const scenes = scenario?.scenes || [];
  const currentScene = scenes[currentSceneIdx];

  // Auto-advance timer
  useEffect(() => {
    if (!isOpen || !isPlaying || !currentScene) return;

    setSecondsRemaining(currentScene.duration_sec);

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Advance to next scene or loop/stop
          if (currentSceneIdx < scenes.length - 1) {
            const nextIdx = currentSceneIdx + 1;
            setCurrentSceneIdx(nextIdx);
            onSceneChange(scenes[nextIdx]);
            return scenes[nextIdx].duration_sec;
          } else {
            setIsPlaying(false);
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, currentSceneIdx, scenes.length]);

  // When modal opens, notify parent of scene 1
  useEffect(() => {
    if (isOpen && scenes.length > 0) {
      setCurrentSceneIdx(0);
      setIsPlaying(true);
      onSceneChange(scenes[0]);
    }
  }, [isOpen]);

  if (!isOpen || !currentScene) return null;

  const handleNext = () => {
    if (currentSceneIdx < scenes.length - 1) {
      const nextIdx = currentSceneIdx + 1;
      setCurrentSceneIdx(nextIdx);
      onSceneChange(scenes[nextIdx]);
    }
  };

  const handlePrev = () => {
    if (currentSceneIdx > 0) {
      const prevIdx = currentSceneIdx - 1;
      setCurrentSceneIdx(prevIdx);
      onSceneChange(scenes[prevIdx]);
    }
  };

  const handleRestart = () => {
    setCurrentSceneIdx(0);
    setIsPlaying(true);
    onSceneChange(scenes[0]);
  };

  const isSceneCompromised = currentScene.scene >= 5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className={`w-full max-w-4xl rounded-2xl border overflow-hidden shadow-2xl transition-all ${
        isSceneCompromised
          ? 'bg-[#0d0914] border-red-800/80 shadow-red-950/50'
          : 'bg-[#080d1a] border-cyan-800/80 shadow-cyan-950/50'
      }`}>
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <span className="flex h-3 w-3 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isPlaying ? (isSceneCompromised ? 'bg-red-400' : 'bg-cyan-400') : 'bg-slate-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${
                isSceneCompromised ? 'bg-red-500' : 'bg-cyan-500'
              }`}></span>
            </span>
            <div>
              <span className="text-xs font-mono tracking-wider uppercase text-cyan-400 font-semibold">
                NATIONAL HACKATHON LIVE DEMONSTRATION MODE (90 SECONDS)
              </span>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                {currentScene.title}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scene Progress Timeline Bar */}
        <div className="px-6 py-3 bg-slate-900/40 border-b border-slate-800/60 flex items-center space-x-2">
          {scenes.map((s, idx) => {
            const isCompleted = idx < currentSceneIdx;
            const isCurrent = idx === currentSceneIdx;
            return (
              <button
                key={idx}
                onClick={() => {
                  setCurrentSceneIdx(idx);
                  onSceneChange(s);
                }}
                className={`flex-1 h-2 rounded-full transition-all ${
                  isCurrent
                    ? (isSceneCompromised ? 'bg-red-500 ring-2 ring-red-400/50' : 'bg-cyan-400 ring-2 ring-cyan-400/50')
                    : isCompleted
                    ? 'bg-slate-600'
                    : 'bg-slate-800'
                }`}
                title={`Scene ${s.scene}: ${s.title}`}
              />
            );
          })}
        </div>

        {/* Scene Main Visual Content */}
        <div className="p-6 space-y-6">
          {/* Tagline Callout */}
          <div className={`p-4 rounded-xl border flex items-start space-x-3.5 ${
            isSceneCompromised
              ? 'bg-red-950/40 border-red-700/60 text-red-200'
              : 'bg-cyan-950/40 border-cyan-700/60 text-cyan-200'
          }`}>
            <div className={`p-2 rounded-lg shrink-0 ${
              isSceneCompromised ? 'bg-red-900/60 text-red-400' : 'bg-cyan-900/60 text-cyan-400'
            }`}>
              {isSceneCompromised ? <ShieldAlert className="w-6 h-6 animate-pulse" /> : <ShieldCheck className="w-6 h-6" />}
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider font-mono opacity-80">
                SCENE {currentScene.scene} OF {scenes.length}
              </div>
              <div className="text-xl font-bold tracking-tight mt-0.5">
                "{currentScene.tagline}"
              </div>
              <p className="text-sm opacity-90 mt-2 leading-relaxed">
                {currentScene.narration}
              </p>
            </div>
          </div>

          {/* Key Simulation Signals Grid for this Scene */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Eavesdropper (Eve)</span>
              <span className={`text-sm font-bold font-mono ${
                currentScene.scene >= 3 ? 'text-red-400 animate-pulse' : 'text-emerald-400'
              }`}>
                {currentScene.scene >= 3 ? 'ACTIVE (INTERCEPTING)' : 'INACTIVE (QUIET)'}
              </span>
            </div>

            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Quantum QBER</span>
              <span className={`text-sm font-bold font-mono ${
                currentScene.scene >= 5 ? 'text-red-400 font-extrabold' : 'text-emerald-400'
              }`}>
                {currentScene.scene >= 5 ? '18.9% (SPIKED > 11%)' : '1.9% (SECURE)'}
              </span>
            </div>

            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-mono block">AI Threat Score</span>
              <span className={`text-sm font-bold font-mono ${
                currentScene.scene >= 6 ? 'text-red-400' : 'text-emerald-400'
              }`}>
                {currentScene.scene >= 6 ? '91/100 (CRITICAL)' : '14/100 (NORMAL)'}
              </span>
            </div>

            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Grid Command Status</span>
              <span className={`text-sm font-bold font-mono ${
                currentScene.scene >= 7 ? 'text-red-400' : 'text-emerald-400'
              }`}>
                {currentScene.scene >= 7 ? 'COMMAND BLOCKED' : 'DELIVERED SAFELY'}
              </span>
            </div>
          </div>
        </div>

        {/* Playback Controls Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3 text-xs text-slate-400 font-mono">
            <span>Time Remaining in Scene:</span>
            <span className="text-cyan-400 font-bold text-sm bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              {secondsRemaining}s
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrev}
              disabled={currentSceneIdx === 0}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs hover:bg-slate-800 disabled:opacity-40 transition"
            >
              Previous Scene
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-lg bg-cyan-600 text-white hover:bg-cyan-500 transition shadow-md shadow-cyan-600/30"
              title={isPlaying ? 'Pause Demo' : 'Play Demo'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <button
              onClick={handleNext}
              disabled={currentSceneIdx === scenes.length - 1}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs hover:bg-slate-800 disabled:opacity-40 transition"
            >
              Next Scene
            </button>

            <button
              onClick={handleRestart}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="Restart Demo"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
