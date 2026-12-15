import React from 'react';
import {
  Send,
  CheckSquare,
  Scale,
  Network,
  Clock,
  Home,
  LayoutDashboard,
  FlaskConical,
  Binary,
  ShieldAlert,
  BrainCircuit,
  BarChart3,
  KeyRound,
  Workflow,
  Layers,
  Cpu,
  BookOpen,
  Users
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userMode: 'operator' | 'engineer';
  onToggleUserMode: (mode: 'operator' | 'engineer') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  userMode,
  onToggleUserMode,
}) => {
  const operatorMenu = [
    {
      group: 'USER CONTROL PANEL',
      items: [
        { id: 'operator_dashboard', label: 'Send Grid Orders', icon: Send },
        { id: 'three_system_live', label: '3-Laptop Live Team', icon: Users },
        { id: 'user_tests', label: 'Run Safety Tests', icon: CheckSquare },
        { id: 'comparison', label: 'Old vs Quantum-Shield', icon: Scale },
        { id: 'digital_twin', label: 'Facility Connection Map', icon: Network },
        { id: 'events', label: 'Safety Alert Log', icon: Clock },
      ],
    },
  ];

  const engineerGroups = [
    {
      group: 'OPERATOR ESSENTIALS',
      items: [
        { id: 'operator_dashboard', label: 'Operator Control', icon: Send },
        { id: 'three_system_live', label: '3-Laptop Live Team', icon: Users },
        { id: 'user_tests', label: 'Safety Test Center', icon: CheckSquare },
        { id: 'comparison', label: 'Approach Comparison', icon: Scale },
        { id: 'digital_twin', label: 'Grid Digital Twin', icon: Network },
      ],
    },
    {
      group: 'QUANTUM WORKBENCH',
      items: [
        { id: 'landing', label: 'Project Overview', icon: Home },
        { id: 'command_center', label: 'SOC Command Center', icon: LayoutDashboard },
        { id: 'quantum_lab', label: 'Quantum Lab', icon: FlaskConical },
        { id: 'qkd_simulator', label: 'BB84 Step-by-Step', icon: Binary },
        { id: 'circuit_explorer', label: 'Circuit Explorer', icon: Workflow },
      ],
    },
    {
      group: 'SECURITY & THREAT INTEL',
      items: [
        { id: 'attack_sim', label: 'Attack Simulator', icon: ShieldAlert },
        { id: 'ai_threat', label: 'AI Threat Engine', icon: BrainCircuit },
        { id: 'crypto_comm', label: 'Encrypted Dispatch', icon: KeyRound },
        { id: 'events', label: 'Security Timeline', icon: Clock },
      ],
    },
    {
      group: 'ANALYTICS & SPECS',
      items: [
        { id: 'arena', label: 'Experiment Arena', icon: BarChart3 },
        { id: 'architecture', label: 'Architecture', icon: Layers },
        { id: 'about_qiskit', label: 'Qiskit / IBM Cloud', icon: Cpu },
        { id: 'docs', label: 'Documentation', icon: BookOpen },
      ],
    },
  ];

  const activeGroups = userMode === 'operator' ? operatorMenu : engineerGroups;

  return (
    <aside className="w-64 border-r border-slate-800 bg-[#080d1a]/95 flex flex-col justify-between shrink-0 h-[calc(100vh-65px)] overflow-y-auto">
      <div className="p-3 space-y-6">
        {activeGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1.5">
            <h2 className="px-3 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              {group.group}
            </h2>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-950/80 to-slate-900 text-cyan-300 border border-cyan-800/60 shadow-sm shadow-cyan-900/20'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Quick Mode Switch Card inside Sidebar */}
        <div className="px-1">
          <button
            onClick={() =>
              onToggleUserMode(userMode === 'operator' ? 'engineer' : 'operator')
            }
            className="w-full p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-left transition space-y-1"
          >
            <span className="text-[10px] font-mono text-purple-400 uppercase block font-bold">
              {userMode === 'operator' ? 'Want Deep Technical View?' : 'Back to Simple View'}
            </span>
            <span className="text-xs text-slate-300 block">
              {userMode === 'operator'
                ? 'Open Quantum Engineer Labs ->'
                : '<- Switch to Operator Mode'}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Footer Info */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/50">
        {userMode === 'operator' ? (
          <div className="px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800/80 text-[11px] space-y-1">
            <div className="flex justify-between items-center text-slate-400">
              <span>Cable Protection:</span>
              <span className="text-emerald-400 font-semibold">Active</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Auto-Block Limit:</span>
              <span className="text-cyan-400 font-semibold">11% Tampering</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Message Lock:</span>
              <span className="text-purple-400 font-semibold">Bank-Grade</span>
            </div>
          </div>
        ) : (
          <div className="px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800/80 text-[11px] space-y-1">
            <div className="flex justify-between items-center text-slate-400">
              <span>Protocol:</span>
              <span className="font-mono text-cyan-400 font-semibold">BB84 QKD</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Threshold:</span>
              <span className="font-mono text-purple-400">11.0% (Shor)</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Cipher:</span>
              <span className="font-mono text-emerald-400">AES-256-GCM</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
