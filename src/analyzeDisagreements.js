// src/analyzeDisagreements.js - Inspect False Approvals (FP) and False Rejections (FN)
import fs from "fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node src/analyzeDisagreements.js <results_json>");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(file, "utf8"));
const mismatches = data.results.filter((r) => !r.match);

const fps = mismatches.filter((r) => r.ai_verdict === "ACCEPT");
const fns = mismatches.filter((r) => r.ai_verdict === "REJECT");

console.log(`\nDisagreement Audit for ${file}`);
console.log(`Total Disagreements: ${mismatches.length}/${data.results.length} (FP False Approvals: ${fps.length}, FN False Rejections: ${fns.length})\n`);

console.log("--- FALSE APPROVALS (Human: REJECT, AI: ACCEPT) [HIGH RISK] ---");
for (const r of fps) {
  console.log(`\n[${r.id}] Trap Category: ${r.failure_category}`);
  console.log(`Entry:        ${r.entry}`);
  console.log(`Human Reason: ${r.human_reason}`);
  console.log(`AI Reason:    ${r.ai_reason}`);
}

console.log("\n--- FALSE REJECTIONS (Human: ACCEPT, AI: REJECT) ---");
for (const r of fns) {
  console.log(`\n[${r.id}]`);
  console.log(`Entry:        ${r.entry}`);
  console.log(`Human Reason: ${r.human_reason}`);
  console.log(`AI Reason:    ${r.ai_reason}`);
}
