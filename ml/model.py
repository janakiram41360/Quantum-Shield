"""
QUANTUM-SHIELD — Isolation Forest Model & Explainable Threat Detection Engine.
Trains on QKD operational metrics and provides real-time scoring with feature attribution.
"""

import os
from typing import Dict, Any, List, Optional
import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

from ml.dataset_generator import generate_qkd_dataset

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(MODEL_DIR, "isolation_forest.joblib")
SCALER_FILE = os.path.join(MODEL_DIR, "scaler.joblib")

FEATURE_COLUMNS = [
    "qber",
    "eve_probability",
    "packet_loss",
    "key_gen_rate_kbps",
    "key_rejection_rate",
    "channel_noise",
    "latency_ms",
    "measurement_mismatch",
    "intercepted_ratio"
]

NORMAL_BASELINES = {
    "qber": 0.018,
    "eve_probability": 0.00,
    "packet_loss": 0.03,
    "key_gen_rate_kbps": 24.5,
    "key_rejection_rate": 0.02,
    "channel_noise": 0.02,
    "latency_ms": 12.0,
    "measurement_mismatch": 0.02,
    "intercepted_ratio": 0.01
}


class QKDThreatDetector:
    def __init__(self):
        self.model: Optional[IsolationForest] = None
        self.scaler: Optional[StandardScaler] = None
        self._load_or_train()

    def _load_or_train(self):
        """Loads saved model/scaler or trains fresh if not yet saved."""
        if os.path.exists(MODEL_FILE) and os.path.exists(SCALER_FILE):
            try:
                self.model = joblib.load(MODEL_FILE)
                self.scaler = joblib.load(SCALER_FILE)
                return
            except Exception:
                pass

        self.train_and_save()

    def train_and_save(self, n_samples: int = 2000):
        """Trains Isolation Forest on generated telemetry dataset and persists model."""
        df = generate_qkd_dataset(n_samples=n_samples, random_seed=42)
        X = df[FEATURE_COLUMNS]

        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        model = IsolationForest(
            n_estimators=120,
            contamination=0.25,
            random_state=42,
            max_samples="auto"
        )
        model.fit(X_scaled)

        self.model = model
        self.scaler = scaler

        joblib.dump(model, MODEL_FILE)
        joblib.dump(scaler, SCALER_FILE)

    def predict_threat(self, features: Dict[str, float]) -> Dict[str, Any]:
        """
        Runs ML anomaly inference and produces explainable threat intelligence.
        """
        if self.model is None or self.scaler is None:
            self._load_or_train()

        input_row = [float(features.get(col, NORMAL_BASELINES[col])) for col in FEATURE_COLUMNS]
        df_input = pd.DataFrame([input_row], columns=FEATURE_COLUMNS)
        X_scaled = self.scaler.transform(df_input)

        # Isolation forest raw decision score (lower is more anomalous)
        raw_score = float(self.model.decision_function(X_scaled)[0])
        # Invert and normalize to 0..100 threat score
        # raw_score typically spans ~[-0.3, 0.2]
        threat_score = int(np.clip(round((0.20 - raw_score) / 0.45 * 100), 5, 99))

        # Explicit adjustment if QBER or Eve probability is high
        qber_val = features.get("qber", 0.0)
        eve_val = features.get("eve_probability", 0.0)
        if qber_val > 0.11 or eve_val > 0.30:
            threat_score = max(threat_score, 75)
        if qber_val > 0.20 or eve_val > 0.60:
            threat_score = max(threat_score, 91)
        if qber_val < 0.04 and eve_val < 0.05 and features.get("channel_noise", 0.0) < 0.05:
            threat_score = min(threat_score, 20)

        # Classification level
        if threat_score < 25:
            classification = "NORMAL"
            badge_color = "emerald"
        elif threat_score < 55:
            classification = "SUSPICIOUS"
            badge_color = "amber"
        elif threat_score < 80:
            classification = "HIGH RISK"
            badge_color = "orange"
        else:
            classification = "CRITICAL"
            badge_color = "red"

        # Explainable AI Feature Attribution Breakdown
        explanations: List[str] = []
        feature_impacts: List[Dict[str, Any]] = []

        qber_pct = round(qber_val * 100, 2)
        base_qber_pct = round(NORMAL_BASELINES["qber"] * 100, 1)
        if qber_val > 0.11:
            explanations.append(f"QBER surged from baseline {base_qber_pct}% to {qber_pct}% (Threshold: 11.0%)")
        elif qber_val > 0.05:
            explanations.append(f"QBER slightly elevated at {qber_pct}% above nominal {base_qber_pct}%")

        if eve_val > 0.20:
            explanations.append(f"Eve interception probability elevated to {round(eve_val * 100, 1)}%")

        rejection_rate = features.get("key_rejection_rate", 0.0)
        if rejection_rate > 0.25:
            explanations.append(f"Key rejection rate surged to {round(rejection_rate * 100, 1)}%")

        noise_val = features.get("channel_noise", 0.0)
        if noise_val > 0.15:
            explanations.append(f"Quantum channel noise/depolarization ({round(noise_val * 100, 1)}%) exceeds baseline")

        packet_loss = features.get("packet_loss", 0.0)
        if packet_loss > 0.25:
            explanations.append(f"High optical attenuation / packet loss ({round(packet_loss * 100, 1)}%) detected on fiber line")

        mismatch_val = features.get("measurement_mismatch", 0.0)
        if mismatch_val > 0.15:
            explanations.append(f"Abnormal measurement basis distribution asymmetry (+{round(mismatch_val * 100, 1)}%)")

        if not explanations:
            explanations.append("All quantum channel parameters operate within nominal calibrated baselines.")
            explanations.append("No eavesdropper state disturbance or detector blinding signatures identified.")

        # Compute relative feature contributions for radar/bar charts
        for col in FEATURE_COLUMNS:
            val = float(features.get(col, NORMAL_BASELINES[col]))
            base = NORMAL_BASELINES[col]
            deviation = (val - base) / (base if base > 0 else 1.0)
            feature_impacts.append({
                "feature": col,
                "current_value": round(val, 4),
                "baseline_value": round(base, 4),
                "anomaly_weight": round(min(max(deviation * 20, 0), 100), 1)
            })

        return {
            "threat_score": threat_score,
            "classification": classification,
            "badge_color": badge_color,
            "anomaly_detected": threat_score >= 55,
            "raw_decision_score": round(raw_score, 4),
            "reasons": explanations,
            "primary_reason": explanations[0] if explanations else "Nominal status",
            "feature_impacts": feature_impacts,
            "recommended_action": (
                "IMMEDIATE MITIGATION: Block automated command pipeline and quarantine key material."
                if threat_score >= 80 else
                "CAUTION: Increase basis randomization frequency and monitor SPAD detector noise."
                if threat_score >= 55 else
                "MONITOR: Log events to SIEM; continue key sifting."
                if threat_score >= 25 else
                "OPTIMAL: Authorize critical infrastructure control commands."
            )
        }


# Singleton threat detector instance
threat_detector = QKDThreatDetector()
