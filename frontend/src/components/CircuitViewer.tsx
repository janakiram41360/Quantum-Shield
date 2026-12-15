import React, { useState } from 'react';
import { RepresentativeCircuit } from '../types';
import { Layers, Eye, Code, Zap, AlertTriangle } from 'lucide-react';

interface CircuitViewerProps {
  circuits: RepresentativeCircuit[];
}

export const CircuitViewer: React.FC<CircuitViewerProps> = ({ circuits }) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'ascii' | 'gates'>('ascii');

  if (!circuits || circuits.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-xl text-center text-slate-400">
        <p className="text-sm">Run a QKD simulation to view compiled Qiskit circuits.</p>
      </div>
    );
  }

  const currentCircuit = circuits[selectedIdx] || circuits[0];

  return (
    <div className="glass-panel rounded-xl overflow-hidden border border-slate-800">
      {/* Header with Qubit Selector */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              Qiskit Quantum Circuit
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                Qiskit 2.5.2
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Compiled gate sequence for BB84 photon preparation & measurement
            </p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center space-x-2">
          <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex text-xs">
            <button
              onClick={() => setViewMode('ascii')}
              className={`px-3 py-1 rounded-md transition-all ${
                viewMode === 'ascii' ? 'bg-cyan-600 text-white font-medium shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ASCII Wireframe
            </button>
            <button
              onClick={() => setViewMode('gates')}
              className={`px-3 py-1 rounded-md transition-all ${
                viewMode === 'gates' ? 'bg-cyan-600 text-white font-medium shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Gate Decomposition
            </button>
          </div>
        </div>
      </div>

      {/* Qubit Selector Tabs */}
      <div className="px-4 py-2 border-b border-slate-800/80 bg-slate-950/40 flex items-center space-x-2 overflow-x-auto">
        <span className="text-xs text-slate-500 font-mono shrink-0">Select Qubit:</span>
        {circuits.map((c, i) => (
          <button
            key={i}
            onClick={() => setSelectedIdx(i)}
            className={`px-3 py-1 rounded-md text-xs font-mono shrink-0 transition-all flex items-center space-x-1.5 ${
              selectedIdx === i
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-700 font-semibold'
                : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <span>Qubit #{c.qubit_index}</span>
            {c.eve_intercepted && (
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block animate-ping" title="Intercepted by Eve" />
            )}
          </button>
        ))}
      </div>

      {/* Circuit Metadata Pill Grid */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 bg-slate-900/30 text-xs border-b border-slate-800/60">
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block font-mono">Alice Bit</span>
          <span className="font-mono text-base font-bold text-cyan-400">{currentCircuit.alice_bit}</span>
        </div>
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block font-mono">Alice Basis</span>
          <span className="font-mono text-base font-bold text-cyan-300">
            {currentCircuit.alice_basis} ({currentCircuit.alice_basis === '+' ? 'Computational Z' : 'Hadamard X'})
          </span>
        </div>
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block font-mono">Bob Basis</span>
          <span className="font-mono text-base font-bold text-purple-300">
            {currentCircuit.bob_basis} ({currentCircuit.bob_basis === '+' ? 'Computational Z' : 'Hadamard X'})
          </span>
        </div>
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block font-mono">Basis Match?</span>
          <span className={`font-mono text-base font-bold ${
            currentCircuit.alice_basis === currentCircuit.bob_basis ? 'text-emerald-400' : 'text-slate-500'
          }`}>
            {currentCircuit.alice_basis === currentCircuit.bob_basis ? 'YES (Sifted)' : 'NO (Discarded)'}
          </span>
        </div>
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block font-mono">Eve Intercept</span>
          <span className={`font-mono text-base font-bold ${
            currentCircuit.eve_intercepted ? 'text-red-400' : 'text-slate-500'
          }`}>
            {currentCircuit.eve_intercepted ? `YES (${currentCircuit.eve_basis || 'Random'})` : 'NO'}
          </span>
        </div>
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block font-mono">Circuit Depth</span>
          <span className="font-mono text-base font-bold text-slate-200">{currentCircuit.depth}</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-4">
        {viewMode === 'ascii' ? (
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto">
            <pre className="font-mono text-xs text-cyan-300 leading-relaxed tracking-wider select-all whitespace-pre">
              {currentCircuit.ascii_diagram}
            </pre>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-xs text-slate-400 font-mono">Sequential Quantum Gate Execution Flow:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              {currentCircuit.gates.map((g, gIdx) => (
                <div
                  key={gIdx}
                  className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-[10px] font-mono flex items-center justify-center text-slate-400">
                      {gIdx + 1}
                    </span>
                    <div>
                      <span className="font-mono font-bold text-sm text-cyan-400">{g.name}</span>
                      <span className="text-[10px] text-slate-500 block">
                        Qubit {g.qubits.join(', ')}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                    {g.name === 'MEASURE' ? 'COLLAPSE' : 'UNITARY'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
