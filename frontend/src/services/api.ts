import {
  SystemStatus,
  QKDResult,
  AttackProfile,
  AttackResult,
  ArenaData,
  SecurityEvent,
  DemoScenario,
  ComparisonResult,
  UserTestCatalogItem,
  UserTestRunResponse,
  LiveRoomState,
  LiveNetworkInfo
} from '../types';

function resolveHubOrigin(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const hubParam = params.get('hub');
    if (hubParam && hubParam.trim()) {
      const cleaned = hubParam.trim().replace(/\/+$/, '');
      const normalized = cleaned.startsWith('http') ? cleaned : `http://${cleaned}`;
      localStorage.setItem('qs_hub_url', normalized);
      return normalized;
    }
    const stored = localStorage.getItem('qs_hub_url');
    if (stored && stored.trim()) return stored.trim();
  } catch {
    // ignore storage errors
  }
  return null;
}

export function setCustomHubOrigin(origin: string | null) {
  if (!origin || !origin.trim()) {
    localStorage.removeItem('qs_hub_url');
  } else {
    const cleaned = origin.trim().replace(/\/+$/, '');
    const normalized = cleaned.startsWith('http') ? cleaned : `http://${cleaned}`;
    localStorage.setItem('qs_hub_url', normalized);
  }
}

export function getCustomHubOrigin(): string | null {
  return resolveHubOrigin();
}

export function getApiBase(): string {
  const custom = resolveHubOrigin();
  return custom ? `${custom}/api` : '/api';
}

export function getLiveWsUrl(roomId: string): string {
  const custom = resolveHubOrigin();
  if (custom) {
    const wsOrigin = custom.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:');
    return `${wsOrigin}/api/live/ws/${encodeURIComponent(roomId)}`;
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/api/live/ws/${encodeURIComponent(roomId)}`;
}

const API_BASE = getApiBase();

export async function fetchSystemStatus(): Promise<SystemStatus> {
  const res = await fetch(`${API_BASE}/system/status`);
  if (!res.ok) throw new Error(`Status error: ${res.statusText}`);
  return res.json();
}

export async function updateIBMToken(token: string): Promise<SystemStatus> {
  const res = await fetch(`${API_BASE}/system/ibm-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  if (!res.ok) throw new Error(`IBM Token error: ${res.statusText}`);
  return res.json();
}

export async function runQKDSimulation(params: {
  num_qubits?: number;
  eve_probability?: number;
  channel_noise?: number;
  shots?: number;
  security_threshold?: number;
  command_text?: string;
  seed?: number;
}): Promise<QKDResult> {
  const res = await fetch(`${API_BASE}/qkd/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Simulation failed: ${res.statusText}`);
  return res.json();
}

export async function fetchAttackProfiles(): Promise<AttackProfile[]> {
  const res = await fetch(`${API_BASE}/attacks/profiles`);
  if (!res.ok) throw new Error(`Failed to load attack profiles: ${res.statusText}`);
  const data = await res.json();
  return data.profiles;
}

export async function runAttackSimulation(params: {
  attack_type: string;
  num_qubits?: number;
  command_text?: string;
}): Promise<AttackResult> {
  const res = await fetch(`${API_BASE}/attacks/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Attack simulation failed: ${res.statusText}`);
  return res.json();
}

export async function fetchArenaData(): Promise<ArenaData> {
  const res = await fetch(`${API_BASE}/experiments/arena`);
  if (!res.ok) throw new Error(`Arena sweep error: ${res.statusText}`);
  return res.json();
}

export async function fetchSecurityEvents(limit: number = 50): Promise<SecurityEvent[]> {
  const res = await fetch(`${API_BASE}/events?limit=${limit}`);
  if (!res.ok) throw new Error(`Failed to fetch events: ${res.statusText}`);
  const data = await res.json();
  return data.events;
}

export async function fetchDemoScenario(): Promise<DemoScenario> {
  const res = await fetch(`${API_BASE}/demo/scenario`);
  if (!res.ok) throw new Error(`Failed to fetch demo scenario: ${res.statusText}`);
  return res.json();
}

export async function inspectCircuit(params: {
  alice_bit: number;
  alice_basis: string;
  bob_basis: string;
  eve_intercepts: boolean;
  eve_basis?: string;
  channel_noise?: number;
}) {
  const query = new URLSearchParams({
    alice_bit: params.alice_bit.toString(),
    alice_basis: params.alice_basis,
    bob_basis: params.bob_basis,
    eve_intercepts: params.eve_intercepts.toString(),
    eve_basis: params.eve_basis || '+',
    channel_noise: (params.channel_noise || 0.0).toString(),
  });
  const res = await fetch(`${API_BASE}/qkd/circuit?${query.toString()}`);
  if (!res.ok) throw new Error(`Failed to inspect circuit: ${res.statusText}`);
  return res.json();
}

export async function runApproachComparison(params: {
  scenario_id?: string;
  eve_probability?: number;
  adversary_has_quantum_computer?: boolean;
  command_text?: string;
  traditional_algorithm?: string;
  traditional_ids_rule?: string;
  optical_tap_ratio?: number;
  adversary_crqc_qubits?: number;
  hndl_storage_years?: number;
  quantum_num_qubits?: number;
  quantum_channel_noise?: number;
  quantum_security_threshold?: number;
}): Promise<ComparisonResult> {
  const res = await fetch(`${API_BASE}/comparison/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Comparison simulation failed: ${res.statusText}`);
  return res.json();
}

export async function fetchUserTestCatalog(): Promise<UserTestCatalogItem[]> {
  const res = await fetch(`${API_BASE}/tests/catalog`);
  if (!res.ok) throw new Error(`Failed to fetch test catalog: ${res.statusText}`);
  const data = await res.json();
  return data.tests;
}

export async function runUserSafetyTests(params?: {
  test_ids?: string[];
  custom_command?: string;
  custom_simulate_wiretap?: boolean;
  custom_expected_block?: boolean;
}): Promise<UserTestRunResponse> {
  const res = await fetch(`${API_BASE}/tests/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params || {}),
  });
  if (!res.ok) throw new Error(`Test execution failed: ${res.statusText}`);
  return res.json();
}

export async function fetchLiveNetworkInfo(): Promise<LiveNetworkInfo> {
  const res = await fetch(`${API_BASE}/live/network-info`);
  if (!res.ok) throw new Error(`Network info error: ${res.statusText}`);
  return res.json();
}

export async function fetchLiveRoomState(
  roomId: string,
  role?: string,
  deviceName?: string
): Promise<LiveRoomState> {
  const q = new URLSearchParams({ room_id: roomId });
  if (role) q.set('role', role);
  if (deviceName) q.set('device_name', deviceName);
  const res = await fetch(`${API_BASE}/live/state?${q.toString()}`);
  if (!res.ok) throw new Error(`Live room error: ${res.statusText}`);
  return res.json();
}

export async function liveSenderSend(params: {
  room_id: string;
  facility: string;
  command_text: string;
  protection_mode?: string;
  device_name?: string;
}): Promise<LiveRoomState> {
  const res = await fetch(`${API_BASE}/live/sender/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Live send error: ${res.statusText}`);
  return res.json();
}

export async function liveHackerUpdate(params: {
  room_id: string;
  attack_active: boolean;
  intercept_rate: number;
  attack_mode?: string;
  device_name?: string;
}): Promise<LiveRoomState> {
  const res = await fetch(`${API_BASE}/live/hacker/update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Hacker update error: ${res.statusText}`);
  return res.json();
}

export async function liveSetProtectionMode(params: {
  room_id: string;
  protection_mode: 'quantum_shield' | 'traditional_old';
  device_name?: string;
}): Promise<LiveRoomState> {
  const res = await fetch(`${API_BASE}/live/mode`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Mode update error: ${res.statusText}`);
  return res.json();
}

export async function liveResetRoom(roomId: string): Promise<LiveRoomState> {
  const res = await fetch(`${API_BASE}/live/reset?room_id=${encodeURIComponent(roomId)}`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(`Reset room error: ${res.statusText}`);
  return res.json();
}



