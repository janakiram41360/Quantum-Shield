import React from 'react';
import { Shield, Play, AlertTriangle, CheckCircle, User, Cpu } from 'lucide-react';
import { SystemStatus } from '../types';

interface NavbarProps {
  systemStatus: SystemStatus | null;
  currentQber: number | null;
  isCompromised: boolean;
  onLaunchDemo: () => void;
  activeTab: string;
  userMode: 'operator' | 'engineer';
  onToggleUserMode: (mode: 'operator' | 'engineer') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  systemStatus,
  currentQber,
  isCompromised,
  onLaunchDemo,
  userMode,
  onToggleUserMode,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#060913]/95 backdrop-blur-md px-5 py-3 flex items-center justify-between gap-3">
      {/* Brand & Title */}
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-sky-500 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isCompromised ? 'bg-red-400' : 'bg-emerald-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isCompromised ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
          </span>
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              QUANTUM<span className="text-cyan-400">SHIELD</span>
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 uppercase hidden sm:inline-block">
              INFRASTRUCTURE GUARD
            </span>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            {userMode === 'operator'
              ? 'Safe Command Dispatch & Tamper-Proof Facility Control'
              : `Qiskit ${systemStatus?.qiskit_version || '2.5.2'} • ${
                  systemStatus?.active_backend?.includes('IBM') ? 'IBM Quantum' : 'Local Aer Simulator'
                }`}
          </p>
        </div>
      </div>

      {/* Mode Switch + Line Status + Guided Demo */}
      <div className="flex items-center space-x-3">
        {/* Operator vs Engineer Mode Switch */}
        <div className="hidden md:flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => onToggleUserMode('operator')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold transition ${
              userMode === 'operator'
                ? 'bg-cyan-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Operator Mode</span>
          </button>
          <button
            onClick={() => onToggleUserMode('engineer')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold transition ${
              userMode === 'engineer'
                ? 'bg-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Quantum Lab View</span>
          </button>
        </div>

        {/* Live Line Safety Status Pill */}
        {currentQber !== null && (
          <div
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs transition-all ${
              isCompromised
                ? 'bg-red-950/50 border-red-800 text-red-300 shadow-sm shadow-red-900/30'
                : 'bg-emerald-950/50 border-emerald-800 text-emerald-300 shadow-sm shadow-emerald-900/30'
            }`}
          >
            {isCompromised ? (
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            ) : (
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span className="font-semibold">
              {userMode === 'operator'
                ? isCompromised
                  ? 'Wiretap Blocked'
                  : 'Line Safe'
                : `QBER: ${(currentQber * 100).toFixed(1)}%`}
            </span>
          </div>
        )}

        {/* Guided Demo Button */}
        <button
          onClick={onLaunchDemo}
          className="relative group flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 via-sky-500 to-purple-600 text-white font-semibold text-xs tracking-wide shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{userMode === 'operator' ? 'GUIDED TOUR' : 'HACKATHON DEMO'}</span>
        </button>
      </div>
    </header>
  );
};
