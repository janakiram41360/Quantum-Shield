"""
QUANTUM-SHIELD — Quantum Circuit Engine using modern Qiskit 2.x
Handles Quantum state preparation, gates, measurements, and circuit visualization.
"""

from typing import Dict, Any, List, Optional
import numpy as np
from qiskit import QuantumCircuit, ClassicalRegister, QuantumRegister
from qiskit.primitives import StatevectorSampler
from qiskit.visualization import circuit_drawer


def create_bb84_qubit_circuit(
    alice_bit: int,
    alice_basis: str,
    bob_basis: str,
    eve_intercepts: bool = False,
    eve_basis: Optional[str] = None,
    channel_noise: float = 0.0,
    seed: Optional[int] = None
) -> QuantumCircuit:
    """
    Creates an authentic Qiskit QuantumCircuit for a single BB84 qubit transmission.

    Bases:
      'Z' or '+': Computational basis {|0>, |1>}
      'X' or 'x': Hadamard basis {|+>, |->}

    Protocol:
      1. Alice state preparation (X for bit=1, H for X-basis)
      2. Optional Eve interception (measure in eve_basis, resend prepared state)
      3. Physical channel noise (optional phase/bit disturbance)
      4. Bob basis selection (H if X-basis) and measurement
    """
    # Normalize basis representations
    a_basis = 'X' if alice_basis in ['X', 'x', '+'] and alice_basis not in ['Z', 'z', '+'] else ('Z' if alice_basis in ['Z', 'z', '+'] else 'X')
    if alice_basis == '+':
        a_basis = 'Z'
    elif alice_basis in ['X', 'x', '×']:
        a_basis = 'X'

    b_basis = 'Z' if bob_basis in ['Z', 'z', '+'] else 'X'
    if bob_basis == '×':
        b_basis = 'X'

    qr = QuantumRegister(1, name="q")
    cr_bob = ClassicalRegister(1, name="bob_c")

    if eve_intercepts:
        cr_eve = ClassicalRegister(1, name="eve_c")
        qc = QuantumCircuit(qr, cr_eve, cr_bob, name="BB84_Eve_Intercept")
    else:
        qc = QuantumCircuit(qr, cr_bob, name="BB84_Transmission")

    # --- Step 1: Alice Prepares State ---
    # Z basis: 0 -> |0> (identity), 1 -> |1> (X)
    # X basis: 0 -> |+> (H), 1 -> |-> (X then H)
    if alice_bit == 1:
        qc.x(0)
    if a_basis == 'X':
        qc.h(0)

    # qc.barrier(label="Channel")

    # --- Step 2: Eve Interception (if active) ---
    if eve_intercepts and eve_basis is not None:
        e_b = 'Z' if eve_basis in ['Z', 'z', '+'] else 'X'
        # Eve basis rotation if X
        if e_b == 'X':
            qc.h(0)
        qc.measure(qr[0], cr_eve[0])
        # After measurement, Eve prepares fresh state according to her measurement
        # In Qiskit, measuring collapses the state in computational basis.
        # If Eve's basis was X, she rotates back to X-basis
        if e_b == 'X':
            qc.h(0)

    # --- Step 3: Channel Noise (Optional disturbance) ---
    if channel_noise > 0.0:
        # Subtle phase or bit jitter simulation for physical channel simulation
        qc.rz(float(channel_noise * np.pi), 0)

    # --- Step 4: Bob Measures ---
    # If Bob measures in X basis, rotate by H first
    if b_basis == 'X':
        qc.h(0)
    qc.measure(qr[0], cr_bob[0])

    return qc


def circuit_to_dict(qc: QuantumCircuit) -> Dict[str, Any]:
    """
    Extracts structured representation and ASCII diagram of a Qiskit circuit.
    """
    gates: List[Dict[str, Any]] = []
    for instruction in qc.data:
        op = instruction.operation
        qubit_indices = [qc.find_bit(q).index for q in instruction.qubits]
        clbit_indices = [qc.find_bit(c).index for c in instruction.clbits]
        gates.append({
            "name": op.name.upper(),
            "qubits": qubit_indices,
            "clbits": clbit_indices,
            "params": [float(p) for p in op.params] if hasattr(op, 'params') and op.params else []
        })

    try:
        ascii_art = str(qc.draw(output='text'))
    except Exception:
        ascii_art = f"Circuit: {qc.name} with {len(gates)} gates"

    return {
        "name": qc.name,
        "num_qubits": qc.num_qubits,
        "num_clbits": qc.num_clbits,
        "depth": qc.depth(),
        "gates": gates,
        "ascii_diagram": ascii_art,
        "ops_count": {k.upper(): v for k, v in qc.count_ops().items()}
    }
