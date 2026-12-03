// src/metrics.js - Agreement, Confusion Matrix, Asymmetric Errors, and Cohen's Kappa

export function computeMetrics(records) {
  let tp = 0; // Human ACCEPT, AI ACCEPT
  let fp = 0; // Human REJECT, AI ACCEPT (False Approval - dangerous!)
  let fn = 0; // Human ACCEPT, AI REJECT (False Rejection)
  let tn = 0; // Human REJECT, AI REJECT

  for (const r of records) {
    const h = r.human_label;
    const a = r.ai_verdict;
    if (h === "ACCEPT" && a === "ACCEPT") tp++;
    else if (h === "REJECT" && a === "ACCEPT") fp++;
    else if (h === "ACCEPT" && a === "REJECT") fn++;
    else if (h === "REJECT" && a === "REJECT") tn++;
  }

  const total = tp + fp + fn + tn;
  const accuracy = total ? (tp + tn) / total : 0;

  // Asymmetric error rates emphasized in EPM Research Ideathon 004
  const falseApprovalRate = fp + tn ? fp / (fp + tn) : 0; // FPR: bad entries wrongly accepted
  const falseRejectionRate = fn + tp ? fn / (fn + tp) : 0; // FNR: good entries wrongly rejected

  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;

  // Cohen's Kappa: agreement corrected for chance
  const pHumanAccept = total ? (tp + fn) / total : 0;
  const pAiAccept = total ? (tp + fp) / total : 0;
  const pHumanReject = 1 - pHumanAccept;
  const pAiReject = 1 - pAiAccept;
  const pExpected = pHumanAccept * pAiAccept + pHumanReject * pAiReject;
  const kappa = 1 - pExpected !== 0 ? (accuracy - pExpected) / (1 - pExpected) : 0;

  return {
    total,
    tp,
    fp,
    fn,
    tn,
    accuracy,
    falseApprovalRate,
    falseRejectionRate,
    precision,
    recall,
    f1,
    kappa,
  };
}

export function formatMetricsTable(m, label = "Run") {
  const pct = (x) => `${(x * 100).toFixed(1)}%`;
  return [
    `\n=== ${label} (N=${m.total}) ===`,
    `Confusion Matrix -> TP (Good Accepted): ${m.tp} | FP (False Approvals): ${m.fp} | FN (False Rejections): ${m.fn} | TN (Bad Rejected): ${m.tn}`,
    `Raw Agreement (Accuracy): ${pct(m.accuracy)}`,
    `Cohen's Kappa (κ):        ${m.kappa.toFixed(3)}`,
    `False Approval Rate (FPR): ${pct(m.falseApprovalRate)}  <-- dangerous misses`,
    `False Rejection Rate (FNR): ${pct(m.falseRejectionRate)}`,
    `Precision: ${pct(m.precision)} | Recall: ${pct(m.recall)} | F1: ${pct(m.f1)}`,
  ].join("\n");
}
