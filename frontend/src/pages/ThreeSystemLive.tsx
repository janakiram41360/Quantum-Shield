import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Skull,
  Server,
  Wifi,
  Copy,
  Check,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Radio,
  Users,
  Zap,
  Share2,
  EyeOff,
  Laptop
} from 'lucide-react';
import {
  LiveRole,
  LiveRoomState,
  LiveNetworkInfo
} from '../types';
import {
  fetchLiveNetworkInfo,
  fetchLiveRoomState,
  liveSenderSend,
  liveHackerUpdate,
  liveSetProtectionMode,
  liveResetRoom,
  getLiveWsUrl,
  getCustomHubOrigin,
  setCustomHubOrigin
} from '../services/api';

interface ThreeSystemLiveProps {
  initialRole?: LiveRole;
  isLocked?: boolean;
  onUnlockFullView?: () => void;
}

const FACILITIES = [
  'Power Grid Substation #4',
  'Metro Water Plant #2',
  'Regional Hospital Microgrid',
];

const QUICK_COMMANDS = [
  'OPEN SUBSTATION VALVE #4',
  'REDUCE POWER OUTPUT TO 70%',
  'SYNCHRONIZE FREQUENCY TO 60.00 HZ',
  'EMERGENCY GRID SHUTDOWN SEQUENCE',
];

export const ThreeSystemLive: React.FC<ThreeSystemLiveProps> = ({
  initialRole,
  isLocked = false,
  onUnlockFullView,
}) => {
  const [role, setRole] = useState<LiveRole>(initialRole || 'sender');
  const [roomId, setRoomId] = useState<string>('TEAM-LIVE');
  const [deviceName, setDeviceName] = useState<string>(() => {
    const r = initialRole || 'sender';
    return r === 'sender' ? 'Laptop 1 (Sender)' : r === 'hacker' ? 'Laptop 2 (Hacker)' : 'Laptop 3 (Receiver)';
  });

  const [roomState, setRoomState] = useState<LiveRoomState | null>(null);
  const [networkInfo, setNetworkInfo] = useState<LiveNetworkInfo | null>(null);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [showSharePanel, setShowSharePanel] = useState<boolean>(!isLocked || initialRole === 'sender');
  const [copiedRole, setCopiedRole] = useState<string | null>(null);

  // Remote Hub connection config (for standalone laptops pointing to Laptop 1's Hub)
  const [hubInput, setHubInput] = useState<string>(() => getCustomHubOrigin() || '');

  // Sender local state
  const [facility, setFacility] = useState<string>(FACILITIES[0]);
  const [commandText, setCommandText] = useState<string>('OPEN SUBSTATION VALVE #4');
  const [isSending, setIsSending] = useState<boolean>(false);

  // Hacker local state
  const [interceptRate, setInterceptRate] = useState<number>(0.75);
  const [isUpdatingHacker, setIsUpdatingHacker] = useState<boolean>(false);

  const wsRef = useRef<WebSocket | null>(null);

  const handleSwitchRole = (nextRole: LiveRole) => {
    if (isLocked) return;
    setRole(nextRole);
    setDeviceName(
      nextRole === 'sender'
        ? 'Laptop 1 (Sender)'
        : nextRole === 'hacker'
        ? 'Laptop 2 (Hacker)'
        : 'Laptop 3 (Receiver)'
    );
  };

  useEffect(() => {
    fetchLiveNetworkInfo()
      .then(setNetworkInfo)
      .catch((err) => console.warn('Could not load LAN info:', err));
  }, []);

  // WebSocket + Resilient HTTP Heartbeat/Polling Sync across all 3 laptops
  useEffect(() => {
    let active = true;
    const wsUrl = getLiveWsUrl(roomId);

    const connectWs = () => {
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!active) return;
          setWsConnected(true);
          ws.send(JSON.stringify({ role, device_name: deviceName }));
        };

        ws.onmessage = (evt) => {
          if (!active) return;
          try {
            const parsed: LiveRoomState = JSON.parse(evt.data);
            setRoomState(parsed);
          } catch {
            // ignore malformed frames
          }
        };

        ws.onclose = () => {
          if (!active) return;
          setWsConnected(false);
        };

        ws.onerror = () => {
          if (!active) return;
          setWsConnected(false);
        };
      } catch {
        setWsConnected(false);
      }
    };

    connectWs();

    const poll = async () => {
      try {
        const state = await fetchLiveRoomState(roomId, role, deviceName);
        if (active) setRoomState(state);
      } catch {
        // silent retry next tick
      }
    };
    poll();
    const interval = setInterval(poll, 1500);

    return () => {
      active = false;
      clearInterval(interval);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [roomId, role, deviceName]);

  const copyLink = (targetRole: LiveRole, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedRole(targetRole);
    setTimeout(() => setCopiedRole(null), 2000);
  };

  const handleApplyCustomHub = () => {
    setCustomHubOrigin(hubInput.trim() || null);
    window.location.reload();
  };

  const handleSenderSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandText.trim()) return;
    setIsSending(true);
    try {
      const updated = await liveSenderSend({
        room_id: roomId,
        facility,
        command_text: commandText.trim(),
        protection_mode: roomState?.protection_mode || 'quantum_shield',
        device_name: deviceName,
      });
      setRoomState(updated);
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleProtection = async (mode: 'quantum_shield' | 'traditional_old') => {
    const updated = await liveSetProtectionMode({
      room_id: roomId,
      protection_mode: mode,
      device_name: deviceName,
    });
    setRoomState(updated);
  };

  const handleToggleHackerAttack = async (active: boolean, rate?: number) => {
    setIsUpdatingHacker(true);
    try {
      const nextRate = rate ?? interceptRate;
      const updated = await liveHackerUpdate({
        room_id: roomId,
        attack_active: active,
        intercept_rate: nextRate,
        attack_mode: 'wiretap',
        device_name: deviceName,
      });
      setRoomState(updated);
    } finally {
      setIsUpdatingHacker(false);
    }
  };

  const handleResetSession = async () => {
    const updated = await liveResetRoom(roomId);
    setRoomState(updated);
  };

  const latest = roomState?.latest_transmission || null;
  const hackerActive = roomState?.hacker_config?.attack_active || false;
  const currentMode = roomState?.protection_mode || 'quantum_shield';
  const primaryIp = networkInfo?.primary_ip || window.location.hostname;
  const originPort = window.location.port ? `:${window.location.port}` : '';
  const buildJoinUrl = (r: LiveRole) => `http://${primaryIp}${originPort}/?role=${r}&lock=1`;

  return (
    <div className="space-y-6 py-2">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#09182c] via-[#0c1425] to-[#170e1d] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold uppercase flex items-center gap-1">
              <Laptop className="w-3 h-3" />
              {isLocked
                ? `DEDICATED SYSTEM: ${role.toUpperCase()} CONSOLE`
                : '3-SYSTEM TEAM LIVE MODE'}
            </span>
            <span
              className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border font-bold uppercase flex items-center gap-1 ${
                wsConnected
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-amber-950 text-amber-300 border-amber-800'
              }`}
            >
              <Wifi className="w-3 h-3" />
              {wsConnected ? 'REAL-TIME SYNC ACTIVE' : 'POLLING SYNC ACTIVE'}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
              ROOM: {roomId}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            {isLocked && role === 'sender' && 'Laptop 1: Control Center Sender'}
            {isLocked && role === 'hacker' && 'Laptop 2: Network Eavesdropper / Hacker'}
            {isLocked && role === 'receiver' && 'Laptop 3: Critical Infrastructure Substation'}
            {!isLocked && 'Live 3-Laptop Setup: Sender ↔ Hacker ↔ Receiver'}
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            {isLocked && role === 'sender' && 'Transmit real operational commands to the Receiver Substation across the live network.'}
            {isLocked && role === 'hacker' && 'Attempt to intercept fiber traffic between Control Center and Substation without getting detected.'}
            {isLocked && role === 'receiver' && 'Monitor real-time incoming orders and automatic safety interlock status from Control Center.'}
            {!isLocked && 'Open the dedicated Laptop 1, Laptop 2, and Laptop 3 URLs on three real computers on the same Wi-Fi or Hotspot.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isLocked && onUnlockFullView && (
            <button
              onClick={onUnlockFullView}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white text-xs transition"
            >
              Full App Navigation
            </button>
          )}
          <button
            onClick={() => setShowSharePanel(!showSharePanel)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-semibold text-xs flex items-center gap-1.5 transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{showSharePanel ? 'Hide Laptop Setup Links' : 'Connect Other Laptops'}</span>
          </button>
          {(!isLocked || role === 'sender') && (
            <button
              onClick={handleResetSession}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-xs flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Share Links & Network Setup Panel */}
      {showSharePanel && (
        <div className="glass-panel p-5 rounded-2xl border border-cyan-800/60 bg-slate-950/80 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                Connect 3 Separate Physical Laptops (Same Wi-Fi or Mobile Hotspot)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Each URL locks that laptop to its real role without showing the other roles. Tip: If college Wi-Fi blocks laptop-to-laptop traffic, use a laptop Mobile Hotspot.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Room:</span>
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-cyan-300 font-mono w-28 text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-800/60 space-y-2">
              <span className="font-bold text-cyan-300 block">Laptop 1 — SENDER URL</span>
              <div className="flex items-center justify-between gap-2 bg-slate-950 p-2 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300">
                <span className="truncate">{buildJoinUrl('sender')}</span>
                <button
                  onClick={() => copyLink('sender', buildJoinUrl('sender'))}
                  className="text-cyan-400 hover:text-cyan-300 shrink-0"
                >
                  {copiedRole === 'sender' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-red-950/20 border border-red-800/60 space-y-2">
              <span className="font-bold text-red-300 block">Laptop 2 — HACKER URL</span>
              <div className="flex items-center justify-between gap-2 bg-slate-950 p-2 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300">
                <span className="truncate">{buildJoinUrl('hacker')}</span>
                <button
                  onClick={() => copyLink('hacker', buildJoinUrl('hacker'))}
                  className="text-red-400 hover:text-red-300 shrink-0"
                >
                  {copiedRole === 'hacker' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/60 space-y-2">
              <span className="font-bold text-emerald-300 block">Laptop 3 — RECEIVER URL</span>
              <div className="flex items-center justify-between gap-2 bg-slate-950 p-2 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300">
                <span className="truncate">{buildJoinUrl('receiver')}</span>
                <button
                  onClick={() => copyLink('receiver', buildJoinUrl('receiver'))}
                  className="text-emerald-400 hover:text-emerald-300 shrink-0"
                >
                  {copiedRole === 'receiver' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Optional Remote Hub Server IP override when running standalone codebases on Laptops 2 & 3 */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-800 text-xs">
            <span className="text-slate-400 shrink-0">
              Running locally on Laptop 2/3? Point to Host Hub API:
            </span>
            <input
              type="text"
              value={hubInput}
              onChange={(e) => setHubInput(e.target.value)}
              placeholder={`e.g. http://${primaryIp}:8000 (blank = default)`}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 font-mono text-xs focus:outline-none focus:border-cyan-500"
            />
            <button
              type="button"
              onClick={handleApplyCustomHub}
              className="px-3 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white font-semibold shrink-0"
            >
              Connect to Hub
            </button>
          </div>
        </div>
      )}

      {/* Live 3-System Presence Strip (Never spoils Hacker's stealth status to Sender/Receiver!) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          disabled={isLocked}
          onClick={() => handleSwitchRole('sender')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
            role === 'sender'
              ? 'bg-cyan-950/50 border-cyan-500 ring-2 ring-cyan-500/40 shadow-lg shadow-cyan-950/40'
              : isLocked
              ? 'bg-slate-950/50 border-slate-800/70 opacity-80 cursor-default'
              : 'bg-slate-950/70 border-slate-800 hover:bg-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-700 text-cyan-400">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block">
                SYSTEM 1 {role === 'sender' ? '• THIS LAPTOP' : ''}
              </span>
              <span className="text-sm font-bold text-white block">Sender (Control Center)</span>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
              roomState?.roles?.sender?.connected
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                : 'bg-slate-900 text-slate-500 border-slate-700'
            }`}
          >
            {roomState?.roles?.sender?.connected ? '● ONLINE' : 'WAITING'}
          </span>
        </button>

        <button
          disabled={isLocked}
          onClick={() => handleSwitchRole('hacker')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
            role === 'hacker'
              ? 'bg-red-950/50 border-red-500 ring-2 ring-red-500/40 shadow-lg shadow-red-950/40'
              : isLocked
              ? 'bg-slate-950/50 border-slate-800/70 opacity-80 cursor-default'
              : 'bg-slate-950/70 border-slate-800 hover:bg-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-950 border border-red-700 text-red-400">
              <Skull className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-red-400 uppercase font-bold block">
                SYSTEM 2 {role === 'hacker' ? '• THIS LAPTOP' : ''}
              </span>
              <span className="text-sm font-bold text-white block">Hacker (External Node)</span>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
              role === 'hacker' && hackerActive
                ? 'bg-red-950 text-red-300 border-red-600 animate-pulse'
                : roomState?.roles?.hacker?.connected
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                : 'bg-slate-900 text-slate-500 border-slate-700'
            }`}
          >
            {role === 'hacker' && hackerActive
              ? '⚠ WIRETAP ARMED'
              : roomState?.roles?.hacker?.connected
              ? '● CONNECTED'
              : 'WAITING'}
          </span>
        </button>

        <button
          disabled={isLocked}
          onClick={() => handleSwitchRole('receiver')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
            role === 'receiver'
              ? 'bg-emerald-950/50 border-emerald-500 ring-2 ring-emerald-500/40 shadow-lg shadow-emerald-950/40'
              : isLocked
              ? 'bg-slate-950/50 border-slate-800/70 opacity-80 cursor-default'
              : 'bg-slate-950/70 border-slate-800 hover:bg-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-700 text-emerald-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold block">
                SYSTEM 3 {role === 'receiver' ? '• THIS LAPTOP' : ''}
              </span>
              <span className="text-sm font-bold text-white block">Receiver (Substation)</span>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
              roomState?.roles?.receiver?.connected
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                : 'bg-slate-900 text-slate-500 border-slate-700'
            }`}
          >
            {roomState?.roles?.receiver?.connected ? '● ONLINE' : 'WAITING'}
          </span>
        </button>
      </div>

      {/* =====================================================================
          CONSOLE 1: SENDER WORKSPACE (LAPTOP 1)
         ===================================================================== */}
      {role === 'sender' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSenderSend}
            className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-cyan-800/70 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Send className="w-4 h-4 text-cyan-400" />
                  Sender Console (Control Center)
                </h3>
                <p className="text-xs text-slate-400">
                  Send real commands to Laptop 3 (Receiver). Any active wiretap on Laptop 2 will be caught dynamically during transmission.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                SENDER
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Security Protection Used on Fiber Link
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleProtection('quantum_shield')}
                  className={`p-3 rounded-xl border text-left transition ${
                    currentMode === 'quantum_shield'
                      ? 'bg-cyan-950/60 border-cyan-500 ring-1 ring-cyan-500/40'
                      : 'bg-slate-950 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    QUANTUM-SHIELD Protection
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Detects cable wiretaps instantly & blocks compromised orders
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleProtection('traditional_old')}
                  className={`p-3 rounded-xl border text-left transition ${
                    currentMode === 'traditional_old'
                      ? 'bg-amber-950/50 border-amber-500 ring-1 ring-amber-500/40'
                      : 'bg-slate-950 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <EyeOff className="w-4 h-4" />
                    Old Traditional Security (Legacy)
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Compare how hackers steal data silently on old networks
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-semibold block">Destination Facility (Laptop 3)</label>
                <select
                  value={facility}
                  onChange={(e) => setFacility(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                >
                  {FACILITIES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-semibold block">Sender Device Label</label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Order / Information to Transmit
              </label>
              <input
                type="text"
                value={commandText}
                onChange={(e) => setCommandText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    type="button"
                    key={cmd}
                    onClick={() => setCommandText(cmd)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:border-cyan-600"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSending || !commandText.trim()}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-600/30 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>{isSending ? 'TRANSMITTING TO RECEIVER...' : 'SEND DATA ACROSS NETWORK'}</span>
            </button>
          </form>

          <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Radio className="w-4 h-4 text-cyan-400" />
              Live Transmission Receipt
            </h3>

            {latest ? (
              <div className="space-y-4">
                <div
                  className={`p-4 rounded-xl border ${
                    latest.sender_view.blocked
                      ? 'bg-red-950/40 border-red-700'
                      : latest.wire_status === 'COMPROMISED_SILENTLY'
                      ? 'bg-amber-950/40 border-amber-700'
                      : 'bg-emerald-950/30 border-emerald-700'
                  }`}
                >
                  <span className="text-xs font-mono text-slate-400 block mb-1">
                    TX #{latest.tx_id} • {latest.timestamp} • {latest.facility}
                  </span>
                  <p className="text-sm font-bold text-white leading-snug">
                    {latest.sender_view.verdict}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block uppercase">Cable Interference</span>
                    <span className={`text-lg font-bold ${latest.qber_percentage > 11 ? 'text-red-400' : 'text-cyan-400'}`}>
                      {latest.qber_percentage}%
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block uppercase">AI Risk Score</span>
                    <span className={`text-lg font-bold ${latest.ai_threat_score >= 70 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {latest.ai_threat_score}/100
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                  <b className="text-slate-200 block mb-1">AI Diagnostic:</b>
                  {latest.ai_reason}
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-400">
                Ready to transmit. When Laptop 2 (Hacker) arms a wiretap quietly on their machine, clicking SEND will expose them automatically.
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          CONSOLE 2: HACKER WORKSPACE (LAPTOP 2)
         ===================================================================== */}
      {role === 'hacker' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-red-800/80 bg-gradient-to-b from-[#1a0a10] to-[#0a070d] space-y-5">
            <div className="flex items-center justify-between border-b border-red-950 pb-3">
              <div>
                <h3 className="text-base font-bold text-red-300 flex items-center gap-2">
                  <Skull className="w-5 h-5 text-red-500" />
                  Hacker Intercept Terminal
                </h3>
                <p className="text-xs text-slate-400">
                  Tap the optical fiber link silently while Laptop 1 transmits
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800">
                EVE TERMINAL
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold">Wiretap Status:</span>
                <span
                  className={`font-mono font-bold px-2.5 py-0.5 rounded ${
                    hackerActive ? 'bg-red-950 text-red-400 border border-red-700' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {hackerActive ? 'WIRETAP ARMED & LISTENING' : 'STANDBY (PASSIVE)'}
                </span>
              </div>

              <button
                type="button"
                disabled={isUpdatingHacker}
                onClick={() => handleToggleHackerAttack(!hackerActive)}
                className={`w-full py-3.5 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-lg ${
                  hackerActive
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600'
                    : 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white shadow-red-700/30'
                }`}
              >
                <Skull className="w-4 h-4" />
                <span>
                  {hackerActive ? 'DISARM WIRETAP (STOP SPYING)' : 'ARM FIBER WIRETAP (INTERCEPT TRAFFIC)'}
                </span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300 font-semibold">Interception Intensity:</span>
                <span className="text-red-400 font-mono font-bold">{Math.round(interceptRate * 100)}% of Signals</span>
              </div>
              <input
                type="range"
                min="0.25"
                max="1.0"
                step="0.05"
                value={interceptRate}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setInterceptRate(val);
                  if (hackerActive) {
                    handleToggleHackerAttack(true, val);
                  }
                }}
                className="w-full accent-red-500 cursor-pointer"
              />
              <div className="flex gap-2 pt-1">
                {[0.5, 0.75, 1.0].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setInterceptRate(r);
                      handleToggleHackerAttack(true, r);
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-red-600 text-slate-300 font-mono"
                  >
                    {r * 100}%
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-slate-400 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <b className="text-slate-200 block mb-1">Stealth Note:</b>
              Sender & Receiver cannot see your console until Sender transmits—try arming the wiretap silently now!
            </div>
          </div>

          <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              Live Wiretap Capture Screen
            </h3>

            {latest ? (
              <div className="space-y-4">
                <div
                  className={`p-5 rounded-xl border space-y-2 ${
                    latest.hacker_view.stole_secret
                      ? 'bg-amber-950/40 border-amber-500'
                      : latest.hacker_view.caught
                      ? 'bg-red-950/40 border-red-600'
                      : 'bg-slate-950 border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">PACKET #{latest.tx_id} ({latest.timestamp})</span>
                    <span
                      className={`px-2.5 py-0.5 rounded font-bold ${
                        latest.hacker_view.stole_secret
                          ? 'bg-amber-900 text-amber-200'
                          : latest.hacker_view.caught
                          ? 'bg-red-900 text-red-200'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {latest.hacker_view.status}
                    </span>
                  </div>

                  <p className="text-sm font-mono text-white pt-1 leading-relaxed">
                    {latest.hacker_view.captured_text}
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-mono text-slate-400 uppercase block">Previous Intercepts</span>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {roomState?.transmissions.map((tx) => (
                      <div key={tx.tx_id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono flex items-center justify-between gap-2">
                        <div>
                          <span className="text-slate-400 mr-2">[{tx.timestamp}]</span>
                          <span className="text-slate-200">{tx.hacker_view.status}</span>
                        </div>
                        <span className={tx.hacker_view.stole_secret ? 'text-amber-400 font-bold' : 'text-red-400'}>
                          {tx.protection_mode === 'quantum_shield' ? 'QUANTUM-SHIELD' : 'OLD SECURITY'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-400 font-mono">
                SNIFFER READY... Arm your wiretap above and wait for Laptop 1 (Sender) to transmit an order.
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          CONSOLE 3: RECEIVER WORKSPACE (LAPTOP 3 — CRITICAL INFRASTRUCTURE)
         ===================================================================== */}
      {role === 'receiver' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-panel p-6 rounded-2xl border border-emerald-800/70 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Server className="w-5 h-5 text-emerald-400" />
                  Receiver Substation Monitor
                </h3>
                <p className="text-xs text-slate-400">
                  Critical Infrastructure Equipment Terminal receiving live verified orders
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                SUBSTATION RECEIVER
              </span>
            </div>

            {latest ? (
              <div className="space-y-4">
                <div
                  className={`p-5 rounded-2xl border-2 space-y-3 ${
                    latest.receiver_view.blocked
                      ? 'bg-red-950/40 border-red-600'
                      : latest.receiver_view.compromised
                      ? 'bg-amber-950/40 border-amber-500'
                      : 'bg-emerald-950/30 border-emerald-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-300 uppercase">
                      {latest.facility}
                    </span>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full border ${
                        latest.receiver_view.blocked
                          ? 'bg-red-950 border-red-700 text-red-300'
                          : latest.receiver_view.compromised
                          ? 'bg-amber-950 border-amber-700 text-amber-300'
                          : 'bg-emerald-950 border-emerald-700 text-emerald-300'
                      }`}
                    >
                      {latest.receiver_view.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 py-1">
                    {latest.receiver_view.blocked ? (
                      <ShieldAlert className="w-10 h-10 text-red-400 shrink-0" />
                    ) : latest.receiver_view.compromised ? (
                      <AlertTriangle className="w-10 h-10 text-amber-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-10 h-10 text-emerald-400 shrink-0" />
                    )}
                    <div>
                      <span className="text-lg font-extrabold text-white block">
                        Equipment State: {latest.receiver_view.valve_state}
                      </span>
                      <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">
                        {latest.receiver_view.message}
                      </p>
                    </div>
                  </div>

                  {latest.receiver_view.executed_command && (
                    <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                        Unlocked Command:
                      </span>
                      <span className="font-mono font-bold text-emerald-300">
                        {latest.receiver_view.executed_command}
                      </span>
                    </div>
                  )}

                  {latest.receiver_view.blocked && (
                    <div className="p-3 rounded-xl bg-slate-950/90 border border-red-900/60 flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-red-400" />
                        Safety Interlock Action:
                      </span>
                      <span className="font-bold text-red-300">
                        VALVE KEPT LOCKED — ATTACKER BLOCKED
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-400">
                Substation standing by. Waiting for Laptop 1 (Sender) to transmit an infrastructure order...
              </div>
            )}
          </div>

          <div className="lg:col-span-6 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
              Facility Event Audit Log (Real-Time)
            </h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {roomState?.transmissions && roomState.transmissions.length > 0 ? (
                roomState.transmissions.map((tx) => (
                  <div key={tx.tx_id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-slate-400">[{tx.timestamp}] {tx.facility}</span>
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          tx.receiver_view.blocked
                            ? 'bg-red-950 text-red-300 border border-red-800'
                            : tx.receiver_view.compromised
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        }`}
                      >
                        {tx.receiver_view.status}
                      </span>
                    </div>
                    <p className="text-slate-200">{tx.receiver_view.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No transmissions recorded yet in this session.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
