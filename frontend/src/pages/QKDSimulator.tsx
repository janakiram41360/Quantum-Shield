import React, { useState } from 'react';
import {
  Binary,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Play,
  RotateCcw,
  Check,
  X,
  Zap,
  Info
} from 'lucide-react';
import { QKDResult } from '../types';

interface QKDSimulatorProps {
  currentResult: QKDResult | null;
  onRunSimulation: (params: any) => Promise<void>;
  isLoading: boolean;
}

export const QKDSimulator: React.FC<QKDSimulatorProps> = ({
  currentResult,
  onRunSimulation,
  isLoading,
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const sampleLength = 24;

  const steps = [
    { num: 1, title: "Step 1 — Alice Bit Generation", desc: "Alice generates true random classical bits {0, 1}" },
    { num: 2, title: "Step 2 — Alice Basis Selection", desc: "Alice randomly chooses conjugate bases: Z (+) or X (×)" },
    { num: 3, title: "Step 3 — State Preparation (Qiskit)", desc: "Qiskit maps bits to |0⟩, |1⟩, |+⟩, |−⟩ single-photon states" },
    { num: 4, title: "Step 4 — Channel Transmission & Eve", desc: "Photons travel over quantum fiber. Eve may intercept-resend" },
    { num: 5, title: "Step 5 — Bob Measurement", desc: "Bob chooses random bases and collapses states with detectors" },
    { num: 6, title: "Step 6 — Public Basis Sifting", desc: "Alice & Bob compare bases over classical authenticated channel" },
    { num: 7, title: "Step 7 — QBER & Key Distillation", desc: "Calculate QBER. Accept if <= 11%, else abort" },
  ];

  if (!currentResult) {
    return (
      <div className="glass-panel p-8 rounded-2xl text-center space-y-4">
        <Binary className="w-10 h-10 text-cyan-400 mx-auto" />
        <h3 className="text-base font-bold text-white">No Active BB84 Simulation Session</h3>
        <p className="text-xs text-slate-400">Initialize a simulation run to step through the protocol stages.</p>
        <button
          onClick={() => onRunSimulation({ num_qubits: 50, eve_probability: 0.0 })}
          className="px-4 py-2 rounded-xl bg-cyan-600 text-white font-semibold text-xs tracking-wide"
        >
          Initialize BB84 Run
        </button>
      </div>
    );
  }

  const aliceBits = currentResult.alice.raw_bits.slice(0, sampleLength);
  const aliceBases = currentResult.alice.bases.slice(0, sampleLength);
  const bobBases = currentResult.bob.bases.slice(0, sampleLength);
  const bobMeasurements = currentResult.bob.measurements.slice(0, sampleLength);
  const eveIntercepted = currentResult.eve.intercepted_flags.slice(0, sampleLength);

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Binary className="w-6 h-6 text-cyan-400" />
            BB84 PROTOCOL STEP-BY-STEP SIMULATOR
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Interactive breakdown of Bennett & Brassard (1984) quantum key distribution
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
            disabled={activeStep === 1}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs font-mono text-cyan-400 font-bold px-2">
            Step {activeStep} / 7
          </span>
          <button
            onClick={() => setActiveStep((prev) => Math.min(7, prev + 1))}
            disabled={activeStep === 7}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Stepper Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {steps.map((s) => (
          <button
            key={s.num}
            onClick={() => setActiveStep(s.num)}
            className={`p-2.5 rounded-xl border text-left transition ${
              activeStep === s.num
                ? 'bg-cyan-950/80 border-cyan-700 text-cyan-300 shadow-md shadow-cyan-900/30'
                : 'bg-slate-900/50 border-slate-800/80 text-slate-400 hover:bg-slate-900'
            }`}
          >
            <div className="text-[10px] font-mono uppercase font-bold">Step {s.num}</div>
            <div className="text-xs font-semibold truncate mt-0.5">{s.title.split('—')[1]}</div>
          </button>
        ))}
      </div>

      {/* Active Step Explainer Card */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        <div>
          <span className="text-xs font-mono text-cyan-400 uppercase font-semibold">
            {steps[activeStep - 1].title}
          </span>
          <h3 className="text-lg font-bold text-white mt-1">
            {steps[activeStep - 1].desc}
          </h3>
        </div>

        {/* Visual Bitstream Pipeline */}
        <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-800 font-mono text-xs">
          {/* Row 1: Alice Bits */}
          <div className="space-y-1">
            <span className="text-slate-500 text-[10px] block uppercase">1. Alice Raw Bits:</span>
            <div className="flex gap-1 overflow-x-auto py-1">
              {aliceBits.map((b, i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs shrink-0 ${
                    activeStep >= 1 ? 'bg-cyan-950 border border-cyan-700 text-cyan-300' : 'bg-slate-900 text-slate-600'
                  }`}
                >
                  {b}
                </div>
              ))}
            </div>
          </div>

          {/* Row 2: Alice Bases */}
          <div className="space-y-1">
            <span className="text-slate-500 text-[10px] block uppercase">2. Alice Bases (+ / ×):</span>
            <div className="flex gap-1 overflow-x-auto py-1">
              {aliceBases.map((b, i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs shrink-0 ${
                    activeStep >= 2 ? 'bg-sky-950 border border-sky-700 text-sky-300' : 'bg-slate-900 text-slate-600'
                  }`}
                >
                  {b}
                </div>
              ))}
            </div>
          </div>

          {/* Row 3: Quantum State Prepared */}
          <div className="space-y-1">
            <span className="text-slate-500 text-[10px] block uppercase">3. Qiskit State Prep:</span>
            <div className="flex gap-1 overflow-x-auto py-1">
              {aliceBits.map((b, i) => {
                const basis = aliceBases[i];
                const state = basis === '+' ? (b === 0 ? '|0⟩' : '|1⟩') : (b === 0 ? '|+⟩' : '|−⟩');
                return (
                  <div
                    key={i}
                    className={`w-7 h-7 rounded flex items-center justify-center font-bold text-[10px] shrink-0 ${
                      activeStep >= 3 ? 'bg-purple-950 border border-purple-700 text-purple-300' : 'bg-slate-900 text-slate-600'
                    }`}
                  >
                    {state}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 4: Eve Interception */}
          <div className="space-y-1">
            <span className="text-slate-500 text-[10px] block uppercase">4. Eve Optical Tap:</span>
            <div className="flex gap-1 overflow-x-auto py-1">
              {eveIntercepted.map((intercept, i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded flex items-center justify-center font-bold text-[10px] shrink-0 ${
                    activeStep >= 4
                      ? (intercept ? 'bg-red-950 border border-red-700 text-red-300 animate-pulse' : 'bg-slate-900 border border-slate-800 text-slate-600')
                      : 'bg-slate-900 text-slate-700'
                  }`}
                >
                  {intercept ? 'EVE' : '—'}
                </div>
              ))}
            </div>
          </div>

          {/* Row 5: Bob Bases */}
          <div className="space-y-1">
            <span className="text-slate-500 text-[10px] block uppercase">5. Bob Bases (+ / ×):</span>
            <div className="flex gap-1 overflow-x-auto py-1">
              {bobBases.map((b, i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs shrink-0 ${
                    activeStep >= 5 ? 'bg-indigo-950 border border-indigo-700 text-indigo-300' : 'bg-slate-900 text-slate-600'
                  }`}
                >
                  {b}
                </div>
              ))}
            </div>
          </div>

          {/* Row 6: Bob Measurements */}
          <div className="space-y-1">
            <span className="text-slate-500 text-[10px] block uppercase">6. Bob Measured Bits:</span>
            <div className="flex gap-1 overflow-x-auto py-1">
              {bobMeasurements.map((b, i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs shrink-0 ${
                    activeStep >= 5 ? 'bg-blue-950 border border-blue-700 text-blue-300' : 'bg-slate-900 text-slate-600'
                  }`}
                >
                  {b}
                </div>
              ))}
            </div>
          </div>

          {/* Row 7: Sifted Key Output */}
          <div className="space-y-1 pt-2 border-t border-slate-800">
            <span className="text-slate-400 text-[10px] block uppercase font-bold">
              7. Sifted Key (Matching Bases Only):
            </span>
            <div className="flex gap-1 overflow-x-auto py-1">
              {aliceBits.map((b, i) => {
                const match = aliceBases[i] === bobBases[i];
                const bitMatches = b === bobMeasurements[i];
                return (
                  <div
                    key={i}
                    className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs shrink-0 ${
                      activeStep >= 6
                        ? (match
                            ? (bitMatches
                                ? 'bg-emerald-950 border border-emerald-500 text-emerald-300'
                                : 'bg-red-950 border border-red-500 text-red-300')
                            : 'bg-slate-900/30 border border-slate-800/50 text-slate-700')
                        : 'bg-slate-900 text-slate-700'
                    }`}
                  >
                    {activeStep >= 6 && match ? b : '×'}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Math & Rule Callout for Active Step */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
          <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          {activeStep === 1 && (
            <p>
              Alice's raw bits are generated using quantum or cryptographic random numbers. These bits represent the raw entropy seed before state preparation.
            </p>
          )}
          {activeStep === 2 && (
            <p>
              Alice randomly selects between two non-orthogonal conjugate bases: Computational Z ({'+'}) with eigenvectors &#123;|0⟩, |1⟩&#125; and Hadamard X ({'×'}) with eigenvectors &#123;|+⟩, |−⟩&#125;.
            </p>
          )}
          {activeStep === 3 && (
            <p>
              Qiskit gates are applied: If bit=1 in Z basis, an <code className="text-cyan-400">X gate</code> is applied. If X basis, a <code className="text-cyan-400">Hadamard (H) gate</code> is applied.
            </p>
          )}
          {activeStep === 4 && (
            <p>
              If Eve intercepts, she must guess a measurement basis. If Eve guesses the wrong conjugate basis (50% probability), she permanently collapses the wavefunction, injecting errors!
            </p>
          )}
          {activeStep === 5 && (
            <p>
              Bob chooses his measurement basis independently. If Bob chooses Hadamard X, he applies an <code className="text-purple-400">H gate</code> before measurement on his single-photon detector.
            </p>
          )}
          {activeStep === 6 && (
            <p>
              Public Sifting: Alice and Bob publicly announce bases through an authenticated classical channel. Positions with matching bases are retained (~50% efficiency); differing bases are discarded.
            </p>
          )}
          {activeStep === 7 && (
            <p>
              Alice and Bob compare a test sample to calculate QBER = (errors / total sifted). If QBER &lt;= 11.0%, they proceed to HKDF privacy amplification and AES-256-GCM. If QBER &gt; 11.0%, they abort!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
