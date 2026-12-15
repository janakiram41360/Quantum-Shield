"""
QUANTUM-SHIELD — QBER (Quantum Bit Error Rate) Calculation and Security Thresholds.
"""

from typing import List, Dict, Any, Tuple


DEFAULT_EDUCATIONAL_THRESHOLD = 0.11  # 11% BB84 Shor-Preskill asymptotic threshold


def calculate_qber(
    alice_sifted: List[int],
    bob_sifted: List[int]
) -> Tuple[float, int, int]:
    """
    Computes Quantum Bit Error Rate (QBER) between sifted keys.
    Returns:
      (qber, error_count, total_sifted)
    """
    if not alice_sifted or not bob_sifted:
        return 0.0, 0, 0

    total = min(len(alice_sifted), len(bob_sifted))
    if total == 0:
        return 0.0, 0, 0

    errors = sum(1 for a, b in zip(alice_sifted[:total], bob_sifted[:total]) if a != b)
    qber = errors / total
    return qber, errors, total


def evaluate_security(
    qber: float,
    threshold: float = DEFAULT_EDUCATIONAL_THRESHOLD
) -> Dict[str, Any]:
    """
    Evaluates whether the shared sifted key is safe for privacy amplification and encryption.
    """
    is_secure = qber <= threshold

    if is_secure:
        status = "SECURE"
        decision = "ACCEPT_KEY"
        reason = f"QBER ({qber * 100:.2f}%) is within the operational threshold ({threshold * 100:.1f}%). Quantum channel state undisturbed."
    else:
        status = "COMPROMISED"
        decision = "REJECT_KEY"
        reason = f"QBER ({qber * 100:.2f}%) exceeds the security threshold ({threshold * 100:.1f}%). Potential eavesdropping or severe channel decoherence detected."

    return {
        "status": status,
        "decision": decision,
        "is_secure": is_secure,
        "qber": round(qber, 4),
        "qber_percentage": round(qber * 100, 2),
        "threshold": threshold,
        "threshold_percentage": round(threshold * 100, 1),
        "reason": reason,
        "theoretical_eve_qber": "0.25 * Eve_Probability"
    }
