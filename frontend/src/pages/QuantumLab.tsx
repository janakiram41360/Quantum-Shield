import React, { useState } from 'react';
import {
  FlaskConical,
  Play,
  Cpu,
  Layers,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { QKDResult } from '../types';
import { CircuitViewer } from '../components/CircuitViewer';

interface QuantumLabProps {
  currentResult: QKDResult | null;
  onRunSimulation: (params: any) => Promise<void>;
  isLoading: boolean;
}

export const QuantumLab: React.FC<QuantumLabProps> = ({
  currentResult,
  onRunSimulation,
  isLoading,
}) => {
  const [numQubits, setNumQubits] = useState<number>(100);
  const [shots, setShots] = useState<number>(1000);
  const [eveProb, setEveProb] = useState<number>(0.0);
  const [protocol, setProtocol] = useState<string>("BB84");
  const [channelNoise, setChannelNoise] = useState<number>(0.0);

  const qubitOptions = [10, 50, 100, 500, 1000];
  const shotsOptions = [100, 500, 1000, 5000];
  const eveOptions = [
    { label: "0%", value: 0.0 },
    { label: "10%", value: 0.10 },
    { label: "25%", value: 0.25 },
    { label: "50%", value: 0.50 },
    { label: "100%", value: 1.00 },
  ];

  const handleRun = async () => {
    await onRunSimulation({
      num_qubits: numQubits,
      shots: shots,
      eve_probability: eveProb,
      channel_noise: channelNoise,
    });
  };

  const isSecure = currentResult?.security?.is_secure ?? true;

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-cyan-400" />
            QUANTUM LABORATORY
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Interactive Qiskit parameter synthesis & single-photon state tomography
          </p>
        </div>

        <button
          onClick={handleRun}
          disabled={isLoading}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs tracking-wider shadow-lg shadow-cyan-500/25 disabled:opacity-50 transition flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>SYNTHESIZING CIRCUITS...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>EXECUTE EXPERIMENT</span>
            </>
          )}
        </button>
      </div>

      {/* Parameter Control Deck */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400">
          <Sliders className="w-4 h-4" />
          <span>EXPERIMENT PARAMETERS CONFIGURATION</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* 1. Number of Qubits */}
          <div className="space-y-2">
            <label className="text-xs text-slate-300 font-medium block">
              Number of Qubits (Photons):
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {qubitOptions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setNumQubits(q)}
                  className={`py-1.5 rounded-lg text-xs font-mono transition ${
                    numQubits === q
                      ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/30'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Burst photon payload</span>
          </div>

          {/* 2. Simulation Shots */}
          <div className="space-y-2">
            <label className="text-xs text-slate-300 font-medium block">
              Simulation Shots:
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {shotsOptions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setShots(s)}
                  className={`py-1.5 rounded-lg text-xs font-mono transition ${
                    shots === s
                      ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/30'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Statistical sampler iterations</span>
          </div>

          {/* 3. Eve Probability */}
          <div className="space-y-2">
            <label className="text-xs text-slate-300 font-medium block">
              Eve Intercept Probability:
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {eveOptions.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setEveProb(opt.value)}
                  className={`py-1.5 rounded-lg text-xs font-mono transition ${
                    eveProb === opt.value
                      ? (opt.value > 0.2 ? 'bg-red-600 text-white font-bold' : 'bg-emerald-600 text-white font-bold')
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Optical tap interception rate</span>
          </div>

          {/* 4. Protocol Selection */}
          <div className="space-y-2">
            <label className="text-xs text-slate-300 font-medium block">
              Quantum Protocol:
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                className="flex-1 py-1.5 rounded-lg bg-cyan-950 border border-cyan-700 text-cyan-300 text-xs font-mono font-bold"
              >
                BB84 (4-State)
              </button>
              <button
                type="button"
                disabled
                className="flex-1 py-1.5 rounded-lg bg-slate-950/40 border border-slate-800 text-slate-600 text-xs font-mono cursor-not-allowed"
                title="Future roadmap protocol"
              >
                E91 (Entangled)
              </button>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Bennett & Brassard 1984</span>
          </div>
        </div>
      </div>

      {/* Execution Results Summary Banner */}
      {currentResult && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">EXECUTION TIME</span>
            <span className="font-mono text-base font-bold text-cyan-400 mt-1 block flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {currentResult.execution_time_ms} ms
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">QUBITS TRANSMITTED</span>
            <span className="font-mono text-base font-bold text-slate-200 mt-1 block">
              {currentResult.num_qubits}
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">SIFTED KEY LENGTH</span>
            <span className="font-mono text-base font-bold text-purple-400 mt-1 block">
              {currentResult.sifting.sifted_length} bits ({currentResult.sifting.sifting_efficiency_percentage}%)
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">QBER VALUE</span>
            <span className={`font-mono text-base font-bold mt-1 block ${
              isSecure ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {currentResult.qber.percentage}%
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">EVE INTERCEPTIONS</span>
            <span className="font-mono text-base font-bold text-amber-400 mt-1 block">
              {currentResult.eve.intercept_count} / {currentResult.num_qubits}
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">SECURITY DECISION</span>
            <span className={`font-mono text-xs font-bold mt-1 block truncate ${
              isSecure ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {currentResult.security.decision}
            </span>
          </div>
        </div>
      )}

      {/* Qiskit Circuit Visualizer */}
      {currentResult?.circuits && (
        <CircuitViewer circuits={currentResult.circuits} />
      )}

      {/* Raw Stream Inspector (Sample first 40 bits) */}
      {currentResult && (
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Quantum Bit & Basis Matrix Telemetry (Sample 32 Qubits)
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Basis: [+] = Computational (Z) | [×] = Hadamard (X)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-[10px]">
                  <th className="py-1 px-2">Qubit #</th>
                  <th className="py-1 px-2">Alice Bit</th>
                  <th className="py-1 px-2">Alice Basis</th>
                  <th className="py-1 px-2">Eve Intercept?</th>
                  <th className="py-1 px-2">Eve Basis</th>
                  <th className="py-1 px-2">Bob Basis</th>
                  <th className="py-1 px-2">Bob Measured</th>
                  <th className="py-1 px-2">Basis Match?</th>
                  <th className="py-1 px-2">Bit Match?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {currentResult.alice.raw_bits.slice(0, 32).map((aBit, i) => {
                  const aBasis = currentResult.alice.bases[i];
                  const bBasis = currentResult.bob.bases[i];
                  const bMeas = currentResult.bob.measurements[i];
                  const eveIntercept = currentResult.eve.intercepted_flags[i];
                  const eveB = currentResult.eve.bases[i];
                  const basisMatch = aBasis === bBasis;
                  const bitMatch = aBit === bMeas;

                  return (
                    <tr key={i} className={`hover:bg-slate-900/60 transition ${
                      basisMatch ? (bitMatch ? 'bg-emerald-950/10' : 'bg-red-950/20') : ''
                    }`}>
                      <td className="py-1.5 px-2 text-slate-400">#{i}</td>
                      <td className="py-1.5 px-2 font-bold text-cyan-400">{aBit}</td>
                      <td className="py-1.5 px-2 text-cyan-300 font-bold">{aBasis}</td>
                      <td className={`py-1.5 px-2 ${eveIntercept ? 'text-red-400 font-bold' : 'text-slate-600'}`}>
                        {eveIntercept ? 'YES' : 'NO'}
                      </td>
                      <td className="py-1.5 px-2 text-slate-400">{eveB || '-'}</td>
                      <td className="py-1.5 px-2 text-purple-300 font-bold">{bBasis}</td>
                      <td className="py-1.5 px-2 text-purple-200">{bMeas}</td>
                      <td className={`py-1.5 px-2 font-bold ${basisMatch ? 'text-emerald-400' : 'text-slate-600'}`}>
                        {basisMatch ? 'MATCH' : 'DISCARD'}
                      </td>
                      <td className="py-1.5 px-2">
                        {basisMatch ? (
                          bitMatch ? (
                            <span className="text-emerald-400 font-bold">1 (OK)</span>
                          ) : (
                            <span className="text-red-400 font-bold">0 (ERROR)</span>
                          )
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
