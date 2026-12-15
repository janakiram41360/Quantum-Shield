import React from 'react';
import {
  Layers,
  Cpu,
  Shield,
  BrainCircuit,
  Lock,
  Database,
  Network,
  ArrowDown,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export const SystemArchitecture: React.FC = () => {
  return (
    <div className="space-y-8 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-2">
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-cyan-400" />
            SYSTEM ARCHITECTURE & HYBRID DEFENSE TOPOLOGY
          </h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
            DEFENSE IN DEPTH
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          High-performance distributed orchestrator connecting quantum physics, classical ciphers, and machine learning
        </p>
      </div>

      {/* Layered Flow Diagram (Section 27) */}
      <div className="glass-panel p-8 rounded-2xl border border-slate-800 space-y-6">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Network className="w-4 h-4 text-cyan-400" />
          End-to-End Execution Flow Pipeline
        </h3>

        <div className="flex flex-col items-center space-y-4 max-w-3xl mx-auto">
          {/* Level 1: Frontend */}
          <div className="w-full glass-panel p-4 rounded-xl border border-cyan-700/80 text-center bg-cyan-950/20">
            <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold block">CLIENT PRESENTATION TIER</span>
            <span className="text-sm font-bold text-white">React 19 + Vite + TypeScript + Tailwind + Recharts</span>
            <p className="text-[11px] text-slate-400 mt-0.5">Real-time telemetry rendering, QBER gauges, circuit ASCII wireframes, Hackathon Demo runner</p>
          </div>

          <ArrowDown className="w-5 h-5 text-cyan-400" />

          {/* Level 2: FastAPI */}
          <div className="w-full glass-panel p-4 rounded-xl border border-sky-700/80 text-center bg-sky-950/20">
            <span className="text-[10px] font-mono uppercase text-sky-400 font-bold block">API GATEWAY & ROUTING</span>
            <span className="text-sm font-bold text-white">FastAPI Async Core (Python 3.14 + Uvicorn)</span>
            <p className="text-[11px] text-slate-400 mt-0.5">Pydantic validation, CORS middleware, REST endpoints, JSON serialization</p>
          </div>

          <ArrowDown className="w-5 h-5 text-sky-400" />

          {/* Level 3: Security Orchestrator */}
          <div className="w-full glass-panel p-5 rounded-xl border border-purple-700/80 text-center bg-purple-950/20 space-y-3">
            <span className="text-[10px] font-mono uppercase text-purple-400 font-bold block">CENTRAL SECURITY ORCHESTRATOR</span>
            <span className="text-base font-bold text-white">Quantum-Classical Interlock & Policy Engine</span>

            {/* Sub-engines Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono pt-2">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-cyan-400 font-bold block">QKD Engine</span>
                <span className="text-[10px] text-slate-400">BB84 Protocol</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-purple-400 font-bold block">AI Threat Engine</span>
                <span className="text-[10px] text-slate-400">Isolation Forest</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-emerald-400 font-bold block">Crypto Engine</span>
                <span className="text-[10px] text-slate-400">AES-256-GCM</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-amber-400 font-bold block">SQLite Storage</span>
                <span className="text-[10px] text-slate-400">Telemetry & Events</span>
              </div>
            </div>
          </div>

          <ArrowDown className="w-5 h-5 text-purple-400" />

          {/* Level 4: Quantum Backend */}
          <div className="w-full glass-panel p-4 rounded-xl border border-blue-700/80 text-center bg-blue-950/20">
            <span className="text-[10px] font-mono uppercase text-blue-400 font-bold block">QUANTUM HARDWARE & SIMULATION TIER</span>
            <span className="text-sm font-bold text-white">Qiskit 2.5 StatevectorSampler ↔ IBM Quantum Cloud Hardware</span>
            <p className="text-[11px] text-slate-400 mt-0.5">Unitary state preparation, basis transformations, Pauli operators, single-photon measurement</p>
          </div>
        </div>
      </div>

      {/* 4-Layer Hybrid Cryptographic Model (Section 17 requirement) */}
      <div className="glass-panel p-8 rounded-2xl border border-slate-800 space-y-6">
        <div>
          <span className="text-xs font-mono text-purple-400 uppercase font-semibold">POST-QUANTUM CRYPTOGRAPHY AWARENESS</span>
          <h3 className="text-lg font-bold text-white mt-1">
            QKD + PQC Hybrid Defense Architecture for Critical Infrastructure
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Realistic production deployments combine quantum physical-layer mechanics with post-quantum mathematical hardness:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* Layer 1: Quantum */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 border-t-4 border-t-cyan-500">
            <div className="flex items-center space-x-2 text-cyan-400 font-bold">
              <Cpu className="w-4 h-4" />
              <span>1. Quantum Layer</span>
            </div>
            <p className="text-slate-300 font-mono text-[11px]">QKD (BB84 / Decoy-State)</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Provides physical-layer symmetric key establishment with unconditional forward secrecy based on quantum physics.
            </p>
          </div>

          {/* Layer 2: PQC */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 border-t-4 border-t-purple-500">
            <div className="flex items-center space-x-2 text-purple-400 font-bold">
              <Shield className="w-4 h-4" />
              <span>2. Cryptographic Layer</span>
            </div>
            <p className="text-slate-300 font-mono text-[11px]">PQC (ML-KEM / ML-DSA)</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Provides post-quantum authentication for the classical channel (Wegman-Carter MAC initial keying) preventing classical MITM attacks.
            </p>
          </div>

          {/* Layer 3: Data */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 border-t-4 border-t-emerald-500">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold">
              <Lock className="w-4 h-4" />
              <span>3. Data Payload Layer</span>
            </div>
            <p className="text-slate-300 font-mono text-[11px]">AES-256-GCM / ChaCha20</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              High-throughput authenticated symmetric encryption for SCADA grid commands. AES-256 is quantum-safe (128-bit post-Grover security).
            </p>
          </div>

          {/* Layer 4: Monitoring */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 border-t-4 border-t-amber-500">
            <div className="flex items-center space-x-2 text-amber-400 font-bold">
              <BrainCircuit className="w-4 h-4" />
              <span>4. Monitoring Layer</span>
            </div>
            <p className="text-slate-300 font-mono text-[11px]">Isolation Forest AI</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Real-time statistical anomaly monitoring, detector blinding detection, and automated command blocking interlock.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
