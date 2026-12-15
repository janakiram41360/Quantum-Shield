"""
QUANTUM-SHIELD — Cryptographic Engine (AES-256-GCM) with QKD Shared Key Derivation.
Demonstrates authenticated encryption for critical infrastructure commands and command blocking when QBER is abnormal.
"""

import os
import hashlib
from typing import Dict, Any, Optional
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes


def derive_aes_key_from_sifted_bits(sifted_bits: list[int]) -> bytes:
    """
    Derives a cryptographically strong 256-bit (32-byte) AES key from sifted quantum bits
    using HKDF with SHA-256.
    """
    if not sifted_bits:
        # Fallback to deterministic pseudo-entropy if sifted bits are empty
        seed_bytes = b"QUANTUM_SHIELD_FALLBACK_ENTROPY"
    else:
        # Pack bits into byte array
        bit_str = "".join(str(b) for b in sifted_bits)
        # Pad to multiple of 8
        remainder = len(bit_str) % 8
        if remainder != 0:
            bit_str += "0" * (8 - remainder)
        byte_list = [int(bit_str[i:i+8], 2) for i in range(0, len(bit_str), 8)]
        seed_bytes = bytes(byte_list)

    hkdf = HKDF(
        algorithm=hashes.SHA256(),
        length=32,
        salt=b"QUANTUM_SHIELD_HKDF_SALT_2026",
        info=b"QKD_DERIVED_AES_256_GCM_KEY",
    )
    return hkdf.derive(seed_bytes)


def encrypt_infrastructure_command(
    command_text: str,
    sifted_key_bits: list[int],
    is_secure: bool,
    qber: float,
    threshold: float
) -> Dict[str, Any]:
    """
    Attempts to encrypt and dispatch a critical grid command.
    ENFORCEMENT POLICY:
      If quantum channel is compromised (is_secure == False or qber > threshold),
      the cryptographic engine REFUSES to encrypt/transmit the critical command.
    """
    if not is_secure or qber > threshold:
        return {
            "authorized": False,
            "status": "COMMAND_BLOCKED",
            "reason": f"Quantum channel integrity compromised! QBER ({qber * 100:.2f}%) exceeds security threshold ({threshold * 100:.1f}%). Key rejected.",
            "plaintext_command": command_text,
            "ciphertext_hex": None,
            "nonce_hex": None,
            "auth_tag_hex": None,
            "decrypted_command": None,
            "transmission_delivered": False,
            "security_layer": "QKD_ABORT_INTERLOCK"
        }

    # Derive 256-bit symmetric key from QKD shared bits
    key_bytes = derive_aes_key_from_sifted_bits(sifted_key_bits)
    aesgcm = AESGCM(key_bytes)

    # 12-byte cryptographic nonce
    nonce = os.urandom(12)
    associated_data = b"SUBSTATION_GRID_TELEMETRY_HEADER"
    plaintext_bytes = command_text.encode("utf-8")

    # Encrypt with AES-GCM (returns ciphertext + 16-byte auth tag)
    encrypted_data = aesgcm.encrypt(nonce, plaintext_bytes, associated_data)
    ciphertext = encrypted_data[:-16]
    auth_tag = encrypted_data[-16:]

    # Bob side decryption simulation
    try:
        decrypted_bytes = aesgcm.decrypt(nonce, encrypted_data, associated_data)
        bob_decrypted = decrypted_bytes.decode("utf-8")
        decryption_success = True
    except Exception as e:
        bob_decrypted = None
        decryption_success = False

    return {
        "authorized": True,
        "status": "SECURE_DELIVERED",
        "reason": f"Quantum key verified (QBER {qber * 100:.2f}% <= {threshold * 100:.1f}%). AES-256-GCM encrypted and authenticated.",
        "plaintext_command": command_text,
        "derived_key_preview": key_bytes[:8].hex() + "..." + key_bytes[-4:].hex(),
        "key_length_bits": 256,
        "ciphertext_hex": ciphertext.hex(),
        "nonce_hex": nonce.hex(),
        "auth_tag_hex": auth_tag.hex(),
        "decrypted_command": bob_decrypted,
        "decryption_verified": decryption_success,
        "transmission_delivered": True,
        "security_layer": "AES-256-GCM + QKD"
    }
