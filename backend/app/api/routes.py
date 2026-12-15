"""
QUANTUM-SHIELD — FastAPI Route Handlers.
Exposes REST endpoints for QKD simulation, quantum circuit inspection, attack simulation,
AI anomaly detection, database audit trails, and the Hackathon Demo Mode scenario.
"""

from fastapi import APIRouter, HTTPException, Query, WebSocket, WebSocketDisconnect
from typing import Dict, Any, Optional, List
from collections import defaultdict

from backend.app.models.schemas import (
    QKDSimulationRequest,
    IBMTokenRequest,
    AttackSimulationRequest,
    AIPredictRequest,
    CircuitInspectRequest,
    ComparisonRequest,
    UserTestRunRequest,
    LiveSenderRequest,
    LiveHackerRequest,
    LiveModeRequest
)
from backend.app.services.orchestrator import orchestrator
from backend.app.services.live_room import live_room_manager, get_lan_ipv4_addresses
from quantum.simulator import backend_manager
from quantum.attacks import ATTACK_PROFILES
from quantum.circuits import create_bb84_qubit_circuit, circuit_to_dict
from ml.model import threat_detector
from backend.app.database.db import get_recent_security_events, get_experiment_history

router = APIRouter(prefix="/api")


@router.get("/system/status")
def get_system_status() -> Dict[str, Any]:
    """Returns status of Qiskit environment, simulator backends, and IBM Quantum credentials."""
    status = backend_manager.get_status()
    status["system_name"] = "QUANTUM-SHIELD"
    status["version"] = "2.0.0-PROD"
    status["architecture"] = "BB84 + Qiskit 2.5 + AES-256-GCM + Isolation Forest"
    return status


@router.post("/system/ibm-token")
def set_ibm_token(payload: IBMTokenRequest) -> Dict[str, Any]:
    """Configures IBM Quantum Cloud API token with automatic validation and fallback."""
    return backend_manager.set_ibm_token(payload.token)


@router.post("/qkd/simulate")
def run_qkd_simulation(payload: QKDSimulationRequest) -> Dict[str, Any]:
    """Executes a full BB84 simulation run with Qiskit, AI threat scoring, and command dispatch."""
    try:
        return orchestrator.run_full_qkd_pipeline(
            num_qubits=payload.num_qubits,
            eve_probability=payload.eve_probability,
            channel_noise=payload.channel_noise,
            shots=payload.shots,
            security_threshold=payload.security_threshold,
            command_text=payload.command_text,
            seed=payload.seed
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Simulation error: {str(e)}")


@router.get("/qkd/circuit")
def inspect_quantum_circuit(
    alice_bit: int = Query(default=1, ge=0, le=1),
    alice_basis: str = Query(default="+"),
    bob_basis: str = Query(default="+"),
    eve_intercepts: bool = Query(default=False),
    eve_basis: Optional[str] = Query(default="+"),
    channel_noise: float = Query(default=0.0)
) -> Dict[str, Any]:
    """Builds and inspects a single qubit Qiskit circuit for visualization."""
    try:
        qc = create_bb84_qubit_circuit(
            alice_bit=alice_bit,
            alice_basis=alice_basis,
            bob_basis=bob_basis,
            eve_intercepts=eve_intercepts,
            eve_basis=eve_basis if eve_intercepts else None,
            channel_noise=channel_noise
        )
        data = circuit_to_dict(qc)
        data["params"] = {
            "alice_bit": alice_bit,
            "alice_basis": alice_basis,
            "bob_basis": bob_basis,
            "eve_intercepts": eve_intercepts,
            "eve_basis": eve_basis,
            "channel_noise": channel_noise
        }
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Circuit generation error: {str(e)}")


@router.get("/attacks/profiles")
def get_all_attack_profiles() -> Dict[str, Any]:
    """Returns available attack simulator vectors and metadata."""
    return {"profiles": list(ATTACK_PROFILES.values())}


@router.post("/attacks/simulate")
def run_attack_simulation(payload: AttackSimulationRequest) -> Dict[str, Any]:
    """Runs a dedicated cyber attack simulation against the quantum channel."""
    try:
        return orchestrator.run_attack_simulation(
            attack_type=payload.attack_type,
            num_qubits=payload.num_qubits,
            command_text=payload.command_text
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Attack simulation error: {str(e)}")


@router.post("/ai/predict")
def run_ai_prediction(payload: AIPredictRequest) -> Dict[str, Any]:
    """Performs real-time anomaly inference using the trained Isolation Forest."""
    try:
        return threat_detector.predict_threat(payload.model_dump())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI prediction error: {str(e)}")


@router.post("/comparison/simulate")
def run_approach_comparison_endpoint(payload: ComparisonRequest) -> Dict[str, Any]:
    """Simulates side-by-side comparison between Traditional and QUANTUM-SHIELD approaches."""
    try:
        return orchestrator.run_approach_comparison(
            scenario_id=payload.scenario_id,
            eve_probability=payload.eve_probability,
            adversary_has_quantum_computer=payload.adversary_has_quantum_computer,
            command_text=payload.command_text,
            traditional_algorithm=payload.traditional_algorithm,
            traditional_ids_rule=payload.traditional_ids_rule,
            optical_tap_ratio=payload.optical_tap_ratio,
            adversary_crqc_qubits=payload.adversary_crqc_qubits,
            hndl_storage_years=payload.hndl_storage_years,
            quantum_num_qubits=payload.quantum_num_qubits,
            quantum_channel_noise=payload.quantum_channel_noise,
            quantum_security_threshold=payload.quantum_security_threshold
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Comparison simulation error: {str(e)}")


@router.get("/experiments/arena")
def get_experiment_arena_data() -> Dict[str, Any]:
    """Runs comparative multi-experiment benchmark across 4 presets and Eve sweep."""
    try:
        return orchestrator.run_experiment_arena_sweep()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Arena sweep error: {str(e)}")


@router.get("/events")
def get_security_events(limit: int = Query(default=50, ge=1, le=200)) -> Dict[str, Any]:
    """Fetches recent security timeline audit events."""
    return {"events": get_recent_security_events(limit)}


@router.get("/experiments/history")
def get_experiments_history(limit: int = Query(default=20, ge=1, le=100)) -> Dict[str, Any]:
    """Fetches historical experiment logs."""
    return {"experiments": get_experiment_history(limit)}


@router.get("/demo/scenario")
def get_hackathon_demo_scenario() -> Dict[str, Any]:
    """
    Returns the structured 8-scene Hackathon Demo Mode narrative and automated data.
    Designed for a memorable 60-90 second live judge presentation.
    """
    return {
        "title": "QUANTUM-SHIELD Hackathon Demonstration",
        "description": "8-Scene End-to-End Walkthrough: Quantum Security in Normal Operation vs. Intercept-Resend Attack Detection",
        "scenes": [
            {
                "scene": 1,
                "title": "Scene 1: Baseline Secure Channel",
                "tagline": "Everything is secure.",
                "duration_sec": 8,
                "params": {"num_qubits": 100, "eve_probability": 0.0, "channel_noise": 0.01, "command_text": "SYNCHRONIZE FREQUENCY TO 60.00 HZ"},
                "expected": {"qber": 1.9, "threat_score": 14, "status": "SECURE", "action": "COMMAND_DELIVERED"},
                "narration": "Central Power Grid (Alice) initiates BB84 quantum key distribution with Substation-4 (Bob). No eavesdropper is present."
            },
            {
                "scene": 2,
                "title": "Scene 2: Quantum Key Distillation & Delivery",
                "tagline": "Shared secret generated & payload transmitted.",
                "duration_sec": 8,
                "params": {"num_qubits": 100, "eve_probability": 0.0, "channel_noise": 0.01, "command_text": "SYNCHRONIZE FREQUENCY TO 60.00 HZ"},
                "expected": {"qber": 1.9, "key_length": 52, "auth": "AES-256-GCM"},
                "narration": "Basis sifting retains matching positions. QBER is 1.9% (well below the 11% threshold). The 256-bit AES key is derived, and the grid command is delivered safely."
            },
            {
                "scene": 3,
                "title": "Scene 3: Eve Infiltrates the Optical Line",
                "tagline": "An attacker enters the quantum channel.",
                "duration_sec": 9,
                "params": {"num_qubits": 100, "eve_probability": 0.65, "channel_noise": 0.02, "command_text": "OPEN SUBSTATION VALVE #4"},
                "expected": {"eve_active": True, "attack_type": "intercept_resend"},
                "narration": "Adversary Eve deploys an optical tap, attempting an Intercept-Resend attack by randomly measuring flying qubits and resending forged replacements."
            },
            {
                "scene": 4,
                "title": "Scene 4: Quantum State Disturbance (No-Cloning)",
                "tagline": "Measurement irreversibly collapses the quantum state.",
                "duration_sec": 10,
                "params": {"circuit_focus": True},
                "expected": {"collapse": True, "basis_mismatch": True},
                "narration": "According to the Heisenberg Uncertainty Principle and No-Cloning Theorem, Eve cannot measure conjugate bases without perturbing the quantum wave function."
            },
            {
                "scene": 5,
                "title": "Scene 5: QBER Surges Past Security Threshold",
                "tagline": "Quantum Bit Error Rate rises from 2.1% to 18.9%.",
                "duration_sec": 8,
                "params": {"num_qubits": 100, "eve_probability": 0.65, "channel_noise": 0.02, "command_text": "OPEN SUBSTATION VALVE #4"},
                "expected": {"qber": 18.9, "threshold": 11.0, "surge": True},
                "narration": "Alice and Bob publicly compare bases and test sample errors. Mismatches created by Eve's measurements cause QBER to skyrocket to 18.9%!"
            },
            {
                "scene": 6,
                "title": "Scene 6: AI Isolation Forest Threat Spike",
                "tagline": "AI Threat Score jumps to 91/100 (CRITICAL).",
                "duration_sec": 9,
                "params": {"threat_score": 91, "classification": "CRITICAL"},
                "expected": {"anomaly_detected": True, "reasons_count": 3},
                "narration": "The AI Threat Engine correlates elevated QBER, key rejection rates, and measurement skew. Explainable AI flags an active state collapse anomaly."
            },
            {
                "scene": 7,
                "title": "Scene 7: Automated Key Rejection & Interlock",
                "tagline": "Shared key is discarded. Transmission aborted.",
                "duration_sec": 9,
                "params": {"decision": "REJECT_KEY"},
                "expected": {"key_discarded": True, "zero_leakage": True},
                "narration": "Because QBER exceeds the 11% threshold, the key material is immediately zeroized. No secret information is leaked to the eavesdropper."
            },
            {
                "scene": 8,
                "title": "Scene 8: Critical Command Blocked & Integrity Preserved",
                "tagline": "COMMAND BLOCKED — Quantum integrity preserved.",
                "duration_sec": 10,
                "params": {"command": "OPEN SUBSTATION VALVE #4", "blocked": True},
                "expected": {"status": "COMMAND_BLOCKED", "system_integrity": "PRESERVED"},
                "narration": "The automated interlock prevents unauthenticated command transmission. Substation safety valves remain locked. The power grid is protected!"
            }
        ]
    }


@router.get("/tests/catalog")
def get_user_test_catalog_endpoint() -> Dict[str, Any]:
    """Returns plain-English operator safety test cases for non-technical users."""
    return {"tests": orchestrator.get_user_test_catalog()}


@router.post("/tests/run")
def run_user_tests_endpoint(payload: UserTestRunRequest) -> Dict[str, Any]:
    """Executes real live safety verification tests from the application UI."""
    try:
        return orchestrator.run_user_safety_tests(
            test_ids=payload.test_ids,
            custom_command=payload.custom_command,
            custom_simulate_wiretap=payload.custom_simulate_wiretap,
            custom_expected_block=payload.custom_expected_block
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Test runner error: {str(e)}")


# =========================================================================
# 3-SYSTEM REAL-TIME TEAM SESSION (SENDER / HACKER / RECEIVER)
# =========================================================================
_ws_clients: Dict[str, List[WebSocket]] = defaultdict(list)


async def _broadcast_room_state(room_id: str, state: Dict[str, Any]) -> None:
    rid = (room_id or "TEAM-LIVE").strip().upper() or "TEAM-LIVE"
    stale: List[WebSocket] = []
    for ws in list(_ws_clients.get(rid, [])):
        try:
            await ws.send_json(state)
        except Exception:
            stale.append(ws)
    for ws in stale:
        if ws in _ws_clients[rid]:
            _ws_clients[rid].remove(ws)


@router.get("/live/network-info")
def get_live_network_info() -> Dict[str, Any]:
    """Returns LAN IPv4 addresses and ready-to-share URLs for all 3 laptops."""
    ips = get_lan_ipv4_addresses()
    primary_ip = ips[0]
    return {
        "primary_ip": primary_ip,
        "all_ips": ips,
        "frontend_port": 5173,
        "links": {
            "sender": f"http://{primary_ip}:5173/?role=sender",
            "hacker": f"http://{primary_ip}:5173/?role=hacker",
            "receiver": f"http://{primary_ip}:5173/?role=receiver",
        },
    }


@router.get("/live/state")
def get_live_room_state(
    room_id: str = Query(default="TEAM-LIVE"),
    role: Optional[str] = Query(default=None),
    device_name: Optional[str] = Query(default=None),
) -> Dict[str, Any]:
    """Registers role heartbeat and returns full synced room state."""
    return live_room_manager.register_heartbeat(room_id=room_id, role=role, device_name=device_name)


@router.post("/live/sender/send")
async def live_sender_send_endpoint(payload: LiveSenderRequest) -> Dict[str, Any]:
    """System 1 (Sender) dispatches an order across the live network to System 3 while System 2 listens."""
    try:
        state = live_room_manager.send_from_sender(
            room_id=payload.room_id,
            facility=payload.facility,
            command_text=payload.command_text,
            protection_mode=payload.protection_mode,
            device_name=payload.device_name,
        )
        await _broadcast_room_state(payload.room_id, state)
        return state
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Live dispatch error: {str(e)}")


@router.post("/live/hacker/update")
async def live_hacker_update_endpoint(payload: LiveHackerRequest) -> Dict[str, Any]:
    """System 2 (Hacker) arms/disarms wiretap or modifies intercept intensity live."""
    state = live_room_manager.update_hacker(
        room_id=payload.room_id,
        attack_active=payload.attack_active,
        intercept_rate=payload.intercept_rate,
        attack_mode=payload.attack_mode,
        device_name=payload.device_name,
    )
    await _broadcast_room_state(payload.room_id, state)
    return state


@router.post("/live/mode")
async def live_set_mode_endpoint(payload: LiveModeRequest) -> Dict[str, Any]:
    """Switches shared room channel protection between Quantum-Shield and Traditional Old Security."""
    state = live_room_manager.set_protection_mode(
        room_id=payload.room_id,
        protection_mode=payload.protection_mode,
        device_name=payload.device_name,
    )
    await _broadcast_room_state(payload.room_id, state)
    return state


@router.post("/live/reset")
async def live_reset_room_endpoint(room_id: str = Query(default="TEAM-LIVE")) -> Dict[str, Any]:
    """Resets room logs for a clean team demonstration."""
    state = live_room_manager.reset_room(room_id=room_id)
    await _broadcast_room_state(room_id, state)
    return state


@router.websocket("/live/ws/{room_id}")
async def live_room_websocket(websocket: WebSocket, room_id: str):
    """Real-time WebSocket stream syncing Sender, Hacker, and Receiver laptops."""
    rid = (room_id or "TEAM-LIVE").strip().upper() or "TEAM-LIVE"
    await websocket.accept()
    _ws_clients[rid].append(websocket)
    try:
        initial = live_room_manager.register_heartbeat(room_id=rid)
        await websocket.send_json(initial)
        while True:
            msg = await websocket.receive_json()
            role = msg.get("role")
            device_name = msg.get("device_name")
            state = live_room_manager.register_heartbeat(room_id=rid, role=role, device_name=device_name)
            await websocket.send_json(state)
    except WebSocketDisconnect:
        if websocket in _ws_clients[rid]:
            _ws_clients[rid].remove(websocket)
    except Exception:
        if websocket in _ws_clients[rid]:
            _ws_clients[rid].remove(websocket)


