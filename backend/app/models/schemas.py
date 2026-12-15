"""
QUANTUM-SHIELD — Pydantic Schemas for API Requests and Responses.
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class QKDSimulationRequest(BaseModel):
    num_qubits: int = Field(default=100, ge=10, le=1000, description="Number of qubits in BB84 burst")
    eve_probability: float = Field(default=0.0, ge=0.0, le=1.0, description="Probability of Eve intercepting each qubit")
    channel_noise: float = Field(default=0.0, ge=0.0, le=0.5, description="Physical fiber channel noise index")
    shots: int = Field(default=1000, ge=100, le=10000, description="Simulation shots")
    security_threshold: float = Field(default=0.11, ge=0.01, le=0.5, description="QBER security threshold (default 11%)")
    command_text: str = Field(default="OPEN SUBSTATION VALVE #4", description="Critical infrastructure command to transmit")
    seed: Optional[int] = Field(default=None, description="Optional random seed for reproducibility")


class IBMTokenRequest(BaseModel):
    token: str = Field(..., description="IBM Quantum API Token")


class AttackSimulationRequest(BaseModel):
    attack_type: str = Field(default="intercept_resend", description="Attack type ID")
    num_qubits: int = Field(default=100, ge=10, le=1000)
    command_text: str = Field(default="REDUCE POWER OUTPUT TO 70%")


class AIPredictRequest(BaseModel):
    qber: float = Field(default=0.02, ge=0.0, le=1.0)
    eve_probability: float = Field(default=0.0, ge=0.0, le=1.0)
    packet_loss: float = Field(default=0.03, ge=0.0, le=1.0)
    key_gen_rate_kbps: float = Field(default=24.5, ge=0.0)
    key_rejection_rate: float = Field(default=0.0, ge=0.0, le=1.0)
    channel_noise: float = Field(default=0.02, ge=0.0, le=1.0)
    latency_ms: float = Field(default=12.0, ge=0.0)
    measurement_mismatch: float = Field(default=0.02, ge=0.0, le=1.0)
    intercepted_ratio: float = Field(default=0.0, ge=0.0, le=1.0)


class CircuitInspectRequest(BaseModel):
    alice_bit: int = Field(default=1, ge=0, le=1)
    alice_basis: str = Field(default="+")
    bob_basis: str = Field(default="+")
    eve_intercepts: bool = Field(default=False)
    eve_basis: Optional[str] = Field(default="+")
    channel_noise: float = Field(default=0.0)


class ComparisonRequest(BaseModel):
    scenario_id: str = Field(default="optical_tap", description="Attack scenario identifier")
    eve_probability: float = Field(default=0.65, ge=0.0, le=1.0, description="Optical interception rate")
    adversary_has_quantum_computer: bool = Field(default=False, description="Adversary has CRQC running Shor's algorithm")
    command_text: str = Field(default="OPEN SUBSTATION VALVE #4", description="Critical grid command")
    # Dedicated Traditional Approach Inputs:
    traditional_algorithm: str = Field(default="RSA-2048", description="Classical public key algorithm: RSA-2048, ECC P-256, RSA-1024, Diffie-Hellman-2048")
    traditional_ids_rule: str = Field(default="snort_signature", description="Classical IDS rule type: snort_signature, packet_volume_threshold, deep_packet_inspection")
    optical_tap_ratio: float = Field(default=0.05, ge=0.01, le=0.50, description="Beam splitter ratio: 0.01 to 0.50 (e.g. 0.05 = 5% optical tap)")
    adversary_crqc_qubits: int = Field(default=4096, ge=0, le=16384, description="Adversary CRQC logical qubits running Shor's algorithm")
    hndl_storage_years: int = Field(default=5, ge=1, le=25, description="Years ciphertext stored in adversary archive for HNDL")
    # Dedicated Quantum Approach Inputs:
    quantum_num_qubits: int = Field(default=100, ge=10, le=1000, description="Number of single qubits in QKD burst")
    quantum_channel_noise: float = Field(default=0.01, ge=0.0, le=0.25, description="Intrinsic optical fiber channel noise")
    quantum_security_threshold: float = Field(default=0.11, ge=0.01, le=0.50, description="QBER cutoff threshold for key rejection")


class UserTestRunRequest(BaseModel):
    test_ids: Optional[List[str]] = Field(default=None, description="Optional list of test IDs to run (runs all if omitted)")
    custom_command: Optional[str] = Field(default=None, description="Optional custom facility order to test")
    custom_simulate_wiretap: bool = Field(default=False, description="Whether to simulate an active wiretap on custom test")
    custom_expected_block: bool = Field(default=False, description="Whether custom test expects the order to be blocked")


class LiveSenderRequest(BaseModel):
    room_id: str = Field(default="TEAM-LIVE", description="Shared room code across 3 systems")
    facility: str = Field(default="Power Grid Substation #4", description="Target facility")
    command_text: str = Field(default="OPEN SUBSTATION VALVE #4", description="Command to transmit")
    protection_mode: Optional[str] = Field(default=None, description="'quantum_shield' or 'traditional_old'")
    device_name: Optional[str] = Field(default="Sender Laptop", description="Sender device display label")


class LiveHackerRequest(BaseModel):
    room_id: str = Field(default="TEAM-LIVE", description="Shared room code across 3 systems")
    attack_active: bool = Field(default=True, description="Whether Hacker wiretap is armed")
    intercept_rate: float = Field(default=0.65, ge=0.05, le=1.0, description="Wiretap interception ratio")
    attack_mode: str = Field(default="wiretap", description="'wiretap' or 'optical_splitter'")
    device_name: Optional[str] = Field(default="Hacker Laptop", description="Hacker device display label")


class LiveModeRequest(BaseModel):
    room_id: str = Field(default="TEAM-LIVE", description="Shared room code across 3 systems")
    protection_mode: str = Field(default="quantum_shield", description="'quantum_shield' or 'traditional_old'")
    device_name: Optional[str] = Field(default="Sender Laptop", description="Device updating mode")



