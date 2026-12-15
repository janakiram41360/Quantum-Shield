import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Play,
  AlertTriangle,
  Zap,
  Activity,
  CheckCircle2,
  XCircle,
  RotateCcw,
  RefreshCw,
  Cpu,
  BrainCircuit,
  Lock
} from 'lucide-react';
import { AttackProfile, AttackResult } from '../types';
import { fetchAttackProfiles, runAttackSimulation } from '../services/api';

interface AttackSimulatorProps {
  onAttackExecuted?: (res: AttackResult) => void;
}

export const AttackSimulator: React.FC<AttackSimulatorProps> = ({ onAttackExecuted }) => {
  const [profiles, setProfiles] = useState<AttackProfile[]>([]);
  const [selectedAttackId, setSelectedAttackId] = useState<string>("intercept_resend");
  const [attackResult, setAttackResult] = useState<AttackResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    fetchAttackProfiles()
      .then(setProfiles)
      .catch((err) => console.error("Failed to load attack profiles:", err));
  }, []);

  const handleExecuteAttack = async () => {
    setIsRunning(true);
    try {
      const res = await runAttackSimulation({
        attack_type: selectedAttackId,
        num_qubits: 100,
        command_text: "REDUCE POWER OUTPUT TO 70%",
      });
      setAttackResult(res);
      if (onAttackExecuted) {
        onAttackExecuted(res);
      }
    } catch (e) {
      console.error("Attack simulation failed:", e);
    } finally {
      setIsRunning(false);
    }
  };

  const currentProfile = profiles.find((p) => p.id === selectedAttackId) || profiles[0];

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-red-400" />
            CYBER ATTACK SIMULATOR
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Evaluate physical quantum channel attacks, classical MITM, and detector blinding vectors
          </p>
        </div>

        <button
          onClick={handleExecuteAttack}
          disabled={isRunning}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold text-xs tracking-wider shadow-lg shadow-red-600/30 disabled:opacity-50 transition flex items-center gap-2"
        >
          {isRunning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>LAUNCHING ATTACK...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>SIMULATE SELECTED ATTACK</span>
            </>
          )}
        </button>
      </div>

      {/* 6 Attack Profiles Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {profiles.map((p) => {
          const isSelected = selectedAttackId === p.id;
          const isCritical = p.severity === 'CRITICAL';
          const isHigh = p.severity === 'HIGH';

          return (
            <button
              key={p.id}
              onClick={() => setSelectedAttackId(p.id)}
              className={`p-4 rounded-xl border text-left transition-all ${
                isSelected
                  ? 'bg-gradient-to-br from-slate-900 to-[#181124] border-red-500 shadow-lg shadow-red-950/40 ring-1 ring-red-500/50'
                  : 'bg-slate-900/60 border-slate-800 hover:bg-slate-900 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                  isCritical ? 'bg-red-950 text-red-400 border border-red-800' :
                  isHigh ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                  'bg-emerald-950 text-emerald-400 border border-emerald-800'
                }`}>
                  {p.severity}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  Eve: {(p.eve_probability * 100).toFixed(0)}%
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mb-1">{p.name}</h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{p.description}</p>
            </button>
          );
        })}
      </div>

      {/* Attack Evaluation Breakdown Card (Section 18 requirement) */}
      {attackResult && (
        <div className="glass-panel p-6 rounded-2xl border border-red-800/80 space-y-6 bg-gradient-to-b from-red-950/20 to-slate-950">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <h3 className="text-base font-bold text-white">
                Attack Response Analysis: {attackResult.attack_summary.attack_name}
              </h3>
            </div>
            <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
              attackResult.attack_summary.final_system_decision === 'COMMAND_BLOCKED'
                ? 'bg-red-950 border-red-700 text-red-300'
                : 'bg-emerald-950 border-emerald-700 text-emerald-300'
            }`}>
              {attackResult.attack_summary.final_system_decision}
            </span>
          </div>

          {/* 5 Response Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* 1. Attack Name */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">ATTACK VECTOR</span>
              <span className="text-sm font-bold text-slate-200 mt-1 block">
                {attackResult.attack_summary.attack_name}
              </span>
            </div>

            {/* 2. Severity */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">SEVERITY LEVEL</span>
              <span className="text-sm font-bold text-red-400 mt-1 block">
                {attackResult.attack_summary.severity}
              </span>
            </div>

            {/* 3. QBER Impact */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">QBER IMPACT</span>
              <span className="text-sm font-bold text-red-400 mt-1 block font-mono">
                {attackResult.attack_summary.qber_impact}
              </span>
            </div>

            {/* 4. AI Threat Score */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">AI THREAT SCORE</span>
              <span className="text-sm font-bold text-purple-400 mt-1 block font-mono">
                {attackResult.experiment.ai_threat.threat_score}/100 ({attackResult.experiment.ai_threat.classification})
              </span>
            </div>

            {/* 5. System Decision */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">FINAL ACTION</span>
              <span className={`text-sm font-bold mt-1 block font-mono ${
                attackResult.attack_summary.final_system_decision === 'COMMAND_BLOCKED' ? 'text-red-400' : 'text-emerald-400'
              }`}>
                {attackResult.attack_summary.final_system_decision}
              </span>
            </div>
          </div>

          {/* Detailed Response Explanations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            {/* QKD Layer Response */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center space-x-2 text-cyan-400 font-bold">
                <Cpu className="w-4 h-4" />
                <span>QKD PHYSICAL LAYER RESPONSE:</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                {attackResult.attack_summary.qkd_response}
              </p>
            </div>

            {/* AI Layer Response */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center space-x-2 text-purple-400 font-bold">
                <BrainCircuit className="w-4 h-4" />
                <span>AI THREAT DETECTION RESPONSE:</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                {attackResult.attack_summary.ai_response}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
