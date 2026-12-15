"""Run the six reproducibility scripts in sequence and save logs and exit status."""
from __future__ import annotations
import importlib.metadata as md
import json, pathlib, subprocess, sys, time
root = pathlib.Path(__file__).resolve().parent
logs = root / "current_replay"
logs.mkdir(exist_ok=True)
scripts = ["verify_unified_fourier.py", "verify_joint_energy.py",
           "verify_extensions.py", "verify_mixed.py",
           "certify_finite_design.py", "certify_xi_multiple.py"]
results = []
for script in scripts:
    timestamp = time.monotonic()
    logfile = logs / (pathlib.Path(script).stem + ".log")
    with logfile.open("w", encoding="utf-8") as out:
        proc = subprocess.run([sys.executable, str(root / script)], cwd=root,
                              stdout=out, stderr=subprocess.STDOUT)
    item = dict(script=script, exit_code=proc.returncode,
                elapsed_seconds=round(time.monotonic()-timestamp, 3),
                log=str(logfile.relative_to(root)))
    results.append(item)
    print(item, flush=True)
report = dict(python=sys.version.split()[0],
              dependencies={p:md.version(p) for p in ("numpy","scipy","sympy")},
              tests=results,
              status="PASS" if all(x["exit_code"] == 0 for x in results) else "FAIL",
              interpretation="Finite reproducibility and interval certificates only; no global RH proof.")
(logs / "run_status.json").write_text(json.dumps(report, indent=2)+"\n", encoding="utf-8")
raise SystemExit(0 if report["status"] == "PASS" else 1)
