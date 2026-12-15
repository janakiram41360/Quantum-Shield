# QUANTUM-SHIELD: Qiskit-Based Quantum-Secure Communication and AI-Powered Threat Detection for Critical Infrastructure

**VNQFF-07 — Quantum Key Distribution for Critical Infrastructure**

---

## 1. Project Overview & Problem Statement

Critical infrastructure—including high-voltage smart power grids, nuclear facilities, municipal water distribution, and defense command networks—relies on automated SCADA and IEC 61850 control systems. A compromised command packet (such as `OPEN SUBSTATION VALVE` or `DISCONNECT BUS B-12`) can trigger cascading continental blackouts or catastrophic transformer explosions.

Modern communication links secure these commands using classical asymmetric cryptography (RSA, ECC, Diffie-Hellman). However:
- **Shor's Algorithm** running on future Cryptanalytically Relevant Quantum Computers (CRQCs) will break RSA and ECC completely.
- **Harvest Now, Decrypt Later (HNDL)** attacks allow adversaries to intercept and store encrypted critical infrastructure telemetry today for future decryption.
- Physical optical fiber links connecting control centers to substations are vulnerable to **optical tapping and clandestine eavesdropping**.

---

## 2. Why Quantum Mechanics?

Unlike classical bits—which can be duplicated without detection—quantum bits (qubits) obey two inviolable physical laws:
1. **The Heisenberg Uncertainty Principle**: Measuring a quantum observable disturbs conjugate observables.
2. **The No-Cloning Theorem**: It is mathematically impossible to produce an identical copy of an unknown quantum state.

When an eavesdropper (**Eve**) attempts to intercept flying photons between the **Central Power Grid Control Center (Alice)** and a **Remote Electrical Substation (Bob)**, her measurements unavoidably perturb the quantum wave functions, creating detectable quantum bit errors (**QBER**).

---

## 3. What Did We Build?

**QUANTUM-SHIELD** is an end-to-end, competition-winning prototype that unifies:
1. **Qiskit-Powered BB84 Protocol**: Real quantum circuits, state preparation in conjugate $Z/X$ bases, intercept-resend attack simulation, and single-photon measurement.
2. **Key Sifting & QBER Analysis**: Authenticated basis reconciliation, key length derivation, and educational 11.0% Shor-Preskill threshold evaluation.
3. **Automated Command Interlock**: Key material is distilled into a 256-bit symmetric key using HKDF-SHA256 for **AES-256-GCM** authenticated encryption. If QBER exceeds the threshold, the system **blocks sensitive grid control commands immediately**.
4. **AI-Driven Anomaly Detection**: An **Isolation Forest** machine learning model trained on multi-variable QKD telemetry (`QBER`, `Eve probability`, `packet loss`, `key rate`, `rejection rate`, `channel noise`, `latency`, `measurement mismatch`) providing **Explainable AI (XAI)** threat scores (0–100) and actionable diagnoses.
5. **Smart Power Grid Digital Twin**: Interactive network map visualizing Central Control (Alice) $\leftrightarrow$ Quantum Channel $\leftrightarrow$ Remote Substation (Bob) with dynamic Eve interception and particle flows.
6. **Quantum Circuit Explorer**: Inspection of authentic Qiskit quantum circuits with ASCII diagrams and gate sequences.
7. **Cyber Attack Simulator**: 6 attack modes (No Attack, Intercept-Resend, Channel Noise, High Packet Loss, Auth Failure, Abnormal Measurement).
8. **Experiment Arena**: Multi-experiment comparative benchmarking with real simulation curves.
9. **Hackathon Demo Mode**: An automated 8-scene 60–90 second guided walkthrough designed for presentation to hackathon judges.

---

## 4. Why Is It Better?

Most quantum security projects only show mathematical scripts or static mockups. **QUANTUM-SHIELD** connects:
$$\text{QUANTUM COMPUTING} \longrightarrow \text{CYBERSECURITY} \longrightarrow \text{AI} \longrightarrow \text{CRITICAL INFRASTRUCTURE} \longrightarrow \text{REAL-TIME INTERLOCK}$$

Every button performs a real computation:
- Qiskit circuits are compiled and simulated.
- Eve attacks actually modify quantum states.
- QBER is calculated mathematically from simulated measurements.
- Scikit-learn evaluates the multi-feature anomaly vector.
- AES-256-GCM actually encrypts, authenticates, and decrypts the payload.

---

## 5. Technology Stack

- **Quantum Layer**: Python, Qiskit 2.5, Statevector / BasicProvider, Qiskit visualization, optional IBM Quantum Cloud Runtime.
- **Backend API**: Python 3.14, FastAPI, Pydantic v2, Uvicorn, SQLite.
- **AI / ML Layer**: scikit-learn (Isolation Forest), pandas, numpy, joblib.
- **Cryptographic Layer**: cryptography (AES-256-GCM, HKDF-SHA256).
- **Frontend Layer**: React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, Framer Motion.

---

## 6. Installation & Local Setup

### Prerequisites
- Python 3.10+ (tested on Python 3.14)
- Node.js 18+ (tested on Node v24)
- npm

### 1. Clone & Set Environment
```bash
git clone <repo-url> quantum-shield
cd quantum-shield
cp .env.example .env
```

### 2. Backend Setup
```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API documentation available at: `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 7. IBM Quantum Cloud Integration

QUANTUM-SHIELD operates completely offline using local Qiskit simulation by default.
To enable IBM Quantum Cloud hardware:
1. Obtain an API token from [quantum.cloud.ibm.com](https://quantum.cloud.ibm.com).
2. Set the token in `.env`:
   ```bash
   IBM_QUANTUM_TOKEN=your_token_here
   ```
   Or enter it directly in the **About Qiskit / IBM Quantum** settings portal inside the UI.
3. If credentials are missing or invalid, the platform **automatically and gracefully falls back to local simulation** with zero disruption.

---

## 8. Automated Test Suite

Run the full automated test suite verifying all 10 core requirements:
```bash
cd backend
python -m pytest tests/test_quantum_shield.py -v
```

Tests verify:
1. BB84 valid raw key generation
2. Sifting basis matching and efficiency
3. QBER mathematical calculation
4. Zero/low error in noise-free simulations
5. Statistical QBER surge (~25%) under intercept-resend attack
6. Automated key rejection above threshold
7. AES-256-GCM encryption/decryption and command blocking
8. AI Isolation Forest anomaly detection and explainability
9. FastAPI REST endpoints
10. IBM Quantum fallback resilience

---

## 9. Scientific Honesty & Operational Disclaimers

- **QKD Does Not Directly Encrypt Data**: QKD is strictly a symmetric key establishment protocol. Application payloads are encrypted using standard classical ciphers (AES-256-GCM) with QKD-derived keys.
- **Classical Channel Authentication**: QKD requires an authenticated classical channel to prevent classical MITM attacks.
- **Threshold Disclaimer**: The 11.0% QBER threshold is a theoretical asymptotic threshold for educational demonstration; commercial systems operate under strict finite-key parameters.
- **Complementary to PQC**: QKD and Post-Quantum Cryptography (PQC) are complementary technologies. PQC authenticates classical channels while QKD provides physics-based forward secrecy.
