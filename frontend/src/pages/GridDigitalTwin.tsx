import React, { useState } from 'react';
import {
  Network,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Activity,
  AlertTriangle,
  Radio,
  Lock,
  Unlock,
  Building,
  Server,
  Play,
  CheckCircle2
} from 'lucide-react';
import { QKDResult } from '../types';

interface GridDigitalTwinProps {
  currentResult: QKDResult | null;
  onRunSimulation: (params: any) => Promise<void>;
  isLoading: boolean;
}

export const GridDigitalTwin: React.FC<GridDigitalTwinProps> = ({
  currentResult,
  onRunSimulation,
  isLoading,
}) => {
  const [eveActive, setEveActive] = useState<boolean>(
    (currentResult?.eve_probability || 0) > 0.1
  );

  const isCompromised = currentResult ? !currentResult.security.is_secure : false;
  const qberPct = currentResult ? currentResult.qber.percentage : 2.1;

  const toggleEve = async (active: boolean) => {
    setEveActive(active);
    await onRunSimulation({
      num_qubits: 100,
      eve_probability: active ? 0.65 : 0.0,
      command_text: "OPEN SUBSTATION VALVE #4",
    });
  };

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Network className="w-6 h-6 text-cyan-400" />
            CRITICAL INFRASTRUCTURE DIGITAL TWIN
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Smart Power Grid Topology: Central EMS Control Center (Alice) ↔ Optical QKD Link ↔ Substation-4 (Bob)
          </p>
        </div>

        {/* Eavesdropper Injector Switch */}
        <div className="flex items-center space-x-3 bg-slate-900/80 p-2 rounded-xl border border-slate-800">
          <span className="text-xs font-mono text-slate-300">Optical Tap Adversary (Eve):</span>
          <button
            onClick={() => toggleEve(!eveActive)}
            disabled={isLoading}
            className={`px-4 py-1.5 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1.5 ${
              eveActive
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 animate-pulse'
                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {eveActive ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>INTRUSION ACTIVE</span>
              </>
            ) : (
              <span>OFFLINE (QUIET)</span>
            )}
          </button>
        </div>
      </div>

      {/* Main Interactive Topology Canvas Card */}
      <div className={`relative rounded-3xl border overflow-hidden p-8 transition-all ${
        isCompromised
          ? 'bg-[#0f0913] border-red-800/80 shadow-2xl shadow-red-950/40'
          : 'bg-[#080d1a] border-cyan-800/60 shadow-2xl shadow-cyan-950/30'
      }`}>
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 quantum-grid-bg opacity-30 pointer-events-none" />

        {/* Threat Alert Overlay Banner */}
        {isCompromised && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/60 border border-red-700/80 text-red-200 text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
              <div>
                <span className="font-bold text-sm block">CRITICAL QUANTUM INTERCEPTION DETECTED!</span>
                <span className="opacity-90">
                  Wavefunction collapse detected along Fiber Trunk #12. QBER surged to {qberPct}%. Substation valve commands blocked.
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-red-900 border border-red-700 font-mono font-bold text-xs uppercase shrink-0">
              HIGH RISK
            </span>
          </div>
        )}

        {/* Network Diagram Flow */}
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 py-6">
          {/* Node 1: Alice — Central Power Grid Control Center */}
          <div className="w-full lg:w-72 glass-panel p-5 rounded-2xl border border-cyan-800/80 text-center space-y-3 relative group">
            <div className="w-14 h-14 rounded-2xl bg-cyan-950/80 border border-cyan-600 mx-auto flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/20">
              <Building className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-cyan-400 uppercase font-semibold">
                NODE ALICE (TRANSMITTER)
              </span>
              <h3 className="text-base font-bold text-white">Central Power Grid Control</h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Regional Energy Management System (EMS) & SPAD Quantum Source
              </p>
            </div>
            <div className="pt-2 border-t border-slate-800/80 text-[11px] font-mono text-left space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Laser Wavelength:</span>
                <span className="text-cyan-300">1550 nm (C-Band)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Basis Randomizer:</span>
                <span className="text-emerald-400">QRNG / Active EOM</span>
              </div>
            </div>
          </div>

          {/* Center Connection: Quantum Channel & Eve Optical Tap */}
          <div className="flex-1 w-full flex flex-col items-center justify-center relative py-4">
            {/* Eve Attacker Node (Positioned Above Channel) */}
            <div className={`mb-6 p-4 rounded-2xl border text-center transition-all ${
              eveActive
                ? 'bg-red-950/70 border-red-600 shadow-xl shadow-red-900/50 scale-105'
                : 'bg-slate-900/40 border-slate-800 opacity-60'
            }`}>
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-xl ${eveActive ? 'bg-red-900 text-red-300' : 'bg-slate-800 text-slate-500'}`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] font-mono uppercase text-red-400 font-bold block">
                    ADVERSARY EVE (OPTICAL TAP)
                  </span>
                  <div className="text-xs font-bold text-white">
                    {eveActive ? 'Intercept-Resend Active' : 'No Tap Detected'}
                  </div>
                </div>
              </div>
              {eveActive && (
                <div className="mt-2 text-[10px] font-mono text-red-300 bg-red-950/80 px-2 py-0.5 rounded border border-red-800">
                  Measuring & Resending Replacement Qubits
                </div>
              )}
            </div>

            {/* Optical Fiber Trunk Line Visual */}
            <div className="w-full relative flex items-center justify-center py-2">
              <div className={`h-1.5 w-full rounded-full transition-all ${
                isCompromised
                  ? 'bg-gradient-to-r from-cyan-500 via-red-500 to-purple-500 shadow-md shadow-red-500/50'
                  : 'bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 shadow-md shadow-cyan-500/50'
              }`} />

              {/* Pulsing Quantum Photons along the wire */}
              <div className="absolute flex space-x-8">
                <span className={`w-3 h-3 rounded-full animate-ping ${isCompromised ? 'bg-red-400' : 'bg-cyan-400'}`} />
                <span className={`w-3 h-3 rounded-full animate-ping delay-100 ${isCompromised ? 'bg-red-400' : 'bg-cyan-400'}`} />
                <span className={`w-3 h-3 rounded-full animate-ping delay-200 ${isCompromised ? 'bg-red-400' : 'bg-cyan-400'}`} />
              </div>
            </div>

            {/* Channel Metrics Badge */}
            <div className="mt-4 flex items-center space-x-3 text-xs font-mono bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800">
              <span className="text-slate-400">Quantum Fiber Link:</span>
              <span className="text-slate-200 font-bold">12.4 km Low-Loss SMF-28</span>
              <span className="text-slate-600">|</span>
              <span className={isCompromised ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                QBER: {qberPct}%
              </span>
            </div>
          </div>

          {/* Node 2: Bob — Substation-4 */}
          <div className="w-full lg:w-72 glass-panel p-5 rounded-2xl border border-purple-800/80 text-center space-y-3 relative group">
            <div className="w-14 h-14 rounded-2xl bg-purple-950/80 border border-purple-600 mx-auto flex items-center justify-center text-purple-400 shadow-lg shadow-purple-500/20">
              <Server className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-purple-400 uppercase font-semibold">
                NODE BOB (RECEIVER)
              </span>
              <h3 className="text-base font-bold text-white">Substation-4 (IEC 61850)</h3>
              <p className="text-[11px] text-slate-400 mt-1">
                High-Voltage Transformer Gateway & Actuator Controller
              </p>
            </div>
            <div className="pt-2 border-t border-slate-800/80 text-[11px] font-mono text-left space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Grid Actuator Valve:</span>
                <span className={`font-bold ${isCompromised ? 'text-red-400' : 'text-emerald-400'}`}>
                  {isCompromised ? 'LOCKED (BLOCKED)' : 'OPERATIONAL (PERMISSIVE)'}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Frequency Sync:</span>
                <span className="text-slate-300">60.00 Hz (Stable)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Physical Actuator Interlock Telemetry */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-start space-x-3">
          <div className="p-2.5 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-400 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase font-mono">SCADA Protocol Gateway</h4>
            <p className="text-xs text-slate-400 mt-1">
              Commands require verified QKD key material before decryption into IEC 61850 GOOSE/SV message payloads.
            </p>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-start space-x-3">
          <div className="p-2.5 rounded-lg bg-purple-950/80 border border-purple-800 text-purple-400 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase font-mono">Wavefunction Fidelity Sensor</h4>
            <p className="text-xs text-slate-400 mt-1">
              SPAD photon detectors measure polarization deviations in real-time, detecting quantum decoherence and tapping.
            </p>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-slate-800 flex items-start space-x-3">
          <div className={`p-2.5 rounded-lg border shrink-0 ${
            isCompromised ? 'bg-red-950/80 border-red-800 text-red-400' : 'bg-emerald-950/80 border-emerald-800 text-emerald-400'
          }`}>
            {isCompromised ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase font-mono">Automated Valve Interlock</h4>
            <p className="text-xs text-slate-400 mt-1">
              {isCompromised
                ? "Compromised key intercepted. Physical breaker trip signal quarantined to prevent blackout."
                : "Quantum key validated. High-voltage power transformer operations authorized."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
