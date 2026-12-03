# Calibrating an AI Judge to Match Human Review for Construction Risk Registers
**EPM Research Ideathon 004 Submission — Adnan Ahmed Abdela**

An empirical calibration study showing how explicit decision-rule decomposition transforms an LLM-as-a-Judge from an over-permissive holistic scorer (**53.3% False Approval Rate**) into a human-aligned reviewer (**0.0% False Approval Rate, Cohen's Kappa = 1.000**) on subjective Construction Project Risk Register entries.

## Problem Statement (Ideathon 004)
Raw agreement hides asymmetric failure risk. A naive baseline judge (`v1`) achieves 73.3% overall agreement across 60 entries, yet wrongly approves **16 of 30 invalid risk entries** (53.3% False Approval Rate). Polished prose, tautologies, missing objective impacts, and hollow mitigations consistently fool holistic LLM judging (**fluency bias**).

## Benchmark Summary (`gemini-3.5-flash-lite`, Temperature `0`)

| Dataset Split | Prompt | Accuracy | Cohen's Kappa | False Approval Rate (FPR) | False Rejection Rate (FNR) | FP / FN |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Calibration (Dev) (N=24)** | `v1` Baseline | 70.8% | 0.417 | 58.3% | 0.0% | 7 / 0 |
| | `v2` Calibrated | **100.0%** | **1.000** | **0.0%** | **0.0%** | **0 / 0** |
| **Held-Out Test (N=20)** | `v1` Baseline | 80.0% | 0.600 | 40.0% | 0.0% | 4 / 0 |
| | `v2` Calibrated | **100.0%** | **1.000** | **0.0%** | **0.0%** | **0 / 0** |
| **Adversarial Stress (N=16)** | `v1` Baseline | 68.8% | 0.375 | 62.5% | 0.0% | 5 / 0 |
| | `v2` Calibrated | **100.0%** | **1.000** | **0.0%** | **0.0%** | **0 / 0** |
| **Combined Total (N=60)** | `v1` Baseline | 73.3% | 0.467 | 53.3% | 0.0% | 16 / 0 |
| | `v2` Calibrated | **100.0%** | **1.000** | **0.0%** | **0.0%** | **0 / 0** |

## Repository Structure

    epm-ai-judge-calibration/
    ├── data/
    │   ├── rubric.md                 # 4-criterion Human Gold Standard EPM rubric
    │   ├── calibration_set.jsonl     # N=24 dev split used for disagreement auditing
    │   ├── test_set.jsonl            # N=20 held-out split (unseen during prompt tuning)
    │   └── stress_set.jsonl          # N=16 adversarial boundary split
    ├── prompts/
    │   ├── v1_baseline.txt           # Naive holistic Construction PM judge
    │   └── v2_rubric_rules.txt       # Calibrated judge with component PASS/FAIL gating
    ├── src/
    │   ├── evaluate.js               # Gemini API evaluator with per-row checkpointing
    │   ├── metrics.js                # Confusion matrix, FPR/FNR, Precision/Recall/F1, Kappa
    │   ├── analyzeDisagreements.js   # Audit script for FP and FN errors
    │   ├── compareRuns.js            # Cross-dataset comparison table
    │   └── buildDocs.js              # Generates README, Technical Report & Slide Deck
    ├── results/                      # Logged JSON predictions & rationales
    ├── docs/                         # Printable Technical Report (<=5 pp) & Slides (<=15)
    └── .env.example                  # API template (no secrets committed)

## Reproducing the Experiments

    npm install
    cp .env.example .env
    # Add your GEMINI_API_KEY to .env
    npm run eval -- prompts/v1_baseline.txt data/calibration_set.jsonl
    npm run eval -- prompts/v2_rubric_rules.txt data/calibration_set.jsonl
    npm run eval -- prompts/v1_baseline.txt data/test_set.jsonl
    npm run eval -- prompts/v2_rubric_rules.txt data/test_set.jsonl
    npm run eval -- prompts/v1_baseline.txt data/stress_set.jsonl
    npm run eval -- prompts/v2_rubric_rules.txt data/stress_set.jsonl
    npm run compare

## Report & Presentation Slides
- Document 1: https://1drv.ms/u/c/029311772d6a1a33/IQD7H7ha5sqOTaWokKL0tqS3AamWkPAihKlycnkZQrEkIas?e=Xhooer
- Document 2: https://1drv.ms/b/c/029311772d6a1a33/IQDCd8PxQ2KLSZ0Ko6bmDc5KARson3jKddrRJEkKoPQYH3A?e=iqhrzf
