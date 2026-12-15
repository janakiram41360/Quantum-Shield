import React from 'react';
import {
  BookOpen,
  Shield,
  Cpu,
  Lock,
  BrainCircuit,
  Info,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export const Documentation: React.FC = () => {
  return (
    <div className="space-y-8 py-2 max-w-5xl mx-auto">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-2">
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-cyan-400" />
            QUANTUM-SHIELD TECHNICAL SPECIFICATION & RESEARCH COMPENDIUM
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Comprehensive scientific foundations, mathematical derivations, protocols, and security guidelines
        </p>
      </div>

      {/* Section 1: Executive Summary */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          1. Problem Statement: Why Critical Infrastructure Demands Quantum Security
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          Critical infrastructure assets—such as smart electrical grids, nuclear power stations, and regional water supply networks—rely on SCADA and IEC 61850 GOOSE/SV communications. An unauthorized actuator command such as <code className="text-cyan-400 bg-slate-900 px-1 py-0.5 rounded">OPEN SUBSTATION VALVE #4</code> can initiate physical equipment destruction or cascading blackouts.
        </p>
        <p className="text-xs text-slate-300 leading-relaxed">
          Traditional public-key cryptosystems (RSA, ECDH) are vulnerable to future Cryptanalytically Relevant Quantum Computers (CRQCs) via Shor’s Algorithm and contemporary <b>"Harvest Now, Decrypt Later" (HNDL)</b> espionage attacks. Quantum Key Distribution (QKD) combined with Post-Quantum Cryptography offers forward-secure symmetric key distribution bounded by the laws of quantum mechanics.
        </p>
      </div>

      {/* Section 2: Mathematical Derivations */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Cpu className="w-4 h-4 text-purple-400" />
          2. BB84 Physics & Intercept-Resend Error Derivation
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          The BB84 protocol uses two mutually unbiased non-orthogonal bases:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-cyan-400 font-bold block mb-1">Computational Basis (Z):</span>
            <div>|0⟩ = [1, 0]ᵀ (Bit 0)</div>
            <div>|1⟩ = [0, 1]ᵀ (Bit 1, Pauli-X)</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-purple-400 font-bold block mb-1">Hadamard Superposition Basis (X):</span>
            <div>|+⟩ = 1/√2 (|0⟩ + |1⟩) (Bit 0, H-Gate)</div>
            <div>|−⟩ = 1/√2 (|0⟩ - |1⟩) (Bit 1, X+H Gates)</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-2">
          <span className="text-amber-400 font-bold block">Theoretical QBER Derivation Under Intercept-Resend:</span>
          <p className="text-slate-300">
            Suppose Eve intercepts with probability P_eve. When Alice and Bob choose matching bases:
          </p>
          <div className="pl-4 text-slate-400 space-y-1">
            <div>• With probability (1 - P_eve), Eve does not intercept → Error = 0.</div>
            <div>• With probability P_eve, Eve intercepts:</div>
            <div className="pl-4">
              <div>- 50% chance Eve guesses the same basis (e_E == a_A) → Bob receives correct bit → Error = 0.</div>
              <div>- 50% chance Eve chooses the conjugate basis (e_E ≠ a_A) → Wavefunction collapses → Bob measuring in a_A has 50% error probability.</div>
            </div>
            <div>• Error probability per intercepted qubit: 0.5 × 0 + 0.5 × 0.5 = 0.25 (25%).</div>
          </div>
          <div className="pt-2 text-cyan-300 font-bold text-sm">
            QBER_theoretical = 0.25 × P_eve
          </div>
          <p className="text-slate-400 font-sans text-[11px]">
            At 100% interception, QBER approaches 25.0%. The Shor-Preskill asymptotic security threshold is 11.0%. Any QBER exceeding 11.0% triggers an automated session abortion.
          </p>
        </div>
      </div>

      {/* Section 3: Important Scientific Honesty (Section 35 requirement) */}
      <div className="glass-panel p-6 rounded-2xl border border-amber-800/80 bg-gradient-to-b from-amber-950/20 to-slate-950 space-y-3">
        <h3 className="text-base font-bold text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          3. Technical Honesty & Scientific Disclaimers
        </h3>
        <div className="space-y-2 text-xs text-slate-300 leading-relaxed font-sans">
          <p>
            • <b>QKD Does Not Directly Encrypt Application Payloads</b>: QKD is strictly a <i>Key Establishment Mechanism</i>. Application packets (such as SCADA commands) are encrypted using standard classical ciphers (such as AES-256-GCM) with keys distilled from QKD.
          </p>
          <p>
            • <b>Classical Channel Authentication is Mandatory</b>: QKD requires an authenticated classical channel to prevent classical Man-in-the-Middle attacks. In production, this authentication is initialized using Post-Quantum Cryptography (PQC ML-DSA / Dilithium) or pre-shared keys.
          </p>
          <p>
            • <b>Security Thresholds</b>: The 11.0% threshold demonstrated here is an educational parameter based on asymptotic BB84 proofs. Real-world physical links encounter dark counts, dead times, and finite-key effects, commonly operating under 4–6% operational tolerances.
          </p>
          <p>
            • <b>QKD is Not "Unhackable"</b>: Rather, quantum mechanics provides a deterministic physical law guaranteeing that eavesdropping perturbations can be detected statistically above channel noise.
          </p>
        </div>
      </div>

      {/* Section 4: Future Roadmap (Section 36 requirement) */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          4. Future Engineering & Research Roadmap
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="font-bold text-cyan-400 block">• Satellite-to-Ground QKD</span>
            <p className="text-[11px] text-slate-400">Intercontinental quantum key distribution via low-Earth orbit (LEO) optical downlinks.</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="font-bold text-purple-400 block">• Continuous-Variable QKD (CV-QKD)</span>
            <p className="text-[11px] text-slate-400">Standard coherent telecom transceivers without requiring single-photon cryogenic detectors.</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="font-bold text-emerald-400 block">• Device-Independent QKD (DI-QKD)</span>
            <p className="text-[11px] text-slate-400">Bell-inequality CHSH violation proofs protecting against untrusted vendor hardware.</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="font-bold text-amber-400 block">• IEC 61850 Grid Integration</span>
            <p className="text-[11px] text-slate-400">Hardware-in-the-loop RTDS integration for direct substation transformer interlocks.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
