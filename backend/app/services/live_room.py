"""
QUANTUM-SHIELD — Multi-System Real-Time Team Session Manager.
Enables 3 separate computers/browsers over LAN or localhost to act live as:
1. SENDER (Control Center / Alice)
2. HACKER / EAVESDROPPER (Eve)
3. RECEIVER (Critical Infrastructure Facility / Bob)
"""

import time
import threading
import socket
import uuid
from typing import Dict, Any, List, Optional


def get_lan_ipv4_addresses() -> List[str]:
    """
    Detects active non-loopback LAN IPv4 addresses on the host computer
    so team members on other laptops can join directly over Wi-Fi/LAN.
    """
    ips: List[str] = []
    # Primary route check using UDP socket (no actual packet sent)
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(0.2)
        s.connect(("8.8.8.8", 80))
        primary_ip = s.getsockname()[0]
        s.close()
        if primary_ip and not primary_ip.startswith("127.") and not primary_ip.startswith("169.254."):
            ips.append(primary_ip)
    except Exception:
        pass

    # Fallback enumeration of hostname interfaces
    try:
        hostname = socket.gethostname()
        for info in socket.getaddrinfo(hostname, None, socket.AF_INET):
            addr = info[4][0]
            if (
                addr
                and not addr.startswith("127.")
                and not addr.startswith("169.254.")
                and addr not in ips
            ):
                ips.append(addr)
    except Exception:
        pass

    if not ips:
        ips.append("127.0.0.1")
    return ips


class LiveRoomManager:
    def __init__(self):
        self._lock = threading.Lock()
        self._rooms: Dict[str, Dict[str, Any]] = {}

    def _get_or_create_room(self, room_id: str) -> Dict[str, Any]:
        rid = (room_id or "TEAM-LIVE").strip().upper() or "TEAM-LIVE"
        if rid not in self._rooms:
            self._rooms[rid] = {
                "room_id": rid,
                "protection_mode": "quantum_shield",  # "quantum_shield" or "traditional_old"
                "hacker_config": {
                    "attack_active": False,
                    "intercept_rate": 0.65,
                    "attack_mode": "wiretap",  # "wiretap" | "optical_splitter"
                    "updated_at": time.time(),
                },
                "roles": {
                    "sender": {"connected": False, "device_name": "", "last_seen": 0.0},
                    "hacker": {"connected": False, "device_name": "", "last_seen": 0.0},
                    "receiver": {"connected": False, "device_name": "", "last_seen": 0.0},
                },
                "latest_transmission": None,
                "transmissions": [],
                "version": 1,
            }
        return self._rooms[rid]

    def _refresh_presence(self, room: Dict[str, Any]) -> None:
        now = time.time()
        for rdata in room["roles"].values():
            rdata["connected"] = (now - rdata["last_seen"]) <= 8.0

    def register_heartbeat(
        self, room_id: str, role: Optional[str] = None, device_name: Optional[str] = None
    ) -> Dict[str, Any]:
        with self._lock:
            room = self._get_or_create_room(room_id)
            if role in room["roles"]:
                room["roles"][role]["last_seen"] = time.time()
                room["roles"][role]["connected"] = True
                if device_name:
                    room["roles"][role]["device_name"] = device_name[:40]
                elif not room["roles"][role]["device_name"]:
                    room["roles"][role]["device_name"] = f"{role.title()} System"
            self._refresh_presence(room)
            return self._serialize_room(room)

    def update_hacker(
        self,
        room_id: str,
        attack_active: bool,
        intercept_rate: float = 0.65,
        attack_mode: str = "wiretap",
        device_name: Optional[str] = None,
    ) -> Dict[str, Any]:
        with self._lock:
            room = self._get_or_create_room(room_id)
            room["hacker_config"] = {
                "attack_active": bool(attack_active),
                "intercept_rate": max(0.05, min(1.0, float(intercept_rate))),
                "attack_mode": attack_mode if attack_mode in ("wiretap", "optical_splitter") else "wiretap",
                "updated_at": time.time(),
            }
            room["roles"]["hacker"]["last_seen"] = time.time()
            room["roles"]["hacker"]["connected"] = True
            if device_name:
                room["roles"]["hacker"]["device_name"] = device_name[:40]
            room["version"] += 1
            self._refresh_presence(room)
            return self._serialize_room(room)

    def set_protection_mode(
        self, room_id: str, protection_mode: str, device_name: Optional[str] = None
    ) -> Dict[str, Any]:
        with self._lock:
            room = self._get_or_create_room(room_id)
            room["protection_mode"] = (
                "traditional_old" if protection_mode == "traditional_old" else "quantum_shield"
            )
            room["roles"]["sender"]["last_seen"] = time.time()
            room["roles"]["sender"]["connected"] = True
            if device_name:
                room["roles"]["sender"]["device_name"] = device_name[:40]
            room["version"] += 1
            self._refresh_presence(room)
            return self._serialize_room(room)

    def reset_room(self, room_id: str) -> Dict[str, Any]:
        with self._lock:
            room = self._get_or_create_room(room_id)
            room["latest_transmission"] = None
            room["transmissions"] = []
            room["hacker_config"]["attack_active"] = False
            room["protection_mode"] = "quantum_shield"
            room["version"] += 1
            self._refresh_presence(room)
            return self._serialize_room(room)

    def send_from_sender(
        self,
        room_id: str,
        facility: str,
        command_text: str,
        protection_mode: Optional[str] = None,
        device_name: Optional[str] = None,
    ) -> Dict[str, Any]:
        from backend.app.services.orchestrator import orchestrator

        with self._lock:
            room = self._get_or_create_room(room_id)
            if protection_mode in ("quantum_shield", "traditional_old"):
                room["protection_mode"] = protection_mode
            mode = room["protection_mode"]
            hacker_cfg = dict(room["hacker_config"])
            room["roles"]["sender"]["last_seen"] = time.time()
            room["roles"]["sender"]["connected"] = True
            if device_name:
                room["roles"]["sender"]["device_name"] = device_name[:40]

        eve_active = bool(hacker_cfg["attack_active"])
        eve_prob = float(hacker_cfg["intercept_rate"]) if eve_active else 0.0
        clean_cmd = (command_text or "OPEN SUBSTATION VALVE #4").strip()
        fac_name = (facility or "Power Grid Substation #4").strip()

        tx_id = str(uuid.uuid4())[:8].upper()
        timestamp_str = time.strftime("%H:%M:%S")

        if mode == "quantum_shield":
            # Execute genuine Qiskit BB84 + Isolation Forest AI + AES-256-GCM pipeline (200 qubits lowers binomial variance)
            pipeline = orchestrator.run_full_qkd_pipeline(
                num_qubits=200,
                eve_probability=eve_prob,
                channel_noise=0.01,
                command_text=clean_cmd,
            )
            qber_pct = pipeline["qber"]["percentage"]
            is_secure = pipeline["security"]["is_secure"]
            ai_score = pipeline["ai_threat"]["threat_score"]
            ai_class = pipeline["ai_threat"]["classification"]
            ai_reason = pipeline["ai_threat"]["primary_reason"]
            cipher_hex = pipeline["crypto"].get("ciphertext_hex") or ""
            decrypted = pipeline["crypto"].get("decrypted_command")

            if is_secure:
                wire_status = "DELIVERED_SAFELY"
                sender_verdict = (
                    f"Order safely delivered to {fac_name}. Fiber line verified clean ({qber_pct}% disturbance)."
                )
                receiver_status = "ORDER EXECUTED SAFELY"
                receiver_message = (
                    f"Verified clean key. Unlocked & executed order: '{decrypted or clean_cmd}'."
                )
                receiver_valve_state = "AUTHORIZED EXECUTION"
                hacker_status = "NO DATA STOLEN (Encrypted Scramble Only)" if not eve_active else "TAP FAILED (Under Threshold)"
                hacker_captured_text = (
                    f"[SCRAMBLED CIPHER: {cipher_hex[:28]}...] — Cannot unlock without quantum key."
                    if cipher_hex
                    else "Line encrypted with ephemeral key."
                )
            else:
                wire_status = "BLOCKED_WIRETAP_DETECTED"
                sender_verdict = (
                    f"WIRETAP DETECTED! Cable disturbance jumped to {qber_pct}% (limit 11%). "
                    f"Key destroyed & order '{clean_cmd}' blocked automatically!"
                )
                receiver_status = "BLOCKED — FACILITY SAFE"
                receiver_message = (
                    f"Incoming order stopped automatically! Someone tried to wiretap the fiber line "
                    f"({qber_pct}% interference). Equipment stayed locked."
                )
                receiver_valve_state = "LOCKED (FAIL-SAFE INTERLOCK)"
                hacker_status = "CAUGHT! ALARM TRIGGERED — 0 KEYS STOLEN"
                corrupted_bits = "".join(
                    str(b) for b in pipeline["bob"]["measurements"][:24]
                )
                hacker_captured_text = (
                    f"Your {int(eve_prob * 100)}% wiretap disturbed the single light signals (QBER={qber_pct}%). "
                    f"Sender aborted & destroyed the key! Garbage captured: [{corrupted_bits}...]"
                )
        else:
            # Traditional / Old Cybersecurity Mode (No Quantum Protection)
            # Shows plainly why classical PKI/IDS fails when Hacker taps the fiber cable!
            comp = orchestrator.run_approach_comparison(
                scenario_id="optical_tap" if eve_active else "quiet_baseline",
                eve_probability=eve_prob,
                command_text=clean_cmd,
                traditional_algorithm="RSA-2048",
                traditional_ids_rule="snort_signature",
                optical_tap_ratio=0.05 if eve_active else 0.01,
                adversary_crqc_qubits=4096,
                hndl_storage_years=5,
                quantum_num_qubits=60,
            )
            qber_pct = 0.0
            ai_score = comp["traditional"]["threat_score"]
            ai_class = "FALSE NEGATIVE (IDS MISSED)" if eve_active else "NORMAL"
            ai_reason = (
                "Classical firewall only checks TCP headers — completely blind to passive optical fiber splitters."
                if eve_active
                else "Normal classical packet traffic."
            )
            cipher_hex = "CLASSIC_RSA2048_SESSION_" + tx_id

            if eve_active:
                wire_status = "COMPROMISED_SILENTLY"
                sender_verdict = (
                    f"Sent '{clean_cmd}' using Old Security. WARNING: Sender thinks line is safe (0 alarms), "
                    f"even though Hacker is silently tapping the cable!"
                )
                receiver_status = "EXECUTED BLINDLY (UNSAFE!)"
                receiver_message = (
                    f"Old security saw no alarm and executed '{clean_cmd}' blindly while the hacker copied your session!"
                )
                receiver_valve_state = "COMPROMISED EXECUTION"
                hacker_status = "SUCCESS! SILENTLY CAPTURED & ARCHIVED"
                hacker_captured_text = (
                    f"JACKPOT (Undetected 5% Optical Tap, {comp['traditional']['attenuation_db']} dB loss < 1.5 dB alarm)! "
                    f"Captured order '{clean_cmd}' & stored keys for Shor decryption!"
                )
            else:
                wire_status = "DELIVERED_TRADITIONAL"
                sender_verdict = f"Sent '{clean_cmd}' over standard classical TLS (vulnerable if tapped later)."
                receiver_status = "ORDER EXECUTED (LEGACY)"
                receiver_message = f"Executed '{clean_cmd}' under standard classical encryption."
                receiver_valve_state = "OPERATIONAL"
                hacker_status = "STANDBY (Wiretap Off)"
                hacker_captured_text = "Click 'ARM FIBER WIRETAP' to spy invisibly on Old Security traffic."

        tx_record = {
            "tx_id": tx_id,
            "timestamp": timestamp_str,
            "facility": fac_name,
            "command_text": clean_cmd,
            "protection_mode": mode,
            "hacker_was_attacking": eve_active,
            "hacker_intercept_rate": eve_prob,
            "wire_status": wire_status,
            "qber_percentage": qber_pct,
            "ai_threat_score": ai_score,
            "ai_classification": ai_class,
            "ai_reason": ai_reason,
            "ciphertext_preview": cipher_hex[:36] if cipher_hex else "",
            "sender_view": {
                "verdict": sender_verdict,
                "safe": wire_status != "COMPROMISED_SILENTLY",
                "blocked": wire_status == "BLOCKED_WIRETAP_DETECTED",
            },
            "hacker_view": {
                "status": hacker_status,
                "captured_text": hacker_captured_text,
                "stole_secret": (mode == "traditional_old" and eve_active),
                "caught": (mode == "quantum_shield" and wire_status == "BLOCKED_WIRETAP_DETECTED"),
            },
            "receiver_view": {
                "status": receiver_status,
                "message": receiver_message,
                "valve_state": receiver_valve_state,
                "executed_command": clean_cmd if wire_status != "BLOCKED_WIRETAP_DETECTED" else None,
                "blocked": wire_status == "BLOCKED_WIRETAP_DETECTED",
                "compromised": wire_status == "COMPROMISED_SILENTLY",
            },
        }

        with self._lock:
            room = self._get_or_create_room(room_id)
            room["latest_transmission"] = tx_record
            room["transmissions"].insert(0, tx_record)
            room["transmissions"] = room["transmissions"][:20]
            room["version"] += 1
            self._refresh_presence(room)
            return self._serialize_room(room)

    def _serialize_room(self, room: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "room_id": room["room_id"],
            "protection_mode": room["protection_mode"],
            "hacker_config": dict(room["hacker_config"]),
            "roles": {
                k: dict(v) for k, v in room["roles"].items()
            },
            "latest_transmission": room["latest_transmission"],
            "transmissions": list(room["transmissions"]),
            "version": room["version"],
            "server_time": time.strftime("%H:%M:%S"),
        }


live_room_manager = LiveRoomManager()
