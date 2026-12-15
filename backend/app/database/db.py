"""
QUANTUM-SHIELD — SQLite Database Management & Telemetry Persistence.
Provides session logging, experiment history, security events, and audit trails.
"""

import os
import sqlite3
import json
import time
from typing import List, Dict, Any, Optional

DB_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(DB_DIR, "quantum_shield.db")


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initializes tables and seeds baseline security events."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS experiments (
        id TEXT PRIMARY KEY,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        protocol TEXT,
        num_qubits INTEGER,
        shots INTEGER,
        eve_probability REAL,
        qber REAL,
        sifted_length INTEGER,
        security_decision TEXT,
        threat_score INTEGER,
        backend TEXT,
        execution_time_ms REAL,
        details_json TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS qkd_sessions (
        session_id TEXT PRIMARY KEY,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        alice_node TEXT,
        bob_node TEXT,
        qber REAL,
        key_length INTEGER,
        status TEXT,
        command_attempted TEXT,
        command_authorized INTEGER
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS security_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        event_time_str TEXT,
        severity TEXT,
        event_type TEXT,
        description TEXT,
        qber REAL,
        threat_score INTEGER,
        mitigation_action TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS attack_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        attack_type TEXT,
        severity TEXT,
        eve_probability REAL,
        qber_impact REAL,
        ai_threat_score INTEGER,
        system_decision TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS quantum_circuits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        experiment_id TEXT,
        qubit_index INTEGER,
        alice_basis TEXT,
        bob_basis TEXT,
        eve_intercepted INTEGER,
        circuit_depth INTEGER,
        ascii_diagram TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS threat_predictions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        threat_score INTEGER,
        classification TEXT,
        reasons_json TEXT,
        qber REAL,
        eve_probability REAL
    )
    """)

    conn.commit()

    # Seed baseline audit events if empty
    cursor.execute("SELECT COUNT(*) FROM security_events")
    count = cursor.fetchone()[0]
    if count == 0:
        seed_events = [
            ("22:01:12", "INFO", "SESSION_INIT", "QKD session initiated between Power Control Center (Alice) and Substation-4 (Bob)", 0.012, 10, "Establishing quantum channel"),
            ("22:01:13", "INFO", "STATE_PREP", "Alice generated 100 quantum states in conjugate Z/X bases via Qiskit", 0.015, 12, "Photons dispatched"),
            ("22:01:14", "INFO", "MEASUREMENT", "Bob completed basis measurement across single-photon detectors", 0.019, 14, "Basis recording"),
            ("22:01:14", "INFO", "KEY_SIFTED", "Key sifting completed over authenticated classical channel. 52 bits retained.", 0.021, 15, "Sifting efficiency 52%"),
            ("22:01:15", "SUCCESS", "QBER_VERIFIED", "QBER = 2.1% <= 11.0% threshold. Quantum channel verified undisturbed.", 0.021, 16, "Secure key established"),
            ("22:01:16", "SUCCESS", "COMMAND_DISPATCHED", "Critical command 'SYNCHRONIZE FREQUENCY TO 60.00 HZ' encrypted with AES-256-GCM and verified", 0.021, 16, "Command executed safely"),
            ("22:03:21", "WARNING", "EVE_DETECTED", "Quantum state perturbation detected. Eve intercept-resend probability elevated.", 0.165, 82, "AI threat alert triggered"),
            ("22:03:22", "CRITICAL", "QBER_SPIKE", "QBER spiked to 18.9% (Security Threshold: 11.0%). Polarization coherence lost.", 0.189, 91, "KEY REJECTED immediately"),
            ("22:03:23", "CRITICAL", "COMMAND_BLOCKED", "Critical command 'OPEN SUBSTATION VALVE' BLOCKED. Quantum channel compromised.", 0.189, 91, "Automated interlock engaged")
        ]
        for t_str, sev, etype, desc, qb, ts, mit in seed_events:
            cursor.execute("""
            INSERT INTO security_events (event_time_str, severity, event_type, description, qber, threat_score, mitigation_action)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (t_str, sev, etype, desc, qb, ts, mit))
        conn.commit()

    conn.close()


def log_experiment_to_db(exp_data: Dict[str, Any]) -> None:
    """Logs full experiment execution to SQLite."""
    conn = get_db_connection()
    cursor = conn.cursor()

    exp_id = exp_data.get("session_id", f"exp-{int(time.time())}")
    cursor.execute("""
    INSERT OR REPLACE INTO experiments (
        id, protocol, num_qubits, shots, eve_probability, qber, sifted_length,
        security_decision, threat_score, backend, execution_time_ms, details_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        exp_id,
        exp_data.get("protocol", "BB84"),
        exp_data.get("num_qubits", 100),
        exp_data.get("shots", 1000),
        exp_data.get("eve_probability", 0.0),
        exp_data.get("qber", {}).get("value", 0.0),
        exp_data.get("sifting", {}).get("sifted_length", 0),
        exp_data.get("security", {}).get("decision", "ACCEPT_KEY"),
        exp_data.get("ai_threat", {}).get("threat_score", 15),
        exp_data.get("backend", "Qiskit StatevectorSampler"),
        exp_data.get("execution_time_ms", 0.0),
        json.dumps(exp_data)
    ))

    # Log security event
    qber_pct = exp_data.get("qber", {}).get("percentage", 0.0)
    decision = exp_data.get("security", {}).get("decision", "ACCEPT_KEY")
    severity = "SUCCESS" if decision == "ACCEPT_KEY" else "CRITICAL"
    curr_time = time.strftime("%H:%M:%S")

    cursor.execute("""
    INSERT INTO security_events (event_time_str, severity, event_type, description, qber, threat_score, mitigation_action)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        curr_time,
        severity,
        "QKD_EXPERIMENT_RUN",
        f"Experiment {exp_id} finished. QBER: {qber_pct}%. Decision: {decision}.",
        exp_data.get("qber", {}).get("value", 0.0),
        exp_data.get("ai_threat", {}).get("threat_score", 15),
        "Key accepted for encryption" if decision == "ACCEPT_KEY" else "Key rejected. Transmission blocked."
    ))

    conn.commit()
    conn.close()


def get_recent_security_events(limit: int = 50) -> List[Dict[str, Any]]:
    """Retrieves recent security timeline events."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT id, timestamp, event_time_str, severity, event_type, description, qber, threat_score, mitigation_action
    FROM security_events ORDER BY id DESC LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_experiment_history(limit: int = 20) -> List[Dict[str, Any]]:
    """Retrieves recent experiment records."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT id, timestamp, protocol, num_qubits, shots, eve_probability, qber, sifted_length,
           security_decision, threat_score, backend, execution_time_ms
    FROM experiments ORDER BY timestamp DESC LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


# Ensure DB is created on load
init_db()
