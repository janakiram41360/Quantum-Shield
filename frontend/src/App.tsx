import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DemoModal } from './components/DemoModal';
import { OperatorDashboard } from './pages/OperatorDashboard';
import { ThreeSystemLive } from './pages/ThreeSystemLive';
import { UserTestCenter } from './pages/UserTestCenter';
import { LandingPage } from './pages/LandingPage';
import { CommandCenter } from './pages/CommandCenter';
import { QuantumLab } from './pages/QuantumLab';
import { QKDSimulator } from './pages/QKDSimulator';
import { GridDigitalTwin } from './pages/GridDigitalTwin';
import { AttackSimulator } from './pages/AttackSimulator';
import { AIThreatDetection } from './pages/AIThreatDetection';
import { ExperimentArena } from './pages/ExperimentArena';
import { SecurityEvents } from './pages/SecurityEvents';
import { CryptoComm } from './pages/CryptoComm';
import { CircuitExplorer } from './pages/CircuitExplorer';
import { SystemArchitecture } from './pages/SystemArchitecture';
import { AboutQiskit } from './pages/AboutQiskit';
import { Documentation } from './pages/Documentation';
import { ApproachComparison } from './pages/ApproachComparison';

import {
  SystemStatus,
  QKDResult,
  DemoScenario,
  DemoScene,
  LiveRole
} from './types';
import {
  fetchSystemStatus,
  runQKDSimulation,
  fetchDemoScenario
} from './services/api';

function getInitialUrlRole(): LiveRole | undefined {
  const params = new URLSearchParams(window.location.search);
  const roleParam = params.get('role')?.toLowerCase();
  if (roleParam === 'sender' || roleParam === 'hacker' || roleParam === 'receiver') {
    return roleParam;
  }
  return undefined;
}

function getInitialUrlLocked(): boolean {
  const params = new URLSearchParams(window.location.search);
  const lockParam = params.get('lock')?.toLowerCase();
  return lockParam === '1' || lockParam === 'true';
}

export const App: React.FC = () => {
  const urlRole = getInitialUrlRole();
  const [isKioskLocked, setIsKioskLocked] = useState<boolean>(getInitialUrlLocked() && !!urlRole);
  const [userMode, setUserMode] = useState<'operator' | 'engineer'>('operator');
  const [activeTab, setActiveTab] = useState<string>(urlRole ? 'three_system_live' : 'operator_dashboard');
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [currentResult, setCurrentResult] = useState<QKDResult | null>(null);
  const [demoScenario, setDemoScenario] = useState<DemoScenario | null>(null);
  const [isDemoOpen, setIsDemoOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Initialize initial status, baseline check, and guided demo scenario
  useEffect(() => {
    fetchSystemStatus()
      .then(setSystemStatus)
      .catch((err) => console.warn('Backend not yet ready:', err));

    fetchDemoScenario()
      .then(setDemoScenario)
      .catch((err) => console.warn('Failed to load demo scenario:', err));

    executeSimulation({
      num_qubits: 100,
      eve_probability: 0.0,
      channel_noise: 0.01,
      command_text: 'SYNCHRONIZE FREQUENCY TO 60.00 HZ',
    });
  }, []);

  const executeSimulation = async (params: any) => {
    setIsLoading(true);
    try {
      const res = await runQKDSimulation(params);
      setCurrentResult(res);
    } catch (e) {
      console.error('Simulation error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleUserMode = (mode: 'operator' | 'engineer') => {
    setUserMode(mode);
    if (mode === 'operator') {
      const operatorTabs = new Set([
        'operator_dashboard',
        'three_system_live',
        'user_tests',
        'comparison',
        'digital_twin',
        'events',
      ]);
      if (!operatorTabs.has(activeTab)) {
        setActiveTab('operator_dashboard');
      }
    }
  };

  const handleSceneChange = async (scene: DemoScene) => {
    if (scene.params) {
      const p = scene.params;
      await executeSimulation({
        num_qubits: p.num_qubits || 100,
        eve_probability:
          p.eve_probability !== undefined ? p.eve_probability : scene.scene >= 5 ? 0.65 : 0.0,
        channel_noise: p.channel_noise || 0.01,
        command_text:
          p.command_text ||
          (scene.scene >= 5 ? 'OPEN SUBSTATION VALVE #4' : 'SYNCHRONIZE FREQUENCY TO 60.00 HZ'),
      });
    }
  };

  const isCompromised = currentResult ? !currentResult.security.is_secure : false;
  const currentQber = currentResult ? currentResult.qber.value : null;

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col font-sans">
      {/* Top Navbar (hidden in dedicated single-laptop Kiosk mode) */}
      {!isKioskLocked && (
        <Navbar
          systemStatus={systemStatus}
          currentQber={currentQber}
          isCompromised={isCompromised}
          onLaunchDemo={() => setIsDemoOpen(true)}
          activeTab={activeTab}
          userMode={userMode}
          onToggleUserMode={handleToggleUserMode}
        />
      )}

      {/* Main Body with Sidebar + Viewport */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar (hidden in dedicated single-laptop Kiosk mode) */}
        {!isKioskLocked && (
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            userMode={userMode}
            onToggleUserMode={handleToggleUserMode}
          />
        )}

        {/* Center Content Workspace */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gradient-to-b from-[#060913] via-[#080d1a] to-[#060913]">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'operator_dashboard' && (
              <OperatorDashboard
                currentResult={currentResult}
                onRunSimulation={executeSimulation}
                isLoading={isLoading}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'three_system_live' && (
              <ThreeSystemLive
                initialRole={urlRole}
                isLocked={isKioskLocked}
                onUnlockFullView={() => setIsKioskLocked(false)}
              />
            )}
            {activeTab === 'user_tests' && <UserTestCenter />}
            {activeTab === 'landing' && (
              <LandingPage
                onNavigate={setActiveTab}
                onLaunchDemo={() => setIsDemoOpen(true)}
              />
            )}
            {activeTab === 'command_center' && (
              <CommandCenter
                currentResult={currentResult}
                systemStatus={systemStatus}
                onRunSimulation={executeSimulation}
                isLoading={isLoading}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'comparison' && <ApproachComparison />}
            {activeTab === 'digital_twin' && (
              <GridDigitalTwin
                currentResult={currentResult}
                onRunSimulation={executeSimulation}
                isLoading={isLoading}
              />
            )}
            {activeTab === 'quantum_lab' && (
              <QuantumLab
                currentResult={currentResult}
                onRunSimulation={executeSimulation}
                isLoading={isLoading}
              />
            )}
            {activeTab === 'qkd_simulator' && (
              <QKDSimulator
                currentResult={currentResult}
                onRunSimulation={executeSimulation}
                isLoading={isLoading}
              />
            )}
            {activeTab === 'circuit_explorer' && <CircuitExplorer />}
            {activeTab === 'attack_sim' && (
              <AttackSimulator
                onAttackExecuted={(res) => {
                  setCurrentResult(res.experiment);
                }}
              />
            )}
            {activeTab === 'ai_threat' && <AIThreatDetection currentResult={currentResult} />}
            {activeTab === 'crypto_comm' && (
              <CryptoComm
                currentResult={currentResult}
                onRunSimulation={executeSimulation}
                isLoading={isLoading}
              />
            )}
            {activeTab === 'events' && <SecurityEvents />}
            {activeTab === 'arena' && <ExperimentArena />}
            {activeTab === 'architecture' && <SystemArchitecture />}
            {activeTab === 'about_qiskit' && (
              <AboutQiskit
                systemStatus={systemStatus}
                onStatusUpdated={setSystemStatus}
              />
            )}
            {activeTab === 'docs' && <Documentation />}
          </div>
        </main>
      </div>

      {/* 90-Second Guided Live Demo Overlay Modal */}
      <DemoModal
        scenario={demoScenario}
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        onSceneChange={handleSceneChange}
      />
    </div>
  );
};

export default App;
