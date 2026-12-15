import React from 'react';
import {
  Shield,
  Zap,
  Cpu,
  BrainCircuit,
  Lock,
  ArrowRight,
  Play,
  Layers,
  Network,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Scale
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (tab: string) => void;
  onLaunchDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onLaunchDemo }) => {
  return (
    <div className="space-y-12 py-4">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-b from-[#0a1329] via-[#080d1a] to-[#060913] p-8 md:p-14 text-center">
        {/* Glow Effects */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-24 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-800/80 text-cyan-300 text-xs font-mono tracking-wide">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>VNQFF-07 • QUANTUM KEY DISTRIBUTION FOR CRITICAL INFRASTRUCTURE</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            QUANTUM<span className="text-cyan-400 text-glow-cyan">-SHIELD</span>
          </h1>

          <p className="text-lg md:text-xl font-medium text-slate-300 max-w-2xl mx-auto">
            Defending Critical Infrastructure with Quantum-Secure Communication and AI Threat Detection
          </p>

          <p className="text-sm text-slate-400 max-w-3xl mx-auto leading-relaxed">
            A production-quality prototype powered by <span className="text-cyan-400 font-semibold">IBM Qiskit 2.5</span>.
            Demonstrating authentic BB84 quantum state preparation, conjugate basis reconciliation, intercept-resend attack detection,
            AES-256-GCM command interlock, and an <span className="text-purple-400 font-semibold">Isolation Forest AI Anomaly Detector</span> protecting
            smart power grids against advanced quantum adversaries.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigate('command_center')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] transition-all flex items-center gap-2"
            >
              <Activity className="w-4 h-4" />
              <span>OPEN COMMAND CENTER</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('comparison')}
              className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 font-semibold text-sm hover:bg-slate-800 hover:border-cyan-600 transition-all flex items-center gap-2"
            >
              <Scale className="w-4 h-4 text-cyan-400" />
              <span>COMPARE APPROACHES</span>
            </button>

            <button
              onClick={() => onNavigate('quantum_lab')}
              className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-semibold text-sm hover:bg-slate-800 hover:border-slate-600 transition-all flex items-center gap-2"
            >
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>START QUANTUM LAB</span>
            </button>

            <button
              onClick={() => onNavigate('attack_sim')}
              className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-semibold text-sm hover:bg-slate-800 hover:border-slate-600 transition-all flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span>RUN ATTACK SIMULATION</span>
            </button>

            <button
              onClick={onLaunchDemo}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold text-sm shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] transition-all flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>HACKATHON DEMO (90s)</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4 Pillars Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-6 rounded-2xl space-y-3 border-l-4 border-l-cyan-500">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-800 flex items-center justify-center text-cyan-400">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-white">Authentic Qiskit Engine</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Runs authentic Qiskit 2.5 quantum circuits. Simulates single photons in $|0\rangle, |1\rangle, |+\rangle, |-\rangle$ bases with state collapse.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-3 border-l-4 border-l-purple-500">
          <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-800 flex items-center justify-center text-purple-400">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-white">Explainable AI Threat Intel</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Isolation Forest ML model trained on 9 operational telemetry channels. Explains root causes of channel disturbance.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-3 border-l-4 border-l-emerald-500">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800 flex items-center justify-center text-emerald-400">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-white">Automated Command Interlock</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Distills 256-bit AES-GCM keys via HKDF. If QBER &gt; 11%, critical SCADA valve commands are blocked instantly.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-3 border-l-4 border-l-amber-500">
          <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-800 flex items-center justify-center text-amber-400">
            <Network className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-white">Smart Grid Digital Twin</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Visualizes Central Control Center (Alice) and Substation-4 (Bob) with dynamic Eve optical tap and photon disruption.
          </p>
        </div>
      </section>

      {/* Critical Infrastructure Story Banner */}
      <section className="glass-panel rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">
            CRITICAL INFRASTRUCTURE DEFENSE SCENARIO
          </span>
          <h3 className="text-xl font-bold text-white">
            Smart Power Grid: Central Control (Alice) ↔ Remote Substation (Bob)
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            In standard grid operations, an attacker tapping fiber lines can eavesdrop or forge control commands like
            <code className="text-cyan-300 bg-slate-900 px-1.5 py-0.5 rounded mx-1">OPEN SUBSTATION VALVE #4</code>.
            QUANTUM-SHIELD leverages quantum uncertainty: Eve's interception disturbs photon polarizations, surging QBER from 2% to 18.9%.
            The system catches the disturbance, discards the compromised key, and blocks the command before catastrophe strikes.
          </p>
        </div>
        <button
          onClick={() => onNavigate('digital_twin')}
          className="shrink-0 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs tracking-wide shadow-md shadow-cyan-600/30 transition flex items-center gap-2"
        >
          <span>VIEW DIGITAL TWIN</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};
