# QUANTUM-SHIELD — BB84 Protocol & Theoretical Quantum Foundations

## 1. Principles of BB84 Protocol (Bennett & Brassard, 1984)

The BB84 protocol exploits two foundational theorems of quantum mechanics:
1. **Heisenberg Uncertainty Principle**: Measuring a quantum system in one observable basis unavoidably disturbs observables in mutually unbiased conjugate bases.
2. **No-Cloning Theorem (Wootters & Zurek, 1982)**: It is mathematically impossible to create an identical copy of an arbitrary unknown quantum state $|\psi\rangle$.

### State Preparation

Alice selects a random bit $b_A \in \{0, 1\}$ and a random basis $a_A \in \{Z, X\}$:

| Bit | Basis | State | Gate Representation in Qiskit |
|-----|-------|-------|-------------------------------|
| 0   | $Z$ (Computational, `+`) | $|0\rangle$ | `qc.id(0)` (Identity / ground state) |
| 1   | $Z$ (Computational, `+`) | $|1\rangle$ | `qc.x(0)` ($X$ NOT gate) |
| 0   | $X$ (Hadamard, `×`)       | $|+\rangle = \frac{1}{\sqrt{2}}(|0\rangle + |1\rangle)$ | `qc.h(0)` ($H$ Hadamard gate) |
| 1   | $X$ (Hadamard, `×`)       | $|-\rangle = \frac{1}{\sqrt{2}}(|0\rangle - |1\rangle)$ | `qc.x(0); qc.h(0)` |

### Quantum Measurement

Bob selects a random measurement basis $a_B \in \{Z, X\}$:
- If $a_B = Z$: measures directly in computational basis.
- If $a_B = X$: applies Hadamard $H$ transformation before measurement.

## 2. Intercept-Resend Attack & QBER Derivation

Suppose an eavesdropper Eve intercepts transmitted qubits with probability $P_{\text{eve}}$:

1. Eve measures in a randomly chosen basis $e_E \in \{Z, X\}$.
2. Eve prepares a replacement state according to her measurement outcome.
3. Bob measures Eve's replacement state in his basis $a_B$.

When Alice and Bob share the same basis ($a_A = a_B$):
- **Eve selects matching basis** ($e_E = a_A$, probability 50%):
  Eve obtains the correct bit without disturbing the quantum state. Bob measures the correct bit. Error = 0.
- **Eve selects conjugate basis** ($e_E \neq a_A$, probability 50%):
  Eve's measurement collapses the qubit into the conjugate basis. When Eve re-sends this state, Bob measuring in $a_B = a_A$ has a 50% chance of measuring 0 and 50% chance of measuring 1. Error probability = 50%.

Overall theoretical error probability on sifted bits:
$$P(\text{error} \mid \text{intercepted}) = \frac{1}{2} \times 0 + \frac{1}{2} \times \frac{1}{2} = \frac{1}{4} = 25\%.$$

Therefore, as a function of Eve's interception probability $P_{\text{eve}}$:
$$\text{QBER}_{\text{theo}} = \frac{P_{\text{eve}}}{4} = 0.25 \times P_{\text{eve}}.$$

- At $P_{\text{eve}} = 0\% \implies \text{QBER} = 0\%$ (ideal simulation).
- At $P_{\text{eve}} = 50\% \implies \text{QBER} = 12.5\%$.
- At $P_{\text{eve}} = 100\% \implies \text{QBER} = 25\%$.

## 3. Asymptotic Security Threshold

Under the Shor-Preskill security proof for BB84, information-theoretic security can be guaranteed through classical Error Correction (Cascade/LDPC) and Privacy Amplification (Universal Hash Functions) provided:
$$\text{QBER} < 11.0\%.$$

If $\text{QBER} > 11.0\%$, the mutual information between Alice and Bob $I(A:B)$ is insufficient relative to the potential Holevo information $I(E:B)$ bound gained by Eve. Therefore, the key must be aborted.
