# QUANTUM-SHIELD — Security Architecture & Critical Infrastructure Defense

## 1. Smart Power Grid Scenario

In high-concurrency SCADA (Supervisory Control and Data Acquisition) and Energy Management Systems (EMS):
- **Alice**: Central Power Grid Control Center (EMS Energy Management System).
- **Bob**: Remote Electrical High-Voltage Substation (IEC 61850 protocol gateway).
- **Eve**: Advanced Persistent Threat (APT) with optical fiber tapping capability.

Critical grid operations (e.g. `ISOLATE GRID SECTOR B-12`, `OPEN SUBSTATION VALVE #4`, `SYNCHRONIZE FREQUENCY TO 60.00 HZ`) demand both strict confidentiality and non-repudiable integrity. Compromised commands can trigger cascading blackouts or physical transformer explosions.

## 2. Hybrid Cryptographic Architecture (QKD + PQC + AES-GCM)

A production quantum-resilient architecture does not rely solely on QKD:

```
┌────────────────────────────────────────────────────────┐
│                   QUANTUM LAYER                        │
│ QKD (BB84 / Decoy-State / CV-QKD)                      │
│ Provides physical-layer key exchange with information- │
│ theoretic security based on laws of physics.           │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│             POST-QUANTUM CRYPTOGRAPHY LAYER            │
│ PQC (ML-KEM / Kyber, ML-DSA / Dilithium)               │
│ Authenticates the classical channel against quantum    │
│ MITM attacks (Wegman-Carter MAC initial keying).       │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│                   DATA PAYLOAD LAYER                   │
│ Symmetric Encryption (AES-256-GCM / ChaCha20-Poly1305) │
│ High-throughput data encryption. AES-256 remains       │
│ quantum-resistant against Grover's algorithm (128-bit).│
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│               AI ANOMALY MONITORING LAYER              │
│ Isolation Forest + Statistical Process Control         │
│ Real-time detection of side-channels, detector blinding│
│ attempts, and optical fiber disturbances.              │
└────────────────────────────────────────────────────────┘
```

## 3. Scientific Honesty & Operational Disclaimers

1. **QKD Does Not Encrypt Application Data Directly**:
   QKD is strictly a **Key Establishment Protocol**. It establishes symmetric random bit sequences between Alice and Bob. High-speed application data is encrypted using standard classical ciphers like AES-256-GCM using keys distilled from QKD.

2. **Authenticated Classical Channel Requirement**:
   QKD requires an authenticated classical channel to prevent classical Man-in-the-Middle attacks. In our prototype, this is modeled via MAC verification.

3. **Security Thresholds**:
   The 11.0% QBER cutoff used in this simulator is an educational and theoretical threshold derived from asymptotic BB84 proofs. Real-world commercial systems incorporate finite-key effects, detector dead times, and dark-count rates, typically operating below 4–6% QBER.

4. **"Unbreakable" vs. Detectable Interception**:
   QKD is not "unhackable". Rather, quantum mechanics guarantees that eavesdropping attempts introduce measurable disturbances into conjugate quantum observables, providing deterministic statistical detection of interception above channel noise baselines.

## 4. Future Roadmap

- **Satellite-to-Ground QKD**: Integration with low-Earth orbit (LEO) optical downlinks (e.g., Micius satellite protocol).
- **Continuous-Variable QKD (CV-QKD)**: Standard telecom coherent detection without requiring single-photon cryogenic detectors.
- **Device-Independent QKD (DI-QKD)**: Bell-inequality violation tests protecting against untrusted hardware vendors.
- **Quantum Random Number Generators (QRNG)**: True entropy source integration.
- **IEC 61850 & DNP3 SCADA Integration**: Hardware-in-the-loop substation emulators.
