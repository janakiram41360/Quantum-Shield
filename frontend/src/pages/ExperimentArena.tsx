import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  RefreshCw,
  Layers,
  ShieldCheck,
  ShieldAlert,
  Sliders,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { ArenaData } from '../types';
import { fetchArenaData } from '../services/api';

export const ExperimentArena: React.FC = () => {
  const [arenaData, setArenaData] = useState<ArenaData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeMetric, setActiveMetric] = useState<'qber' | 'acceptance' | 'threat' | 'keyrate'>('qber');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await fetchArenaData();
      setArenaData(data);
    } catch (e) {
      console.error("Failed to load arena data:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6 py-2">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            QUANTUM EXPERIMENT ARENA
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Multi-experiment comparative benchmarking & empirical QBER regression curves
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-mono transition flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>RE-RUN ARENA BENCHMARKS</span>
        </button>
      </div>

      {/* 4 Presets Comparison Cards (Section 19: Preset A, B, C, D) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {arenaData?.presets.map((preset) => {
          const isAccepted = preset.key_accepted;
          return (
            <div
              key={preset.id}
              className={`glass-panel p-5 rounded-2xl border-l-4 transition-all ${
                isAccepted ? 'border-l-emerald-500 bg-emerald-950/10' : 'border-l-red-500 bg-red-950/20'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                  {preset.label}
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                  isAccepted ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800'
                }`}>
                  {isAccepted ? 'ACCEPTED' : 'REJECTED'}
                </span>
              </div>

              <div className="space-y-2 mt-3 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Eve Intercept Rate:</span>
                  <span className="font-bold text-slate-200">{(preset.eve_probability * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Empirical QBER:</span>
                  <span className={`font-bold ${isAccepted ? 'text-emerald-400' : 'text-red-400'}`}>
                    {preset.qber.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Theoretical 25%×P:</span>
                  <span className="text-purple-400">{preset.theoretical_qber.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">AI Threat Score:</span>
                  <span className="text-cyan-400 font-bold">{preset.threat_score}/100</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Recharts Graph Panel */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Empirical vs. Theoretical Quantum Regression Curves
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Data points generated from 11-point sweep across simulated Qiskit BB84 runs
            </p>
          </div>

          {/* Metric Selector Buttons */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setActiveMetric('qber')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeMetric === 'qber' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              QBER vs. Eve %
            </button>
            <button
              onClick={() => setActiveMetric('acceptance')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeMetric === 'acceptance' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Key Acceptance Rate
            </button>
            <button
              onClick={() => setActiveMetric('threat')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeMetric === 'threat' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Threat Score
            </button>
            <button
              onClick={() => setActiveMetric('keyrate')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeMetric === 'keyrate' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Key Gen Rate (kbps)
            </button>
          </div>
        </div>

        {/* Chart View */}
        <div className="h-80 w-full pt-4">
          {arenaData?.sweep_curve ? (
            <ResponsiveContainer width="100%" height="100%">
              {activeMetric === 'qber' ? (
                <LineChart data={arenaData.sweep_curve} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="eve_probability_pct" unit="%" stroke="#64748b" />
                  <YAxis unit="%" stroke="#64748b" domain={[0, 30]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090e1a', borderColor: '#1e293b', borderRadius: '8px' }}
                    labelFormatter={(val) => `Eve Interception: ${val}%`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="qber_simulated"
                    name="QBER (Empirical Simulated)"
                    stroke="#06b6d4"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#06b6d4' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="qber_theoretical"
                    name="Theoretical Expected (0.25 × P)"
                    stroke="#a855f7"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                  <Line
                    type="monotone"
                    dataKey="threshold"
                    name="Security Threshold (11.0%)"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              ) : activeMetric === 'acceptance' ? (
                <AreaChart data={arenaData.sweep_curve} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="eve_probability_pct" unit="%" stroke="#64748b" />
                  <YAxis unit="%" stroke="#64748b" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090e1a', borderColor: '#1e293b', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Area
                    type="stepAfter"
                    dataKey="key_acceptance_rate"
                    name="Key Acceptance Rate (%)"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              ) : activeMetric === 'threat' ? (
                <LineChart data={arenaData.sweep_curve} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="eve_probability_pct" unit="%" stroke="#64748b" />
                  <YAxis stroke="#64748b" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090e1a', borderColor: '#1e293b', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="threat_score"
                    name="AI Threat Score (0-100)"
                    stroke="#ef4444"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#ef4444' }}
                  />
                </LineChart>
              ) : (
                <AreaChart data={arenaData.sweep_curve} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="eve_probability_pct" unit="%" stroke="#64748b" />
                  <YAxis unit=" kbps" stroke="#64748b" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090e1a', borderColor: '#1e293b', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="key_gen_rate_kbps"
                    name="Key Gen Throughput (kbps)"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 font-mono text-xs">
              Loading regression data...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
