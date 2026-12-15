import React, { useState, useEffect } from 'react';
import {
  Workflow,
  Cpu,
  Layers,
  Sparkles,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Code
} from 'lucide-react';
import { inspectCircuit } from '../services/api';

export const CircuitExplorer: React.FC = () => {
  const [aliceBit, setAliceBit] = useState<number>(1);
  const [aliceBasis, setAliceBasis] = useState<string>('+');
  const [bobBasis, setBobBasis] = useState<string>('+');
  const [eveIntercepts, setEveIntercepts] = useState<boolean>(false);
  const [eveBasis, setEveBasis] = useState<string>('+');
  const [noise, setNoise] = useState<number>(0.0);

  const [circuitData, setCircuitData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loadCircuit = async () => {
    setIsLoading(true);
    try {
      const data = await inspectCircuit({
        alice_bit: aliceBit,
        alice_basis: aliceBasis,
        bob_basis: bobBasis,
        eve_intercepts: eveIntercepts,
        eve_basis: eveBasis,
        channel_noise: noise,
      });
      setCircuitData(data);
    } catch (e) {
      console.error("Failed to load circuit:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCircuit();
  }, [aliceBit, aliceBasis, bobBasis, eveIntercepts, eveBasis, noise]);

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-2">
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Workflow className="w-6 h-6 text-cyan-400" />
            QISKIT QUANTUM CIRCUIT EXPLORER
          </h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
            QISKIT 2.5
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Interactive quantum gate compilation, basis rotation unitaries, and state collapse simulation
        </p>
      </div>

      {/* Interactive Controls Deck */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400">
          <Sliders className="w-4 h-4" />
          <span>SYNTHESIS PARAMETERS</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 text-xs">
          {/* 1. Alice Bit */}
          <div className="space-y-2">
            <label className="text-slate-300 font-medium block">Alice Input Bit:</label>
            <div className="flex gap-2">
              {[0, 1].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setAliceBit(b)}
                  className={`flex-1 py-2 rounded-xl font-mono font-bold transition ${
                    aliceBit === b
                      ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Bit {b}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              {aliceBit === 0 ? 'Prepares ground state |0⟩' : 'Applies Pauli-X gate to invert'}
            </span>
          </div>

          {/* 2. Alice Basis */}
          <div className="space-y-2">
            <label className="text-slate-300 font-medium block">Alice Basis:</label>
            <div className="flex gap-2">
              {['+', '×'].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setAliceBasis(b)}
                  className={`flex-1 py-2 rounded-xl font-mono font-bold transition ${
                    aliceBasis === b
                      ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {b} ({b === '+' ? 'Z Basis' : 'X Basis'})
                </button>
              ))}
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              {aliceBasis === '+' ? 'Z: {|0⟩, |1⟩}' : 'X: {|+⟩, |−⟩} (H gate)'}
            </span>
          </div>

          {/* 3. Bob Basis */}
          <div className="space-y-2">
            <label className="text-slate-300 font-medium block">Bob Basis:</label>
            <div className="flex gap-2">
              {['+', '×'].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBobBasis(b)}
                  className={`flex-1 py-2 rounded-xl font-mono font-bold transition ${
                    bobBasis === b
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {b} ({b === '+' ? 'Z Basis' : 'X Basis'})
                </button>
              ))}
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              {aliceBasis === bobBasis ? 'Matching basis (Sifted)' : 'Conjugate mismatch (50% random)'}
            </span>
          </div>

          {/* 4. Eve Intercept */}
          <div className="space-y-2">
            <label className="text-slate-300 font-medium block">Eve Interception:</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEveIntercepts(false)}
                className={`flex-1 py-2 rounded-xl font-mono font-bold transition ${
                  !eveIntercepts
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                Disabled
              </button>
              <button
                type="button"
                onClick={() => setEveIntercepts(true)}
                className={`flex-1 py-2 rounded-xl font-mono font-bold transition ${
                  eveIntercepts
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                Enabled
              </button>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              {eveIntercepts ? 'Measures & re-prepares state' : 'Undisturbed quantum link'}
            </span>
          </div>

          {/* 5. Eve Basis (if active) */}
          <div className="space-y-2">
            <label className="text-slate-300 font-medium block">Eve Basis Choice:</label>
            <div className="flex gap-2">
              {['+', '×'].map((b) => (
                <button
                  key={b}
                  type="button"
                  disabled={!eveIntercepts}
                  onClick={() => setEveBasis(b)}
                  className={`flex-1 py-2 rounded-xl font-mono font-bold transition ${
                    !eveIntercepts
                      ? 'opacity-30 cursor-not-allowed bg-slate-900 text-slate-600 border border-slate-800'
                      : eveBasis === b
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {b} ({b === '+' ? 'Z' : 'X'})
                </button>
              ))}
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              {eveIntercepts ? (eveBasis === aliceBasis ? 'Guessed correctly' : 'Wrong basis (Perturbs state)') : 'Eve offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Compiled Circuit Output */}
      {circuitData && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">
                Compiled Qiskit Circuit Wireframe
              </h3>
            </div>
            <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
              <span>Depth: <b className="text-cyan-400">{circuitData.depth}</b></span>
              <span>Total Gates: <b className="text-purple-400">{circuitData.gates?.length || 0}</b></span>
            </div>
          </div>

          {/* ASCII Wireframe */}
          <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 overflow-x-auto shadow-inner">
            <pre className="font-mono text-xs text-cyan-300 leading-relaxed tracking-wider select-all whitespace-pre">
              {circuitData.ascii_diagram}
            </pre>
          </div>

          {/* Gate Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 font-bold block uppercase text-[10px]">Alice Gate Prep:</span>
              <p className="text-slate-300">
                {aliceBit === 1 ? 'X (NOT) Gate' : 'Identity (Ground |0⟩)'}
                {aliceBasis === '×' ? ' + Hadamard (H) Gate' : ''}
              </p>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 font-bold block uppercase text-[10px]">Eve Intercept Action:</span>
              <p className={eveIntercepts ? 'text-red-400' : 'text-slate-500'}>
                {eveIntercepts
                  ? `Measure in ${eveBasis === '+' ? 'Z' : 'X'} basis -> Collapses state -> Resend replacement state`
                  : 'Bypassed (Quantum channel undisturbed)'}
              </p>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 font-bold block uppercase text-[10px]">Bob Measurement:</span>
              <p className="text-purple-300">
                {bobBasis === '×' ? 'H Gate -> Measure on SPAD' : 'Computational Measure on SPAD'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mathematical Unitaries Reference Table */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Quantum Mechanical Unitary Matrices Reference
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="text-cyan-400 font-bold block">Pauli-X Gate (Bit-Flip Operator):</span>
            <pre className="text-slate-300 text-xs">
              X = |0⟩⟨1| + |1⟩⟨0| = [ 0  1 ]
                                    [ 1  0 ]
            </pre>
            <p className="text-[11px] text-slate-400 font-sans">
              Transforms |0⟩ → |1⟩ and |1⟩ → |0⟩. Applied when Alice's bit is 1.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="text-purple-400 font-bold block">Hadamard Gate (Basis Rotation Operator):</span>
            <pre className="text-slate-300 text-xs">
              H = (1/√2) * [ 1   1 ]
                           [ 1  -1 ]
            </pre>
            <p className="text-[11px] text-slate-400 font-sans">
              Rotates Computational basis {'{|0⟩, |1⟩}'} into Hadamard superposition basis {'{|+⟩, |−⟩}'}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
