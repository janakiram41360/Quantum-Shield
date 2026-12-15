# QUANTUM-SHIELD — System Architecture

## 1. High-Level Architecture Overview

QUANTUM-SHIELD integrates Quantum Information Science with Modern Classical Cybersecurity and Machine Learning:

```
┌─────────────────────────────────────────────────────────────┐
│                      REACT FRONTEND                         │
│   (Vite + React 19 + TypeScript + Tailwind + Framer Motion) │
└──────────────────────────────┬──────────────────────────────┘
                               │ JSON / REST API
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    FASTAPI BACKEND CORE                     │
│    (Async Endpoints, Pydantic Models, Event Dispatcher)     │
└──────────────────────────────┬──────────────────────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            ▼                                     ▼
┌───────────────────────┐             ┌───────────────────────┐
│ QUANTUM ENGINE        │             │ AI THREAT DETECTOR    │
│ • BB84 Protocol       │             │ • Isolation Forest    │
│ • Qiskit 2.5 Circuits │             │ • Feature Attribution │
│ • Intercept-Resend    │             │ • Anomaly Scoring     │
│ • Basis Sifting & QBER│             │ • Risk Classification │
└───────────┬───────────┘             └───────────┬───────────┘
            │                                     │
            └──────────────────┬──────────────────┘
                               │ Key Material & Threat Telemetry
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                  SECURITY ORCHESTRATOR                      │
│ • QBER Threshold Gatekeeper (Educational 11% Cutoff)        │
│ • HKDF-SHA256 Key Distillation (256-bit AES Key)            │
│ • AES-256-GCM Authenticated Encryption                      │
│ • Automated Command Interlock (Block if Compromised)        │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
               ▼                              ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│ SQLite PERSISTENCE           │ │ QUANTUM SIMULATOR BACKEND  │
│ • Experiments & Sessions     │ │ • Local Statevector        │
│ • Security Events Audit Log  │ │ • Qiskit Aer Equivalent    │
│ • Cyber Attack Logs          │ │ • IBM Quantum Cloud (Opt.) │
└──────────────────────────────┘ └────────────────────────────┘
```

## 2. Multi-Layer Defense Topology

1. **Quantum Physical Layer**:
   - Single-photon state preparation ($|0\rangle, |1\rangle, |+\rangle, |-\rangle$).
   - Quantum channel transmission over optical fiber or free space.
   - Quantum measurement perturbation detection via Heisenberg uncertainty & No-Cloning theorem.

2. **Protocol Reconciliation Layer**:
   - Authenticated classical basis announcement.
   - Sifting: retaining positions with matching bases ($\approx 50\%$ efficiency).
   - QBER statistical estimation over test sample.

3. **Cryptographic Payload Layer**:
   - Key derivation using HKDF-SHA256 from verified sifted bits.
   - AES-256-GCM symmetric authenticated encryption for SCADA / Grid control packets.
   - Automated Interlock: if QBER > threshold, key is discarded and command transmission is halted.

4. **AI Anomaly & Monitoring Layer**:
   - Real-time multivariate feature tracking (`qber`, `eve_prob`, `packet_loss`, `key_rate`, `rejection_rate`, `noise`, `latency`).
   - Isolation Forest anomaly detection and classification (`NORMAL`, `SUSPICIOUS`, `HIGH RISK`, `CRITICAL`).
   - Explainable AI feature breakdown for SOC operators.
