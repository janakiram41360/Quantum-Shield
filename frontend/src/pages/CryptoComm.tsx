import React, { useState } from 'react';
import {
  KeyRound,
  Lock,
  Unlock,
  Send,
  AlertTriangle,
  CheckCircle2,
  Shield,
  Layers,
  ArrowRight,
  ShieldAlert,
  Cpu,
  RefreshCw
} from 'lucide-react';
import { QKDResult } from '../types';

interface CryptoCommProps {
  currentResult: QKDResult | null;
  onRunSimulation: (params: any) => Promise<void>;
  isLoading: boolean;
}

export const CryptoComm: React.FC<CryptoCommProps> = ({
  currentResult,
  onRunSimulation,
  isLoading,
}) => {
  const [commandText, setCommandText] = useState<string>("OPEN SUBSTATION VALVE #4");
  const [eveProb, setEveProb] = useState<number>(currentResult?.eve_probability || 0.0);

  const presets = [
    "OPEN SUBSTATION VALVE #4",
    "REDUCE POWER OUTPUT TO 70%",
    "ISOLATE GRID SECTOR B-12",
    "SYNCHRONIZE FREQUENCY TO 60.00 HZ",
    "EXECUTE EMERGENCY BUS DISCONNECT"
  ];

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRunSimulation({
      num_qubits: 100,
      eve_probability: eveProb,
      channel_noise: 0.01,
      command_text: commandText,
    });
  };

  const isCompromised = currentResult ? !currentResult.security.is_secure : false;
  const crypto = currentResult?.crypto;

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-2">
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-emerald-400" />
            CRITICAL INFRASTRUCTURE ENCRYPTED DISPATCH DEMONSTRATION
          </h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
            AES-256-GCM + QKD
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          QKD Shared Key Distillation, Authenticated AES Encryption, and Automated Tamper Block Interlock
        </p>
      </div>

      {/* Main Interaction Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Command Input & Eavesdropper Slider (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400">
            <Lock className="w-4 h-4" />
            <span>TRANSMISSION PARAMETERS</span>
          </div>

          <form onSubmit={handleDispatch} className="space-y-4">
            {/* Command Text */}
            <div className="space-y-2">
              <label className="text-xs text-slate-300 font-medium block">
                Sensitive SCADA Actuator Command:
              </label>
              <input
                type="text"
                value={commandText}
                onChange={(e) => setCommandText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-500 font-mono block">Preset SCADA Commands:</span>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCommandText(p)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-[10px] font-mono transition"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Eve Intercept Slider */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Eve Interception Rate:</span>
                <span className={eveProb > 0.2 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                  {(eveProb * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={eveProb}
                onChange={(e) => setEveProb(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <span className="text-[10px] text-slate-500 font-mono block">
                Higher Eve rate increases QBER. If QBER &gt; 11%, command transmission will be blocked.
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs tracking-wider shadow-lg shadow-cyan-600/30 transition flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>TRANSMITTING OVER QUANTUM CHANNEL...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>RUN QKD & DISPATCH COMMAND</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Cryptographic Flow & Blocking Interlock Visual (7 cols) */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              Cryptographic Execution Pipeline
            </h3>
            <span className={`text-[10px] font-mono px-3 py-1 rounded-full font-bold border ${
              isCompromised
                ? 'bg-red-950 border-red-700 text-red-300 animate-pulse'
                : 'bg-emerald-950 border-emerald-700 text-emerald-300'
            }`}>
              {isCompromised ? 'TRANSMISSION QUARANTINED' : 'PAYLOAD AUTHORIZED'}
            </span>
          </div>

          {/* Stepped Cryptographic Flow */}
          <div className="space-y-3 font-mono text-xs">
            {/* Step 1: QKD Key Distillation */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-bold">1. QKD Key Distillation (HKDF-SHA256):</span>
                <span className={isCompromised ? 'text-red-400' : 'text-emerald-400'}>
                  {isCompromised ? 'REJECTED' : '256-BIT KEY DERIVED'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {isCompromised
                  ? `QBER (${currentResult?.qber.percentage}%) > 11.0% cutoff. Key zeroized.`
                  : `Key Entropy: ${crypto?.derived_key_preview || "3e89a1f2...b84c"} (from ${currentResult?.sifting.sifted_length || 52} sifted bits)`}
              </p>
            </div>

            {/* Step 2: Ciphertext */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-bold">2. AES-256-GCM Ciphertext:</span>
                <span className="text-purple-400">12-Byte Nonce + 16-Byte Tag</span>
              </div>
              <p className="text-[11px] text-purple-300 truncate">
                {crypto?.ciphertext_hex ? `0x${crypto.ciphertext_hex}` : "TRANSMISSION SUPPRESSED (NO CIPHERTEXT DISPATCHED)"}
              </p>
            </div>

            {/* Step 3: Substation Decryption */}
            <div className={`p-4 rounded-xl border transition-all ${
              isCompromised
                ? 'bg-red-950/40 border-red-700/80'
                : 'bg-emerald-950/30 border-emerald-700/80'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-300">3. Substation Bob Decryption & Verification:</span>
                <span className={`font-bold ${isCompromised ? 'text-red-400' : 'text-emerald-400'}`}>
                  {isCompromised ? 'COMMAND BLOCKED' : 'VERIFIED & DELIVERED'}
                </span>
              </div>

              {isCompromised ? (
                <div className="space-y-1 text-red-200 text-xs">
                  <div className="font-bold flex items-center gap-1.5 text-red-400">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>COMMAND BLOCKED BY QUANTUM INTERLOCK</span>
                  </div>
                  <p className="text-[11px] opacity-90 leading-relaxed">
                    Reason: Quantum channel integrity compromised. Eavesdropping state disturbance detected.
                  </p>
                </div>
              ) : (
                <div className="space-y-1 text-emerald-200 text-xs">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>AUTHENTICATED PAYLOAD DELIVERED SAFELY</span>
                  </div>
                  <p className="text-[11px] font-bold text-white bg-slate-950/60 p-2 rounded border border-emerald-800/60">
                    Bob Received: "{crypto?.decrypted_command || commandText}"
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Architecture Disclaimer (Section 16 requirement) */}
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <span className="text-slate-300 font-semibold block">Cryptographic Role Separation:</span>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
              <div>• <b>QKD</b>: Physical key establishment</div>
              <div>• <b>AES-GCM</b>: Payload authenticated encryption</div>
              <div>• <b>Classical Channel</b>: Basis authentication (MAC)</div>
              <div>• <b>AI Engine</b>: Physical channel anomaly detection</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
