# Reproducibility supplement

Python 3.12 or a compatible Python environment; dependencies are listed in `requirements.txt`.
From this directory run:

```sh
python -m pip install -r requirements.txt
python run_all.py
```

Six scripts cover the finite boundary-transform identities, coordinate selection, joint-budget recovery, heterogeneous precision and mixed-design results, finite interval-certified design counts, and local zeros of the completed zeta function. Each script writes its own CSV/JSON results in this directory. The runner records one log per script and the exit status in `current_replay/run_status.json`.

- `verify_unified_fourier.py`: symbolic identities, exact rational witnesses, numerical secular-eigenvalue comparisons and finite arithmetic-block examples.
- `verify_joint_energy.py`: exact rational tests of energy and mismatch budgets.
- `verify_extensions.py`: exact allocation and related extension checks; numerical crossover diagnostics.
- `verify_mixed.py`: exact rational/symbolic mixed-design checks, independent small LP vertices, energy witnesses, path Green matrices, local residual bounds; separate floating-point diagnostics.
- `certify_finite_design.py`: 96-bit outward integer intervals for selected finite counts and a rational grid certificate for the real/complex relaxation gap.
- `certify_xi_multiple.py`: 160-bit outward dyadic intervals and exact rational quadrature weights for three specified disks; the analytic error estimates are in the manuscript.

These checks complement the mathematical proofs. Finite tests and the three local disk certificates cannot establish the global Riemann hypothesis. The CSV diagnostics are numerical results, not measured hardware performance. The code must be run on the intended platform before making engineering claims.
