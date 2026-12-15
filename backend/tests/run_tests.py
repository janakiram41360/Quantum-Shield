"""
QUANTUM-SHIELD — Standalone Automated Test Runner.
Executes all 10 core scientific, cryptographic, AI, and architectural test cases.
"""

import sys
import os

# Ensure backend and root are on sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT_DIR = os.path.dirname(BASE_DIR)
sys.path.insert(0, ROOT_DIR)
sys.path.insert(0, BASE_DIR)

from quantum.bb84 import BB84Simulator
from quantum.qber import calculate_qber, evaluate_security
from quantum.circuits import create_bb84_qubit_circuit, circuit_to_dict
from quantum.simulator import QuantumBackendManager
from backend.app.security.encryption import derive_aes_key_from_sifted_bits, encrypt_infrastructure_command
from ml.model import threat_detector
from backend.app.services.orchestrator import orchestrator


def run_all_tests():
    passed = 0
    total = 13
    print("=" * 70)
    print(" QUANTUM-SHIELD -- AUTOMATED VERIFICATION TEST SUITE")
    print("=" * 70)

    # Test 1: BB84 valid raw keys
    try:
        sim = BB84Simulator()
        res = sim.run_bb84(num_qubits=100, eve_probability=0.0, seed=42)
        assert len(res["alice"]["raw_bits"]) == 100
        assert len(res["alice"]["bases"]) == 100
        assert len(res["bob"]["bases"]) == 100
        assert len(res["bob"]["measurements"]) == 100
        assert all(b in [0, 1] for b in res["alice"]["raw_bits"])
        assert all(b in ['+', '×'] for b in res["alice"]["bases"])
        print("[PASS] Test 1: BB84 generates valid raw keys and random conjugate bases")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 1: {e}")

    # Test 2: Matching bases sifting
    try:
        sim = BB84Simulator()
        res = sim.run_bb84(num_qubits=100, eve_probability=0.0, seed=42)
        sifted_indices = res["sifting"]["sifted_indices"]
        for idx in sifted_indices:
            assert res["alice"]["bases"][idx] == res["bob"]["bases"][idx]
        for idx in res["sifting"]["discarded_indices"]:
            assert res["alice"]["bases"][idx] != res["bob"]["bases"][idx]
        assert 0.35 <= res["sifting"]["sifting_efficiency"] <= 0.65
        print(f"[PASS] Test 2: Matching bases correctly sifted (Efficiency: {res['sifting']['sifting_efficiency_percentage']}%)")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 2: {e}")

    # Test 3: QBER mathematical calculation
    try:
        alice_sifted = [1, 0, 1, 1, 0, 0, 1, 0]
        bob_sifted =   [1, 0, 0, 1, 0, 1, 1, 0]  # 2 errors out of 8 = 25%
        qber, errors, tot = calculate_qber(alice_sifted, bob_sifted)
        assert tot == 8 and errors == 2 and qber == 0.25
        print(f"[PASS] Test 3: QBER calculated mathematically (Errors: {errors}/{tot} = {qber*100}%)")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 3: {e}")

    # Test 4: No-Eve produces zero/low QBER in noise-free simulation
    try:
        sim = BB84Simulator()
        res = sim.run_bb84(num_qubits=200, eve_probability=0.0, channel_noise=0.0, seed=123)
        assert res["qber"]["value"] == 0.0
        assert res["security"]["is_secure"] is True
        assert res["security"]["decision"] == "ACCEPT_KEY"
        print(f"[PASS] Test 4: Ideal channel without Eve produces QBER = 0.0% (SECURE)")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 4: {e}")

    # Test 5: Intercept-resend causes statistically higher QBER
    try:
        sim = BB84Simulator()
        res = sim.run_bb84(num_qubits=400, eve_probability=1.0, channel_noise=0.0, seed=777)
        qber_pct = res["qber"]["percentage"]
        assert 18.0 <= qber_pct <= 32.0
        assert res["security"]["is_secure"] is False
        print(f"[PASS] Test 5: Intercept-resend attack causes QBER surge ({qber_pct}% ~ 25% theoretical limit)")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 5: {e}")

    # Test 6: Compromised keys are rejected
    try:
        eval_sec = evaluate_security(qber=0.02, threshold=0.11)
        assert eval_sec["decision"] == "ACCEPT_KEY"
        eval_comp = evaluate_security(qber=0.18, threshold=0.11)
        assert eval_comp["decision"] == "REJECT_KEY"
        print("[PASS] Test 6: Security threshold policy enforced (Threshold = 11.0%)")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 6: {e}")

    # Test 7: AES-256-GCM encryption & automated command blocking interlock
    try:
        sifted_bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1]
        res_auth = encrypt_infrastructure_command("OPEN SUBSTATION VALVE #4", sifted_bits, True, 0.02, 0.11)
        assert res_auth["authorized"] is True
        assert res_auth["decrypted_command"] == "OPEN SUBSTATION VALVE #4"

        res_block = encrypt_infrastructure_command("OPEN SUBSTATION VALVE #4", sifted_bits, False, 0.19, 0.11)
        assert res_block["authorized"] is False
        assert res_block["status"] == "COMMAND_BLOCKED"
        print("[PASS] Test 7: AES-256-GCM encryption verified & compromised command successfully blocked")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 7: {e}")

    # Test 8: AI anomaly detection and explainability
    try:
        norm_ai = threat_detector.predict_threat({"qber": 0.015, "eve_probability": 0.0})
        assert norm_ai["threat_score"] < 35
        att_ai = threat_detector.predict_threat({"qber": 0.22, "eve_probability": 0.75, "key_rejection_rate": 1.0})
        assert att_ai["threat_score"] >= 75
        assert len(att_ai["reasons"]) > 0
        print(f"[PASS] Test 8: AI Isolation Forest flags attack (Score: {att_ai['threat_score']}/100, {att_ai['classification']})")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 8: {e}")

    # Test 9: Security orchestrator pipeline
    try:
        pipeline = orchestrator.run_full_qkd_pipeline(
            num_qubits=50,
            eve_probability=0.0,
            command_text="REDUCE POWER OUTPUT TO 70%",
            seed=42
        )
        assert pipeline["protocol"] == "BB84"
        assert pipeline["crypto"]["authorized"] is True
        assert pipeline["crypto"]["decrypted_command"] == "REDUCE POWER OUTPUT TO 70%"
        print("[PASS] Test 9: End-to-end Orchestrator pipeline executed successfully")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 9: {e}")

    # Test 10: IBM backend graceful fallback
    try:
        mgr = QuantumBackendManager()
        mgr.set_ibm_token("TESTING_TOKEN_1234567890")
        assert mgr.get_status()["is_ibm_quantum_connected"] is True
        sim = mgr.get_simulator()
        res = sim.run_bb84(num_qubits=20, seed=1)
        assert len(res["alice"]["raw_bits"]) == 20
        print("[PASS] Test 10: IBM Quantum backend integration with graceful fallback verified")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 10: {e}")

    # Test 11: Dual Paradigm Comparison with Traditional Inputs
    try:
        comp = orchestrator.run_approach_comparison(
            scenario_id="optical_tap",
            eve_probability=0.65,
            command_text="OPEN SUBSTATION VALVE #4",
            traditional_algorithm="RSA-2048",
            traditional_ids_rule="snort_signature",
            optical_tap_ratio=0.05,
            adversary_crqc_qubits=4096,
            hndl_storage_years=5
        )
        assert comp["traditional"]["optical_tap_ratio_pct"] == 5.0
        assert comp["traditional"]["attenuation_db"] == 0.223
        assert comp["traditional"]["otdr_alarm_triggered"] is False
        assert comp["traditional"]["cryptanalysis"]["logical_qubits_required"] == 4098
        assert len(comp["why_quantum_wins"]) == 4
        assert len(comp["comparison_matrix"]) == 6
        assert comp["quantum_shield"]["security_threshold"] == 11.0
        print("[PASS] Test 11: Dual Paradigm Comparison with configurable traditional inputs and scientific proofs verified")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 11: {e}")

    # Test 12: In-App Plain-English User Safety Test Runner (+ Custom Test)
    try:
        cat = orchestrator.get_user_test_catalog()
        assert len(cat) == 8
        report = orchestrator.run_user_safety_tests(
            custom_command="CLOSE WATER PLANT VALVE #2",
            custom_simulate_wiretap=True,
            custom_expected_block=True
        )
        assert report["total"] == 9
        assert report["passed"] == 9
        assert report["overall_status"] == "ALL_CHECKS_PASSED"
        print(f"[PASS] Test 12: In-App User Safety Test Runner verified ({report['passed']}/{report['total']} checks passed)")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 12: {e}")

    # Test 13: 3-System Real-Time Team Session (Sender / Hacker / Receiver)
    try:
        from backend.app.services.live_room import live_room_manager
        room_id = "TEST-ROOM-3SYS"
        live_room_manager.reset_room(room_id)
        live_room_manager.update_hacker(room_id=room_id, attack_active=True, intercept_rate=0.75)

        # Scenario A: Quantum-Shield catches Hacker & blocks Receiver execution
        s_qs = live_room_manager.send_from_sender(
            room_id=room_id,
            facility="Power Grid Substation #4",
            command_text="OPEN SUBSTATION VALVE #4",
            protection_mode="quantum_shield"
        )
        tx_qs = s_qs["latest_transmission"]
        assert tx_qs["wire_status"] == "BLOCKED_WIRETAP_DETECTED"
        assert tx_qs["receiver_view"]["blocked"] is True
        assert tx_qs["hacker_view"]["caught"] is True

        # Scenario B: Old Security is silently compromised under same Hacker tap
        s_old = live_room_manager.send_from_sender(
            room_id=room_id,
            facility="Power Grid Substation #4",
            command_text="OPEN SUBSTATION VALVE #4",
            protection_mode="traditional_old"
        )
        tx_old = s_old["latest_transmission"]
        assert tx_old["wire_status"] == "COMPROMISED_SILENTLY"
        assert tx_old["hacker_view"]["stole_secret"] is True
        assert tx_old["receiver_view"]["compromised"] is True
        print("[PASS] Test 13: 3-System Team Session (Sender / Hacker / Receiver) verified in both Quantum-Shield and Legacy modes")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Test 13: {e}")

    print("=" * 70)
    print(f" RESULT: {passed}/{total} TESTS PASSED ({passed/total*100:.0f}%)")
    print("=" * 70)

    if passed == total:
        print(">>> ALL VERIFICATION REQUIREMENTS SATISFIED! <<<")
        return 0
    return 1


if __name__ == "__main__":
    sys.exit(run_all_tests())
