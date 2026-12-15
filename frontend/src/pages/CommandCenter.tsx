import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Activity,
  Zap,
  Key,
  Eye,
  Radio,
  Send,
  AlertTriangle,
  Lock,
  Unlock,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';
import { QKDResult, SystemStatus } from '../types';
import { QberGauge } from '../components/QberGauge';
import { CircuitViewer } from '../components/CircuitViewer';

interface CommandCenterProps {
  currentResult: QKDResult | null;
  systemStatus: SystemStatus | null;
  onRunSimulation: (params: any) => Promise<void>;
  isLoading: boolean;
  onNavigate: (tab: string) => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  currentResult,
  systemStatus,
  onRunSimulation,
  isLoading,
  onNavigate,
}) => {
  const [commandInput, setCommandInput] = useState<string>("OPEN SUBSTATION VALVE #4");
  const [eveProb, setEveProb] = useState<number>(currentResult?.eve_probability || 0.0);

  const isCompromised = currentResult ? !currentResult.security.is_secure : false;
  const qberPct = currentResult ? currentResult.qber.percentage : 2.1;
  const threatScore = currentResult ? currentResult.ai_threat.threat_score : 14;

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRunSimulation({
      num_qubits: 100,
      eve_probability: eveProb,
      channel_noise: 0.01,
      command_text: commandInput,
    });
  };

  return (
    <div className="space-y-6 py-2">
      {/* Title & Quick Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              QUANTUM-SHIELD COMMAND CENTER
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
              LIVE SOC
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time quantum state fidelity monitoring & critical grid actuator interlock
          </p>
        </div>

        {/* Quick Eve Toggle Buttons */}
        <div className="flex items-center space-x-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-mono px-2">Eve Intercept:</span>
          <button
            onClick={() => { setEveProb(0.0); onRunSimulation({ eve_probability: 0.0, command_text: commandInput }); }}
            className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
              eveProb === 0.0 ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            0% (Quiet)
          </button>
          <button
            onClick={() => { setEveProb(0.25); onRunSimulation({ eve_probability: 0.25, command_text: commandInput }); }}
            className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
              eveProb === 0.25 ? 'bg-amber-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            25%
          </button>
          <button
            onClick={() => { setEveProb(0.65); onRunSimulation({ eve_probability: 0.65, command_text: commandInput }); }}
            className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
              eveProb === 0.65 ? 'bg-red-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            65% (Attack)
          </button>
        </div>
      </div>

      {/* 8 Core KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {/* 1. QKD Status */}
        <div className={`glass-panel p-3.5 rounded-xl border-l-4 transition-all ${
          isCompromised ? 'border-l-red-500 bg-red-950/20' : 'border-l-emerald-500 bg-emerald-950/10'
        }`}>
          <span className="text-[10px] text-slate-500 font-mono uppercase block">QKD STATUS</span>
          <span className={`text-sm font-extrabold font-mono mt-1 block ${
            isCompromised ? 'text-red-400' : 'text-emerald-400'
          }`}>
            {isCompromised ? 'COMPROMISED' : 'SECURE'}
          </span>
        </div>

        {/* 2. QBER */}
        <div className={`glass-panel p-3.5 rounded-xl border-l-4 ${
          isCompromised ? 'border-l-red-500' : 'border-l-cyan-500'
        }`}>
          <span className="text-[10px] text-slate-500 font-mono uppercase block">QBER</span>
          <span className={`text-base font-extrabold font-mono mt-1 block ${
            isCompromised ? 'text-red-400' : 'text-cyan-400'
          }`}>
            {qberPct.toFixed(1)}%
          </span>
        </div>

        {/* 3. Key Generation Rate */}
        <div className="glass-panel p-3.5 rounded-xl border-l-4 border-l-purple-500">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">KEY GEN RATE</span>
          <span className="text-base font-extrabold font-mono text-purple-400 mt-1 block">
            {currentResult?.telemetry?.key_gen_rate_kbps || 24.5} kbps
          </span>
        </div>

        {/* 4. Key Length */}
        <div className="glass-panel p-3.5 rounded-xl border-l-4 border-l-blue-500">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">KEY LENGTH</span>
          <span className="text-base font-extrabold font-mono text-blue-400 mt-1 block">
            {currentResult?.crypto?.key_length_bits || 256} bits
          </span>
        </div>

        {/* 5. Eve Probability */}
        <div className={`glass-panel p-3.5 rounded-xl border-l-4 ${
          eveProb > 0.2 ? 'border-l-red-500' : 'border-l-slate-600'
        }`}>
          <span className="text-[10px] text-slate-500 font-mono uppercase block">EVE PROBABILITY</span>
          <span className={`text-base font-extrabold font-mono mt-1 block ${
            eveProb > 0.2 ? 'text-red-400' : 'text-slate-300'
          }`}>
            {(eveProb * 100).toFixed(0)}%
          </span>
        </div>

        {/* 6. Threat Score */}
        <div className={`glass-panel p-3.5 rounded-xl border-l-4 ${
          threatScore > 50 ? 'border-l-red-500' : 'border-l-emerald-500'
        }`}>
          <span className="text-[10px] text-slate-500 font-mono uppercase block">THREAT SCORE</span>
          <span className={`text-base font-extrabold font-mono mt-1 block ${
            threatScore > 50 ? 'text-red-400' : 'text-emerald-400'
          }`}>
            {threatScore}/100
          </span>
        </div>

        {/* 7. Quantum Circuits */}
        <div className="glass-panel p-3.5 rounded-xl border-l-4 border-l-cyan-600">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">CIRCUITS</span>
          <span className="text-base font-extrabold font-mono text-cyan-300 mt-1 block">
            {currentResult?.num_qubits || 100}
          </span>
        </div>

        {/* 8. Security Events */}
        <div className="glass-panel p-3.5 rounded-xl border-l-4 border-l-amber-500">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">EVENTS</span>
          <span className="text-base font-extrabold font-mono text-amber-400 mt-1 block">
            {isCompromised ? 'CRITICAL' : 'NOMINAL'}
          </span>
        </div>
      </div>

      {/* Main Grid: Gauge + Command Interlock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: QBER Gauge Card (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Quantum Channel Fidelity Gauge
            </h3>
            <span className="text-[10px] font-mono text-purple-400 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800">
              Shor Threshold: 11.0%
            </span>
          </div>

          <QberGauge
            qberPercentage={qberPct}
            thresholdPercentage={11.0}
            theoreticalPercentage={currentResult?.qber?.theoretical_expectation || (0.25 * eveProb * 100)}
            isSecure={!isCompromised}
            size={240}
          />

          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1 font-mono">
            <div className="flex justify-between">
              <span>Error Bits / Total Sifted:</span>
              <span className="text-slate-200">
                {currentResult?.qber?.error_bits_count || 1} / {currentResult?.qber?.total_sifted_bits || 52}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Sifting Efficiency:</span>
              <span className="text-cyan-400">
                {currentResult?.sifting?.sifting_efficiency_percentage || 52.0}%
              </span>
            </div>
          </div>
        </div>

        {/* Right: Critical Infrastructure Command Dispatcher (7 cols) */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                Critical Infrastructure SCADA Interlock
              </h3>
              <p className="text-xs text-slate-400">
                AES-256-GCM authenticated encryption tied directly to QKD key status
              </p>
            </div>
            <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold border ${
              isCompromised
                ? 'bg-red-950 border-red-700 text-red-300 animate-pulse'
                : 'bg-emerald-950 border-emerald-700 text-emerald-300'
            }`}>
              {isCompromised ? 'INTERLOCK LOCKED' : 'INTERLOCK PERMISSIVE'}
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleDispatch} className="space-y-3">
            <label className="text-xs text-slate-400 font-mono block">
              Dispatched SCADA Control Command:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="e.g. OPEN SUBSTATION VALVE #4"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 font-mono focus:outline-none focus:border-cyan-500 transition"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-semibold text-xs tracking-wide transition flex items-center gap-2 shrink-0 shadow-lg shadow-cyan-600/30"
              >
                <Send className="w-4 h-4" />
                <span>{isLoading ? 'TRANSMITTING...' : 'DISPATCH'}</span>
              </button>
            </div>
          </form>

          {/* Output Card */}
          <div className={`p-4 rounded-xl border transition-all ${
            isCompromised
              ? 'bg-red-950/40 border-red-800/80'
              : 'bg-slate-950/80 border-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-slate-400">
                CRYPTOGRAPHIC ENFORCEMENT AUDIT:
              </span>
              <span className={`text-xs font-mono font-bold ${
                isCompromised ? 'text-red-400' : 'text-emerald-400'
              }`}>
                {currentResult?.crypto?.status || (isCompromised ? 'COMMAND_BLOCKED' : 'SECURE_DELIVERED')}
              </span>
            </div>

            {isCompromised ? (
              <div className="space-y-2">
                <div className="p-2.5 rounded-lg bg-red-900/40 border border-red-700/60 text-red-200 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">TRANSMISSION BLOCKED!</span>
                    <span>{currentResult?.crypto?.reason || "Quantum channel integrity compromised. QBER exceeded 11% threshold. Key discarded."}</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 font-mono">
                  Payload was NOT dispatched to Substation-4. High-voltage safety interlocks engaged.
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Derived QKD Key Material:</span>
                  <span className="text-cyan-400">{currentResult?.crypto?.derived_key_preview || "a4f8109b...92ce"}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Ciphertext (AES-256-GCM):</span>
                  <span className="text-purple-300 truncate max-w-xs">{currentResult?.crypto?.ciphertext_hex || "7f3b89012a4c..."}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Substation Bob Decrypted Result:</span>
                  <span className="text-emerald-400 font-bold">{currentResult?.crypto?.decrypted_command || commandInput}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Representative Qiskit Circuit Snippet */}
      {currentResult?.circuits && (
        <CircuitViewer circuits={currentResult.circuits} />
      )}
    </div>
  );
};
