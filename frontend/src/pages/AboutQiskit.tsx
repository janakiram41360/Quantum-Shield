import React, { useState } from 'react';
import {
  Cpu,
  Key,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Server,
  Cloud,
  Layers,
  Sparkles,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { SystemStatus } from '../types';
import { updateIBMToken } from '../services/api';

interface AboutQiskitProps {
  systemStatus: SystemStatus | null;
  onStatusUpdated: (status: SystemStatus) => void;
}

export const AboutQiskit: React.FC<AboutQiskitProps> = ({ systemStatus, onStatusUpdated }) => {
  const [tokenInput, setTokenInput] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const handleSaveToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;

    setIsSaving(true);
    setSaveMessage(null);
    try {
      const updated = await updateIBMToken(tokenInput.trim());
      onStatusUpdated(updated);
      setSaveMessage("IBM Quantum API Token saved! Backend status updated.");
      setTokenInput('');
    } catch (err: any) {
      setSaveMessage(`Failed to update token: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-2">
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            IBM QUANTUM & QISKIT INTEGRATION PORTAL
          </h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
            QISKIT 2.5.2
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Dual execution model: High-performance local statevector compilation with optional IBM Quantum Cloud runtime
        </p>
      </div>

      {/* Backend Status Overview Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">ACTIVE BACKEND</span>
          <span className="text-base font-bold text-cyan-400 font-mono block">
            {systemStatus?.active_backend || "Local Statevector Simulator"}
          </span>
          <p className="text-[11px] text-slate-400 font-mono">
            Mode A: High-throughput local simulation (Aer equivalent)
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">IBM QUANTUM CLOUD STATUS</span>
          <span className={`text-base font-bold font-mono block ${
            systemStatus?.is_ibm_quantum_connected ? 'text-emerald-400' : 'text-amber-400'
          }`}>
            {systemStatus?.is_ibm_quantum_connected ? 'CLOUD CONNECTED' : 'LOCAL SIMULATOR (FALLBACK)'}
          </span>
          <p className="text-[11px] text-slate-400 font-mono">
            {systemStatus?.token_masked ? `Masked Token: ${systemStatus.token_masked}` : 'No cloud token detected'}
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">FALLBACK RESILIENCE</span>
          <span className="text-base font-bold text-emerald-400 font-mono block">
            100% OPERATIONAL
          </span>
          <p className="text-[11px] text-slate-400 font-mono">
            Graceful offline execution if IBM Cloud is unreachable
          </p>
        </div>
      </div>

      {/* Backend Configuration Portal (Section 21 requirement) */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Key className="w-4 h-4 text-cyan-400" />
            IBM Quantum Cloud API Credentials Portal
          </h3>
          <span className="text-xs font-mono text-slate-400">
            Environment Variable: <code className="text-cyan-400">IBM_QUANTUM_TOKEN</code>
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          QUANTUM-SHIELD requires zero cloud credentials to run all experiments locally. However, if you possess an IBM Quantum API token, you may provide it below to bridge into IBM Quantum Runtime instances (e.g. 127-qubit Eagle/Heron processors). If absent, the platform transparently falls back to local simulation.
        </p>

        <form onSubmit={handleSaveToken} className="space-y-4 max-w-2xl">
          <div className="space-y-2">
            <label className="text-xs text-slate-400 font-mono block">
              IBM Quantum API Token:
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Paste your 128-character IBM Quantum API Token..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={isSaving || !tokenInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs tracking-wider transition flex items-center gap-2 shrink-0 shadow-lg shadow-cyan-600/30"
              >
                {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>CONFIGURE TOKEN</span>
              </button>
            </div>
          </div>

          {saveMessage && (
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-cyan-300 font-mono">
              {saveMessage}
            </div>
          )}
        </form>
      </div>

      {/* Available Backends Table */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-purple-400" />
          Configured Qiskit Provider Backends
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-[10px]">
                <th className="py-2 px-3">Backend Name</th>
                <th className="py-2 px-3">Type</th>
                <th className="py-2 px-3">Addressable Qubits</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Default?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {systemStatus?.available_backends?.map((b, i) => (
                <tr key={i} className="hover:bg-slate-900/60 transition">
                  <td className="py-3 px-3 font-bold text-slate-200">{b.name}</td>
                  <td className="py-3 px-3 uppercase text-slate-400">{b.type}</td>
                  <td className="py-3 px-3 text-cyan-400 font-bold">{b.qubits} Qubits</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      b.status === 'online' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                      b.status === 'configured' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                      'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-400">{b.default ? 'YES (Active)' : 'NO'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
