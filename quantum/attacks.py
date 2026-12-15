"""
QUANTUM-SHIELD — Quantum Cyber Attack Profiles and Simulation Modes.
Provides 6 distinct attack vectors affecting quantum & classical channels.
"""

from enum import Enum
from typing import Dict, Any


class AttackType(str, Enum):
    NO_ATTACK = "no_attack"
    INTERCEPT_RESEND = "intercept_resend"
    CHANNEL_NOISE = "channel_noise"
    PACKET_LOSS = "packet_loss"
    AUTHENTICATION_FAILURE = "auth_failure"
    ABNORMAL_MEASUREMENT = "abnormal_measurement"


ATTACK_PROFILES: Dict[str, Dict[str, Any]] = {
    AttackType.NO_ATTACK.value: {
        "id": AttackType.NO_ATTACK.value,
        "name": "Normal Operation (No Attack)",
        "description": "Baseline ideal or near-ideal quantum channel. No interception, minimal dark counts.",
        "severity": "NORMAL",
        "eve_probability": 0.0,
        "channel_noise": 0.01,
        "packet_loss": 0.02,
        "auth_tampered": False,
        "measurement_bias": 0.0,
        "expected_qber_range": "0.0% – 2.0%",
        "qkd_response": "Proceed with key sifting, error reconciliation, and HKDF privacy amplification.",
        "ai_response": "Telemetry within nominal baseline bounds. Threat score < 15/100.",
        "system_decision": "TRANSMIT_AUTHORIZED"
    },
    AttackType.INTERCEPT_RESEND.value: {
        "id": AttackType.INTERCEPT_RESEND.value,
        "name": "Eve Intercept-Resend Attack",
        "description": "Eavesdropper intercepts flying qubits, measures in a randomly chosen basis, and prepares a replacement qubit toward Bob.",
        "severity": "CRITICAL",
        "eve_probability": 0.65,
        "channel_noise": 0.02,
        "packet_loss": 0.04,
        "auth_tampered": False,
        "measurement_bias": 0.0,
        "expected_qber_range": "15.0% – 26.0%",
        "qkd_response": "QBER significantly exceeds 11% threshold. Shared key discarded immediately.",
        "ai_response": "Isolation Forest detects severe state collapse anomaly. Threat score > 85/100.",
        "system_decision": "ABORT_AND_BLOCK_COMMAND"
    },
    AttackType.CHANNEL_NOISE.value: {
        "id": AttackType.CHANNEL_NOISE.value,
        "name": "Environmental Polarization Drift / Fiber Noise",
        "description": "High thermal decoherence, fiber bending, or birefringence causing stochastic phase/bit rotations on the quantum link.",
        "severity": "HIGH",
        "eve_probability": 0.10,
        "channel_noise": 0.32,
        "packet_loss": 0.08,
        "auth_tampered": False,
        "measurement_bias": 0.0,
        "expected_qber_range": "12.0% – 20.0%",
        "qkd_response": "High bit-error rate triggers quantum channel realignment protocol.",
        "ai_response": "Moderate threat detected. Differentiated from intercept-resend by absence of basis correlation.",
        "system_decision": "HOLD_RECALIBRATE"
    },
    AttackType.PACKET_LOSS.value: {
        "id": AttackType.PACKET_LOSS.value,
        "name": "High Photon Absorption / Detector Blinding",
        "description": "High optical attenuation or bright-light blinding against single-photon avalanche photodiode (SPAD) detectors.",
        "severity": "HIGH",
        "eve_probability": 0.15,
        "channel_noise": 0.05,
        "packet_loss": 0.68,
        "auth_tampered": False,
        "measurement_bias": 0.0,
        "expected_qber_range": "5.0% – 12.0%",
        "qkd_response": "Throughput collapse: Key generation rate drops below minimum operational threshold.",
        "ai_response": "Sudden drop in photon arrival rate flagged as physical layer DoS / detector blinding attempt.",
        "system_decision": "WARN_INSUFFICIENT_KEYRATE"
    },
    AttackType.AUTHENTICATION_FAILURE.value: {
        "id": AttackType.AUTHENTICATION_FAILURE.value,
        "name": "Classical Channel Man-in-the-Middle (MITM)",
        "description": "Adversary tampers with the classical basis announcement messages or authentication tags (Wegman-Carter MAC violation).",
        "severity": "CRITICAL",
        "eve_probability": 0.20,
        "channel_noise": 0.02,
        "packet_loss": 0.03,
        "auth_tampered": True,
        "measurement_bias": 0.0,
        "expected_qber_range": "N/A (Classical auth invalid)",
        "qkd_response": "Classical MAC verification failed. Entire QKD session terminated instantly before sifting.",
        "ai_response": "Authentication signature mismatch flagged. Immediate alert dispatched to SOC.",
        "system_decision": "ISOLATE_CHANNEL"
    },
    AttackType.ABNORMAL_MEASUREMENT.value: {
        "id": AttackType.ABNORMAL_MEASUREMENT.value,
        "name": "Asymmetric Measurement / Basis Bias Attack",
        "description": "Attacker introduces side-channel timing skew or quantum Trojan horse exploiting Bob's detector efficiency mismatch.",
        "severity": "SUSPICIOUS",
        "eve_probability": 0.35,
        "channel_noise": 0.08,
        "packet_loss": 0.15,
        "auth_tampered": False,
        "measurement_bias": 0.45,
        "expected_qber_range": "9.0% – 15.0%",
        "qkd_response": "Basis statistical skew detected exceeding Poissonian variance.",
        "ai_response": "AI Anomaly detector identifies detector efficiency loophole pattern.",
        "system_decision": "TRIGGER_BASIS_RANDOMIZATION"
    }
}


def get_attack_profile(attack_type: str) -> Dict[str, Any]:
    return ATTACK_PROFILES.get(attack_type, ATTACK_PROFILES[AttackType.NO_ATTACK.value])
