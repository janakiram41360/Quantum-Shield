"""
QUANTUM-SHIELD — Comprehensive Automated Test Suite.
Verifies BB84 protocol correctness, QBER physics, Eve attack detection,
AES-256-GCM encryption/blocking interlock, ML anomaly inference, and API endpoints.
"""

import pytest
from fastapi.testclient import TestClient

from quantum.bb84 import BB84Simulator
from quantum.qber import calculate_qber, evaluate_security
from quantum.circuits import create_bb84_qubit_circuit, circuit_to_dict
from quantum.simulator import QuantumBackendManager
from backend.app.security.encryption import derive_aes_key_from_sifted_bits, encrypt_infrastructure_command
from ml.model import threat_detector
from backend.app.main import app

client = TestClient(app)


def test_1_bb84_generates_valid_raw_keys():
    """Requirement 1: BB84 generates valid raw keys."""
    sim = BB84Simulator()
    res = sim.run_bb84(num_qubits=100, eve_probability=0.0, seed=42)

    assert len(res["alice"]["raw_bits"]) == 100
    assert len(res["alice"]["bases"]) == 100
    assert len(res["bob"]["bases"]) == 100
    assert len(res["bob"]["measurements"]) == 100
    assert all(b in [0, 1] for b in res["alice"]["raw_bits"])
    assert all(base in ['+', '×'] for base in res["alice"]["bases"])
    assert all(base in ['+', '×'] for base in res["bob"]["bases"])


def test_2_matching_bases_are_correctly_sifted():
    """Requirement 2: Matching bases are correctly sifted."""
    sim = BB84Simulator()
    res = sim.run_bb84(num_qubits=100, eve_probability=0.0, seed=42)

    sifted_indices = res["sifting"]["sifted_indices"]
    alice_bases = res["alice"]["bases"]
    bob_bases = res["bob"]["bases"]

    # All sifted positions must have identical bases
    for idx in sifted_indices:
        assert alice_bases[idx] == bob_bases[idx]

    # All discarded positions must have different bases
    for idx in res["sifting"]["discarded_indices"]:
        assert alice_bases[idx] != bob_bases[idx]

    # Sifting efficiency should be approximately 50%
    assert 0.35 <= res["sifting"]["sifting_efficiency"] <= 0.65


def test_3_qber_correctly_calculated():
    """Requirement 3: QBER is correctly calculated."""
    alice_sifted = [1, 0, 1, 1, 0, 0, 1, 0]
    bob_sifted =   [1, 0, 0, 1, 0, 1, 1, 0]  # Errors at pos 2 and pos 5 -> 2 errors out of 8 -> 25%

    qber, errors, total = calculate_qber(alice_sifted, bob_sifted)
    assert total == 8
    assert errors == 2
    assert qber == 0.25


def test_4_no_eve_produces_zero_or_low_qber():
    """Requirement 4: No-Eve experiments produce low/zero expected QBER in noise-free simulation."""
    sim = BB84Simulator()
    res = sim.run_bb84(num_qubits=200, eve_probability=0.0, channel_noise=0.0, seed=123)

    assert res["qber"]["value"] == 0.0
    assert res["security"]["is_secure"] is True
    assert res["security"]["decision"] == "ACCEPT_KEY"


def test_5_intercept_resend_causes_statistically_higher_qber():
    """Requirement 5: Intercept-resend causes statistically higher QBER (~25% at 100% Eve)."""
    sim = BB84Simulator()
    res = sim.run_bb84(num_qubits=400, eve_probability=1.0, channel_noise=0.0, seed=777)

    # Theoretical expectation is ~25%
    qber_pct = res["qber"]["percentage"]
    assert 18.0 <= qber_pct <= 32.0
    assert res["qber"]["value"] > 0.11
    assert res["security"]["is_secure"] is False


def test_6_compromised_keys_are_rejected():
    """Requirement 6: Compromised keys are rejected."""
    eval_secure = evaluate_security(qber=0.02, threshold=0.11)
    assert eval_secure["is_secure"] is True
    assert eval_secure["decision"] == "ACCEPT_KEY"

    eval_compromised = evaluate_security(qber=0.18, threshold=0.11)
    assert eval_compromised["is_secure"] is False
    assert eval_compromised["decision"] == "REJECT_KEY"


def test_7_secure_keys_allow_encryption_and_decryption_and_blocks_compromised():
    """Requirement 7: Secure keys allow encryption/decryption; compromised keys block command."""
    sifted_bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1]

    # Authorized case
    res_auth = encrypt_infrastructure_command(
        command_text="OPEN SUBSTATION VALVE #4",
        sifted_key_bits=sifted_bits,
        is_secure=True,
        qber=0.02,
        threshold=0.11
    )
    assert res_auth["authorized"] is True
    assert res_auth["status"] == "SECURE_DELIVERED"
    assert res_auth["decrypted_command"] == "OPEN SUBSTATION VALVE #4"
    assert res_auth["decryption_verified"] is True

    # Blocked case (compromised key)
    res_blocked = encrypt_infrastructure_command(
        command_text="OPEN SUBSTATION VALVE #4",
        sifted_key_bits=sifted_bits,
        is_secure=False,
        qber=0.19,
        threshold=0.11
    )
    assert res_blocked["authorized"] is False
    assert res_blocked["status"] == "COMMAND_BLOCKED"
    assert res_blocked["ciphertext_hex"] is None
    assert res_blocked["decrypted_command"] is None


def test_8_ai_detects_anomalous_experiment_patterns():
    """Requirement 8: AI detects anomalous experiment patterns and explains reasons."""
    # Normal telemetry
    normal_pred = threat_detector.predict_threat({
        "qber": 0.015,
        "eve_probability": 0.0,
        "channel_noise": 0.01,
        "key_rejection_rate": 0.0
    })
    assert normal_pred["threat_score"] < 35
    assert normal_pred["classification"] in ["NORMAL", "SUSPICIOUS"]

    # Attack telemetry
    attack_pred = threat_detector.predict_threat({
        "qber": 0.22,
        "eve_probability": 0.75,
        "channel_noise": 0.05,
        "key_rejection_rate": 1.0
    })
    assert attack_pred["threat_score"] >= 75
    assert attack_pred["classification"] in ["HIGH RISK", "CRITICAL"]
    assert len(attack_pred["reasons"]) > 0
    assert any("QBER" in r for r in attack_pred["reasons"])


def test_9_api_endpoints_work():
    """Requirement 9: API endpoints work."""
    # System status
    resp = client.get("/api/system/status")
    assert resp.status_code == 200
    assert resp.json()["system_name"] == "QUANTUM-SHIELD"

    # QKD Simulation
    resp = client.post("/api/qkd/simulate", json={
        "num_qubits": 50,
        "eve_probability": 0.0,
        "command_text": "REDUCE POWER OUTPUT TO 70%",
        "seed": 42
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["protocol"] == "BB84"
    assert "qber" in data
    assert "ai_threat" in data
    assert "crypto" in data
    assert data["crypto"]["authorized"] is True

    # Attack simulation
    resp = client.post("/api/attacks/simulate", json={
        "attack_type": "intercept_resend",
        "num_qubits": 60
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["attack_summary"]["severity"] == "CRITICAL"
    assert data["attack_summary"]["final_system_decision"] == "COMMAND_BLOCKED"


def test_10_ibm_backend_gracefully_falls_back():
    """Requirement 10: IBM backend failure gracefully falls back to simulator."""
    mgr = QuantumBackendManager()
    mgr.set_ibm_token("INVALID_TOKEN_FOR_TESTING_PURPOSES_123456")
    status = mgr.get_status()
    assert status["is_ibm_quantum_connected"] is True

    # Even with dummy token, simulator initializes and executes successfully
    sim = mgr.get_simulator()
    res = sim.run_bb84(num_qubits=20, seed=1)
    assert res["protocol"] == "BB84"
    assert len(res["alice"]["raw_bits"]) == 20
