export interface SystemStatus {
  active_backend: string;
  is_ibm_quantum_connected: boolean;
  has_ibm_token: boolean;
  token_masked?: string | null;
  qiskit_version: string;
  system_name: string;
  version: string;
  architecture: string;
  available_backends: Array<{
    name: string;
    type: string;
    status: string;
    qubits: number;
    default: boolean;
  }>;
}

export interface RepresentativeCircuit {
  name: string;
  num_qubits: number;
  depth: number;
  gates: Array<{
    name: string;
    qubits: number[];
    clbits: number[];
    params?: number[];
  }>;
  ascii_diagram: string;
  qubit_index: number;
  alice_bit: number;
  alice_basis: string;
  bob_basis: string;
  eve_intercepted: boolean;
  eve_basis?: string | null;
}

export interface QKDResult {
  session_id: string;
  protocol: string;
  qiskit_version: string;
  backend: string;
  num_qubits: number;
  shots: number;
  eve_probability: number;
  channel_noise: number;
  intercepted_qubits_count: number;
  execution_time_ms: number;
  alice: {
    raw_bits: number[];
    bases: string[];
    sifted_key: number[];
    sifted_key_str: string;
  };
  bob: {
    bases: string[];
    measurements: number[];
    sifted_key: number[];
    sifted_key_str: string;
  };
  eve: {
    intercepted_flags: boolean[];
    bases: (string | null)[];
    measurements: (number | null)[];
    intercept_count: number;
  };
  sifting: {
    sifted_indices: number[];
    discarded_indices: number[];
    sifted_length: number;
    sifting_efficiency: number;
    sifting_efficiency_percentage: number;
  };
  qber: {
    value: number;
    percentage: number;
    error_bits_count: number;
    total_sifted_bits: number;
    theoretical_expectation: number;
    threshold: number;
    threshold_percentage: number;
  };
  security: {
    status: string;
    decision: string;
    is_secure: boolean;
    qber: number;
    qber_percentage: number;
    threshold: number;
    threshold_percentage: number;
    reason: string;
  };
  circuits: RepresentativeCircuit[];
  crypto: {
    authorized: boolean;
    status: string;
    reason: string;
    plaintext_command: string;
    derived_key_preview?: string;
    key_length_bits?: number;
    ciphertext_hex?: string | null;
    nonce_hex?: string | null;
    auth_tag_hex?: string | null;
    decrypted_command?: string | null;
    decryption_verified?: boolean;
    transmission_delivered: boolean;
    security_layer: string;
  };
  ai_threat: {
    threat_score: number;
    classification: 'NORMAL' | 'SUSPICIOUS' | 'HIGH RISK' | 'CRITICAL';
    badge_color: string;
    anomaly_detected: boolean;
    reasons: string[];
    primary_reason: string;
    recommended_action: string;
    feature_impacts: Array<{
      feature: string;
      current_value: number;
      baseline_value: number;
      anomaly_weight: number;
    }>;
  };
  telemetry: {
    key_gen_rate_kbps: number;
    packet_loss_rate: number;
    quantum_channel_disturbance: number;
  };
}

export interface AttackProfile {
  id: string;
  name: string;
  description: string;
  severity: string;
  eve_probability: number;
  channel_noise: number;
  packet_loss: number;
  auth_tampered: boolean;
  expected_qber_range: string;
  qkd_response: string;
  ai_response: string;
  system_decision: string;
}

export interface AttackResult {
  attack_profile: AttackProfile;
  experiment: QKDResult;
  attack_summary: {
    attack_name: string;
    severity: string;
    qber_impact: string;
    qkd_response: string;
    ai_response: string;
    final_system_decision: string;
  };
}

export interface ArenaPreset {
  id: string;
  label: string;
  eve_probability: number;
  qber: number;
  theoretical_qber: number;
  key_accepted: boolean;
  sifted_length: number;
  threat_score: number;
  classification: string;
}

export interface ArenaCurvePoint {
  eve_probability_pct: number;
  qber_simulated: number;
  qber_theoretical: number;
  threshold: number;
  key_acceptance_rate: number;
  threat_score: number;
  key_gen_rate_kbps: number;
}

export interface ArenaData {
  presets: ArenaPreset[];
  sweep_curve: ArenaCurvePoint[];
}

export interface SecurityEvent {
  id: number;
  timestamp: string;
  event_time_str: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';
  event_type: string;
  description: string;
  qber: number;
  threat_score: number;
  mitigation_action: string;
}

export interface DemoScene {
  scene: number;
  title: string;
  tagline: string;
  duration_sec: number;
  narration: string;
  params: Record<string, any>;
  expected: Record<string, any>;
}

export interface DemoScenario {
  title: string;
  description: string;
  scenes: DemoScene[];
}

export interface ComparisonMatrixItem {
  dimension: string;
  traditional: string;
  quantum_shield: string;
  advantage: string;
}

export interface WhyQuantumWinsPillar {
  pillar_id: string;
  title: string;
  quantum_advantage: string;
  traditional_flaw: string;
  summary: string;
  metric_quantum: string;
  metric_traditional: string;
}

export interface ApproachData {
  name: string;
  core_primitive: string;
  physical_layer_tracking: boolean;
  eavesdropping_detected: boolean;
  qber_percentage: number | string;
  security_threshold?: number | string;
  detection_certainty: string;
  threat_score: number;
  threat_classification: string;
  harvest_resilience: string;
  shor_resilience: string;
  command_action: string;
  grid_physical_state: string;
  inputs_taken: string[];
  experiment_details?: any;
  algorithm_selected?: string;
  ids_rule_selected?: string;
  optical_tap_ratio_pct?: number;
  attenuation_db?: number;
  otdr_alarm_triggered?: boolean;
  photons_per_bit?: number;
  photons_siphoned?: number;
  photons_received?: number;
  adversary_crqc_qubits?: number;
  hndl_storage_years?: number;
  ids_diagnostic?: string;
  cryptanalysis?: {
    algorithm: string;
    math_problem: string;
    classical_security_bits: number;
    classical_crack_time: string;
    logical_qubits_required: number;
    shor_crack_time_sec: number;
    shor_active: boolean;
    crypto_status: string;
  };
}

export interface ComparisonResult {
  scenario_id: string;
  eve_probability: number;
  adversary_has_quantum_computer: boolean;
  command_text: string;
  traditional_inputs?: {
    algorithm: string;
    ids_rule: string;
    optical_tap_ratio: number;
    adversary_crqc_qubits: number;
    hndl_storage_years: number;
  };
  quantum_inputs?: {
    num_qubits: number;
    channel_noise: number;
    security_threshold: number;
    eve_probability: number;
  };
  quantum_shield: ApproachData;
  traditional: ApproachData;
  why_quantum_wins?: WhyQuantumWinsPillar[];
  comparison_matrix: ComparisonMatrixItem[];
}

export interface UserTestCatalogItem {
  id: string;
  code: string;
  category: string;
  user_title: string;
  user_goal: string;
  user_steps: string;
  expected_plain: string;
}

export interface UserTestResult extends UserTestCatalogItem {
  passed: boolean;
  actual_plain: string;
  technical_proof: string;
  duration_ms: number;
}

export interface UserTestRunResponse {
  total: number;
  passed: number;
  failed: number;
  pass_rate_pct: number;
  overall_status: 'ALL_CHECKS_PASSED' | 'ATTENTION_NEEDED';
  executed_at: string;
  results: UserTestResult[];
}

export type LiveRole = 'sender' | 'hacker' | 'receiver';

export interface LiveRolePresence {
  connected: boolean;
  device_name: string;
  last_seen: number;
}

export interface LiveTransmission {
  tx_id: string;
  timestamp: string;
  facility: string;
  command_text: string;
  protection_mode: 'quantum_shield' | 'traditional_old';
  hacker_was_attacking: boolean;
  hacker_intercept_rate: number;
  wire_status: 'DELIVERED_SAFELY' | 'BLOCKED_WIRETAP_DETECTED' | 'COMPROMISED_SILENTLY' | 'DELIVERED_TRADITIONAL';
  qber_percentage: number;
  ai_threat_score: number;
  ai_classification: string;
  ai_reason: string;
  ciphertext_preview: string;
  sender_view: {
    verdict: string;
    safe: boolean;
    blocked: boolean;
  };
  hacker_view: {
    status: string;
    captured_text: string;
    stole_secret: boolean;
    caught: boolean;
  };
  receiver_view: {
    status: string;
    message: string;
    valve_state: string;
    executed_command: string | null;
    blocked: boolean;
    compromised: boolean;
  };
}

export interface LiveRoomState {
  room_id: string;
  protection_mode: 'quantum_shield' | 'traditional_old';
  hacker_config: {
    attack_active: boolean;
    intercept_rate: number;
    attack_mode: string;
    updated_at: number;
  };
  roles: {
    sender: LiveRolePresence;
    hacker: LiveRolePresence;
    receiver: LiveRolePresence;
  };
  latest_transmission: LiveTransmission | null;
  transmissions: LiveTransmission[];
  version: number;
  server_time: string;
}

export interface LiveNetworkInfo {
  primary_ip: string;
  all_ips: string[];
  frontend_port: number;
  links: {
    sender: string;
    hacker: string;
    receiver: string;
  };
}



