"""
QUANTUM-SHIELD — ML Dataset Generator for QKD Telemetry.
Generates realistic normal and adversarial operational scenarios for Isolation Forest training.
"""

import numpy as np
import pandas as pd
from typing import Tuple


def generate_qkd_dataset(n_samples: int = 1500, random_seed: int = 42) -> pd.DataFrame:
    """
    Generates synthetic but scientifically sound QKD telemetry dataset.
    Features:
      - qber: Quantum Bit Error Rate [0.0 - 0.5]
      - eve_probability: Estimated interception probability [0.0 - 1.0]
      - packet_loss: Optical loss / transmission failure rate [0.0 - 1.0]
      - key_gen_rate_kbps: Generated key bitrate in kbps [0.0 - 50.0]
      - key_rejection_rate: Moving window key rejection frequency [0.0 - 1.0]
      - channel_noise: Physical fiber noise index [0.0 - 1.0]
      - latency_ms: Link round-trip latency in milliseconds [5.0 - 150.0]
      - measurement_mismatch: Basis mismatch ratio beyond theoretical 0.5 [0.0 - 0.5]
      - intercepted_ratio: Fraction of detected disturbed pulses [0.0 - 1.0]
      - is_anomaly: Ground truth label (0 = Normal, 1 = Anomaly/Attack)
    """
    np.random.seed(random_seed)

    # 75% Normal baseline samples, 25% Attack/Anomalous samples
    n_normal = int(n_samples * 0.75)
    n_anom = n_samples - n_normal

    # --- 1. Normal Operational Profile ---
    # Low QBER (0% - 4%), low noise, high key rate, zero Eve
    normal_qber = np.clip(np.random.normal(loc=0.018, scale=0.008, size=n_normal), 0.0, 0.05)
    normal_eve_prob = np.clip(np.random.exponential(scale=0.01, size=n_normal), 0.0, 0.05)
    normal_packet_loss = np.clip(np.random.normal(loc=0.03, scale=0.015, size=n_normal), 0.01, 0.10)
    normal_key_rate = np.clip(np.random.normal(loc=24.5, scale=3.5, size=n_normal), 12.0, 45.0)
    normal_rejection_rate = np.clip(np.random.exponential(scale=0.02, size=n_normal), 0.0, 0.08)
    normal_channel_noise = np.clip(np.random.normal(loc=0.02, scale=0.01, size=n_normal), 0.005, 0.06)
    normal_latency = np.clip(np.random.normal(loc=12.0, scale=2.5, size=n_normal), 7.0, 25.0)
    normal_mismatch = np.clip(np.random.normal(loc=0.02, scale=0.01, size=n_normal), 0.0, 0.06)
    normal_intercepted = np.clip(np.random.exponential(scale=0.01, size=n_normal), 0.0, 0.04)

    df_normal = pd.DataFrame({
        "qber": normal_qber,
        "eve_probability": normal_eve_prob,
        "packet_loss": normal_packet_loss,
        "key_gen_rate_kbps": normal_key_rate,
        "key_rejection_rate": normal_rejection_rate,
        "channel_noise": normal_channel_noise,
        "latency_ms": normal_latency,
        "measurement_mismatch": normal_mismatch,
        "intercepted_ratio": normal_intercepted,
        "is_anomaly": 0
    })

    # --- 2. Anomalous / Adversarial Profiles ---
    # Intercept-Resend (high QBER, high eve), DoS/Blinding (high loss, zero key rate), Fiber disturbance (high noise)
    anom_qber = np.clip(np.random.uniform(low=0.12, high=0.38, size=n_anom), 0.10, 0.50)
    anom_eve_prob = np.clip(np.random.uniform(low=0.25, high=0.95, size=n_anom), 0.15, 1.0)
    anom_packet_loss = np.clip(np.random.exponential(scale=0.35, size=n_anom), 0.10, 0.90)
    anom_key_rate = np.clip(np.random.exponential(scale=3.0, size=n_anom), 0.0, 10.0)
    anom_rejection_rate = np.clip(np.random.uniform(low=0.40, high=1.0, size=n_anom), 0.30, 1.0)
    anom_channel_noise = np.clip(np.random.uniform(low=0.15, high=0.70, size=n_anom), 0.10, 0.90)
    anom_latency = np.clip(np.random.uniform(low=35.0, high=120.0, size=n_anom), 25.0, 150.0)
    anom_mismatch = np.clip(np.random.uniform(low=0.15, high=0.45, size=n_anom), 0.08, 0.50)
    anom_intercepted = np.clip(np.random.uniform(low=0.20, high=0.90, size=n_anom), 0.15, 1.0)

    df_anom = pd.DataFrame({
        "qber": anom_qber,
        "eve_probability": anom_eve_prob,
        "packet_loss": anom_packet_loss,
        "key_gen_rate_kbps": anom_key_rate,
        "key_rejection_rate": anom_rejection_rate,
        "channel_noise": anom_channel_noise,
        "latency_ms": anom_latency,
        "measurement_mismatch": anom_mismatch,
        "intercepted_ratio": anom_intercepted,
        "is_anomaly": 1
    })

    dataset = pd.concat([df_normal, df_anom], ignore_index=True)
    # Shuffle dataset
    dataset = dataset.sample(frac=1.0, random_state=random_seed).reset_index(drop=True)
    return dataset


if __name__ == "__main__":
    df = generate_qkd_dataset(100)
    print("Dataset generated:", df.shape)
    print(df.head())
