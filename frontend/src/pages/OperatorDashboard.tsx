import React, { useState } from 'react';
import {
  Send,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Droplets,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  BrainCircuit,
  Radio,
  History,
  FlaskConical,
  Scale,
  ArrowRight,
  Eye,
  EyeOff,
  Users
} from 'lucide-react';
import { QKDResult } from '../types';

interface OperatorDashboardProps {
  currentResult: QKDResult | null;
  onRunSimulation: (params: any) => Promise<void>;
  isLoading: boolean;
  onNavigate: (tab: string) => void;
}

interface DispatchLogItem {
  id: number;
  time: string;
  facility: string;
  command: string;
  conditionLabel: string;
  delivered: boolean;
  interferencePct: number;
  aiScore: number;
}

const FACILITIES = [
  {
    id: 'substation',
    name: 'Power Grid Substation #4',
    type: 'High-Voltage Electricity',
    icon: Zap,
    color: 'cyan',
    presets: [
      'OPEN SUBSTATION VALVE #4',
      'REDUCE POWER OUTPUT TO 70%',
      'SYNCHRONIZE FREQUENCY TO 60.00 HZ',
    ],
  },
  {
    id: 'water',
    name: 'Metro Water Plant #2',
    type: 'Municipal Water Supply',
    icon: Droplets,
    color: 'blue',
    presets: [
      'CLOSE SPILLWAY INTAKE GATE',
      'SET PUMP PRESSURE TO 65%',
      'ACTIVATE BACKUP FILTRATION',
    ],
  },
  {
    id: 'hospital',
    name: 'Regional Hospital Microgrid',
    type: 'Emergency Medical Power',
    icon: Building2,
    color: 'emerald',
    presets: [
      'SWITCH TO EMERGENCY GENERATOR',
      'LOCK CRITICAL ICU POWER BUS',
      'RESTORE MAIN UTILITY FEED',
    ],
  },
];

const LINE_CONDITIONS = [
  {
    id: 'clean',
    label: 'Clean Fiber Line (Normal Day)',
    desc: 'No hackers or cable tampering on the line.',
    eve: 0.0,
    noise: 0.01,
    badge: 'SAFE',
    tone: 'emerald',
  },
  {
    id: 'weather',
    label: 'Mild Weather / Ground Vibration',
    desc: 'Light natural noise on underground fiber (~2%), no attacker.',
    eve: 0.0,
    noise: 0.02,
    badge: 'MILD NOISE',
    tone: 'amber',
  },
  {
    id: 'wiretap',
    label: 'Hacker Wiretap on Fiber Cable',
    desc: 'Someone secretly attached a device to spy on your orders.',
    eve: 0.65,
    noise: 0.01,
    badge: 'ATTACK ACTIVE',
    tone: 'red',
  },
  {
    id: 'full_tap',
    label: 'Heavy Interception Attack',
    desc: 'Attacker intercepts and tries to read 100% of transmissions.',
    eve: 1.0,
    noise: 0.02,
    badge: 'CRITICAL ATTACK',
    tone: 'red',
  },
];

export const OperatorDashboard: React.FC<OperatorDashboardProps> = ({
  currentResult,
  onRunSimulation,
  isLoading,
  onNavigate,
}) => {
  const [selectedFacility, setSelectedFacility] = useState(FACILITIES[0]);
  const [commandText, setCommandText] = useState<string>('OPEN SUBSTATION VALVE #4');
  const [lineCondition, setLineCondition] = useState(LINE_CONDITIONS[0]);
  const [showScrambledDetails, setShowScrambledDetails] = useState<boolean>(false);
  const [dispatchLog, setDispatchLog] = useState<DispatchLogItem[]>([
    {
      id: 1,
      time: 'Initial Check',
      facility: 'Power Grid Substation #4',
      command: 'SYNCHRONIZE FREQUENCY TO 60.00 HZ',
      conditionLabel: 'Clean Fiber Line (Normal Day)',
      delivered: true,
      interferencePct: 1.9,
      aiScore: 14,
    },
  ]);

  const handleFacilityChange = (fac: typeof FACILITIES[0]) => {
    setSelectedFacility(fac);
    setCommandText(fac.presets[0]);
  };

  const handleSendOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!commandText.trim()) return;

    await onRunSimulation({
      num_qubits: 100,
      eve_probability: lineCondition.eve,
      channel_noise: lineCondition.noise,
      command_text: commandText.trim(),
    });

    // Determine outcome based on the selected physical condition (live result updates right away too)
    const nowStr = new Date().toLocaleTimeString();
    const expectedBlocked = lineCondition.eve >= 0.45;
    setDispatchLog((prev) => [
      {
        id: Date.now(),
        time: nowStr,
        facility: selectedFacility.name,
        command: commandText.trim(),
        conditionLabel: lineCondition.label,
        delivered: !expectedBlocked,
        interferencePct: lineCondition.eve > 0 ? Number((lineCondition.eve * 25).toFixed(1)) : Number((lineCondition.noise * 100).toFixed(1)),
        aiScore: lineCondition.eve > 0 ? 91 : 14,
      },
      ...prev.slice(0, 7),
    ]);
  };

  const isBlocked = currentResult ? !currentResult.crypto?.authorized : false;
  const interferencePct = currentResult ? currentResult.qber.percentage : 1.9;
  const aiScore = currentResult ? currentResult.ai_threat.threat_score : 14;
  const aiReasons = currentResult?.ai_threat?.reasons || [];
  const sentCommand = currentResult?.crypto?.plaintext_command || commandText;
  const scrambledPreview = currentResult?.crypto?.ciphertext_hex || null;
  const unlockedCommand = currentResult?.crypto?.decrypted_command || null;

  return (
    <div className="space-y-6 py-2">
      {/* User-Friendly Hero Header */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0a1628] via-[#0b1322] to-[#0a1628] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold uppercase">
              Control Room Operator View
            </span>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold uppercase">
              No Quantum Knowledge Required
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Critical Infrastructure Control & Safety Center
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl">
            Send operational orders to your power substations, water plants, or hospital grids. Every order is automatically checked for cable spying and blocked before reaching equipment if someone tampers with the line.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            onClick={() => onNavigate('three_system_live')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            <span>3-Laptop Live Mode</span>
          </button>
          <button
            onClick={() => onNavigate('user_tests')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition flex items-center gap-2"
          >
            <FlaskConical className="w-4 h-4" />
            <span>Run Safety Test Cases</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onNavigate('comparison')}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-bold text-xs transition flex items-center gap-2"
          >
            <Scale className="w-4 h-4" />
            <span>Why Better Than Old Security?</span>
          </button>
        </div>
      </div>

      {/* Simple 4-Card Operational Status Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`glass-panel p-4 rounded-xl border-l-4 ${
            isBlocked ? 'border-l-red-500 bg-red-950/20' : 'border-l-emerald-500 bg-emerald-950/10'
          }`}
        >
          <span className="text-xs text-slate-400 block">1. Fiber Line Safety</span>
          <span
            className={`text-lg font-extrabold mt-1 block ${
              isBlocked ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            {isBlocked ? 'TAMPERING CAUGHT' : 'SAFE & CLEAR'}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            {isBlocked ? 'Spying disturbed the optical cable' : 'No unauthorized listening found'}
          </span>
        </div>

        <div className="glass-panel p-4 rounded-xl border-l-4 border-l-cyan-500">
          <span className="text-xs text-slate-400 block">2. Measured Cable Interference</span>
          <span
            className={`text-lg font-extrabold mt-1 block ${
              interferencePct > 11 ? 'text-red-400' : 'text-cyan-400'
            }`}
          >
            {interferencePct.toFixed(1)}% <span className="text-xs font-normal text-slate-400">(Limit: 11%)</span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            {interferencePct > 11 ? 'Crossed safe limit — key destroyed' : 'Well within safe operating range'}
          </span>
        </div>

        <div className="glass-panel p-4 rounded-xl border-l-4 border-l-purple-500">
          <span className="text-xs text-slate-400 block">3. AI Risk Assessment</span>
          <span
            className={`text-lg font-extrabold mt-1 block ${
              aiScore >= 70 ? 'text-red-400' : aiScore >= 40 ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {aiScore} / 100{' '}
            <span className="text-xs font-semibold">
              ({aiScore >= 70 ? 'High Risk' : aiScore >= 40 ? 'Suspicious' : 'Normal'})
            </span>
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            Automatic traffic & signal guard
          </span>
        </div>

        <div
          className={`glass-panel p-4 rounded-xl border-l-4 ${
            isBlocked ? 'border-l-amber-500' : 'border-l-emerald-500'
          }`}
        >
          <span className="text-xs text-slate-400 block">4. Facility Equipment Action</span>
          <span
            className={`text-lg font-extrabold mt-1 block ${
              isBlocked ? 'text-amber-300' : 'text-emerald-400'
            }`}
          >
            {isBlocked ? 'SAFELY LOCKED' : 'ORDER EXECUTED'}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            {isBlocked ? 'Dangerous order blocked automatically' : 'Confirmed by destination facility'}
          </span>
        </div>
      </div>

      {/* Main Workspace: Send Command Panel (Left) + Live Delivery Result (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN (7 cols): User Command Composer */}
        <form
          onSubmit={handleSendOrder}
          className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-slate-800 space-y-5"
        >
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-cyan-400" />
              Send Information / Command to Critical Infrastructure
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose the destination facility, type your order, and select a cable scenario to test how Quantum-Shield reacts.
            </p>
          </div>

          {/* Step 1: Facility Cards */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Step 1 — Pick Destination Facility
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {FACILITIES.map((fac) => {
                const Icon = fac.icon;
                const active = selectedFacility.id === fac.id;
                return (
                  <button
                    type="button"
                    key={fac.id}
                    onClick={() => handleFacilityChange(fac)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-cyan-950/60 border-cyan-500 ring-1 ring-cyan-500/40'
                        : 'bg-slate-950/70 border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className={`w-4 h-4 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <span className="text-xs font-bold text-white leading-tight">{fac.name}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 block">{fac.type}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Order Input + Quick Presets */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Step 2 — Enter Instruction or Information to Send
            </label>
            <input
              type="text"
              value={commandText}
              onChange={(e) => setCommandText(e.target.value)}
              placeholder="Type any operational instruction or message..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] text-slate-500 self-center mr-1">Quick orders:</span>
              {selectedFacility.presets.map((preset) => (
                <button
                  type="button"
                  key={preset}
                  onClick={() => setCommandText(preset)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                    commandText === preset
                      ? 'bg-cyan-950 border-cyan-600 text-cyan-300 font-semibold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Line Condition (Plain Language) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Step 3 — Choose Fiber Cable Condition (Simulate Normal Day or Attack)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LINE_CONDITIONS.map((cond) => {
                const active = lineCondition.id === cond.id;
                const badgeColor =
                  cond.tone === 'red'
                    ? 'bg-red-950 text-red-400 border-red-800'
                    : cond.tone === 'amber'
                    ? 'bg-amber-950 text-amber-400 border-amber-800'
                    : 'bg-emerald-950 text-emerald-400 border-emerald-800';

                return (
                  <button
                    type="button"
                    key={cond.id}
                    onClick={() => setLineCondition(cond)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      active
                        ? cond.tone === 'red'
                          ? 'bg-red-950/30 border-red-500 ring-1 ring-red-500/40'
                          : 'bg-cyan-950/40 border-cyan-500 ring-1 ring-cyan-500/40'
                        : 'bg-slate-950/70 border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-white">{cond.label}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${badgeColor}`}>
                        {cond.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">{cond.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Send Button */}
          <button
            type="submit"
            disabled={isLoading || !commandText.trim()}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-lg shadow-cyan-600/30 transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>
              {isLoading
                ? 'CHECKING LINE SAFETY & SENDING...'
                : `VERIFY LINE SAFETY & SEND TO ${selectedFacility.name.toUpperCase()}`}
            </span>
          </button>
        </form>

        {/* RIGHT COLUMN (5 cols): What Happened — Plain-English Result */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {isBlocked ? (
                  <ShieldAlert className="w-5 h-5 text-red-400" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                )}
                What Happened to Your Order
              </h3>
              <span
                className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                  isBlocked
                    ? 'bg-red-950 border-red-700 text-red-300'
                    : 'bg-emerald-950 border-emerald-700 text-emerald-300'
                }`}
              >
                {isBlocked ? 'BLOCKED FOR SAFETY' : 'SAFELY DELIVERED'}
              </span>
            </div>

            {/* Plain-English Outcome Story */}
            {isBlocked ? (
              <div className="p-4 rounded-xl bg-red-950/40 border border-red-700/80 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-red-300">
                      Spying Detected — Order Stopped Automatically!
                    </h4>
                    <p className="text-xs text-red-100/90 mt-1 leading-relaxed">
                      Someone tried to listen on the fiber cable. Because single-light signals change whenever a spy touches them,{' '}
                      <b>{interferencePct.toFixed(1)}%</b> of test signals arrived corrupted (above our 11% safety limit).
                    </p>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-red-900/60 text-xs text-slate-300">
                  <b className="text-white block mb-0.5">Protection Action Taken:</b>
                  The single-use safety lock was thrown away immediately. Your command{' '}
                  <span className="text-red-300 font-semibold">"{sentCommand}"</span> was{' '}
                  <b>NOT sent</b>, so hackers gained zero usable keys and equipment stayed locked.
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-950/25 border border-emerald-700/70 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-300">
                      Line Verified Clean — Order Received Safely!
                    </h4>
                    <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                      We created a brand-new temporary lock and verified no outsider listened on the fiber cable (interference:{' '}
                      <b>{interferencePct.toFixed(1)}%</b>).
                    </p>
                  </div>
                </div>

                <div className="bg-slate-950/90 p-3 rounded-lg border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Your Original Order:</span>
                    <span className="text-white font-semibold">{sentCommand}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      Scrambled on Cable:
                      <button
                        type="button"
                        onClick={() => setShowScrambledDetails(!showScrambledDetails)}
                        className="text-cyan-400 hover:text-cyan-300 ml-1"
                        title="Toggle scrambled preview"
                      >
                        {showScrambledDetails ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </span>
                    <span className="text-purple-300 font-mono truncate max-w-[180px]">
                      {showScrambledDetails && scrambledPreview
                        ? scrambledPreview
                        : 'Unreadable Locked Code'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-800 pt-2">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                      Unlocked at Facility:
                    </span>
                    <span className="text-emerald-400 font-bold">
                      {unlockedCommand || sentCommand}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Plain-English AI Guard Explanation */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                  <BrainCircuit className="w-4 h-4 text-purple-400" />
                  Why the AI Rated Risk {aiScore}/100
                </span>
                <span className="text-[10px] font-mono text-slate-400">Explainable AI</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-300">
                {aiReasons.length > 0 ? (
                  aiReasons.slice(0, 3).map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className={isBlocked ? 'text-red-400' : 'text-emerald-400'}>•</span>
                      <span>{r}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-slate-400">
                    Cable metrics match normal healthy baseline operation.
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              Want to prove all safety defenses work automatically? Open the{' '}
              <button
                type="button"
                onClick={() => onNavigate('user_tests')}
                className="text-cyan-400 underline font-semibold hover:text-cyan-300"
              >
                Safety Test Cases
              </button>{' '}
              tab to run every check with one click.
            </span>
          </div>
        </div>
      </div>

      {/* Operator Dispatch History Log */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            Recent Information & Orders Sent
          </h3>
          <span className="text-xs text-slate-400">Live operator session log</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                <th className="py-2 px-3">Time</th>
                <th className="py-2 px-3">Target Facility</th>
                <th className="py-2 px-3">Order / Information Sent</th>
                <th className="py-2 px-3">Cable Condition</th>
                <th className="py-2 px-3">Interference</th>
                <th className="py-2 px-3">Final Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {dispatchLog.map((item) => (
                <tr key={item.id} className="hover:bg-slate-900/40">
                  <td className="py-2.5 px-3 text-slate-400 font-mono">{item.time}</td>
                  <td className="py-2.5 px-3 text-slate-200 font-medium">{item.facility}</td>
                  <td className="py-2.5 px-3 text-cyan-300 font-mono">{item.command}</td>
                  <td className="py-2.5 px-3 text-slate-300">{item.conditionLabel}</td>
                  <td className="py-2.5 px-3 font-mono">
                    <span className={item.interferencePct > 11 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                      {item.interferencePct}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    {item.delivered ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-semibold text-[11px]">
                        Delivered Safely
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 font-semibold text-[11px]">
                        Blocked (Wiretap)
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
