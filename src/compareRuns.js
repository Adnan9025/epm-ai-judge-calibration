// src/compareRuns.js - Print side-by-side v1 vs v2 summary across all datasets
import fs from "fs";
import path from "path";

const runs = [
  { label: "Calibration (Dev, N=24)", v1: "v1_baseline__calibration_set.json", v2: "v2_rubric_rules__calibration_set.json" },
  { label: "Held-Out Test (N=20)",    v1: "v1_baseline__test_set.json",        v2: "v2_rubric_rules__test_set.json" },
  { label: "Adversarial Stress (N=16)", v1: "v1_baseline__stress_set.json",    v2: "v2_rubric_rules__stress_set.json" },
];

const pct = (x) => `${(x * 100).toFixed(1)}%`;

console.log("\n=== EPM IDEATHON 004: v1 (BASELINE) vs v2 (CALIBRATED) BENCHMARK SUMMARY ===");
console.log("Dataset                   | Prompt | Acc    | Kappa | FPR (False Appr.) | FNR (False Rej.) | FP | FN");
console.log("--------------------------|--------|--------|-------|-------------------|------------------|----|----");

for (const r of runs) {
  for (const [ver, file] of [["v1", r.v1], ["v2", r.v2]]) {
    const p = path.join("results", file);
    if (!fs.existsSync(p)) {
      console.log(`${r.label.padEnd(25)} | ${ver.padEnd(6)} | MISSING (${file})`);
      continue;
    }
    const { metrics: m } = JSON.parse(fs.readFileSync(p, "utf8"));
    console.log(
      `${(ver === "v1" ? r.label : "").padEnd(25)} | ${ver.padEnd(6)} | ${pct(m.accuracy).padEnd(6)} | ${m.kappa.toFixed(3)} | ${pct(m.falseApprovalRate).padEnd(17)} | ${pct(m.falseRejectionRate).padEnd(16)} | ${String(m.fp).padEnd(2)} | ${m.fn}`
    );
  }
  console.log("--------------------------|--------|--------|-------|-------------------|------------------|----|----");
}