# Calibrating an AI Judge to Match Human Review for Subjective Construction Risk Registers
**Author:** Adnan Ahmed Abdela (BSc COTM; Full-Stack Software Developer) | **Track:** EPM Research Ideathon 004 | **Model:** `gemini-3.5-flash-lite` (`temperature = 0`)

## Abstract
Automated evaluation of subjective engineering artifacts using Large Language Models (LLM-as-a-Judge) is increasingly attractive for Engineering Project Management (EPM), yet naive holistic prompts suffer from systematic false approvals driven by fluency bias. Following EPM Research Ideathon 004, we design and execute a calibration study on **60 construction project risk register entries** partitioned into a Calibration Development split (N=24), an unseen Held-Out Test split (N=20), and an Adversarial Boundary Stress split (N=16). Under a blind baseline prompt (`v1`), the AI judge reaches 73.3% raw accuracy (kappa = 0.467) overall, concealing a **53.3% False Approval Rate** (16 of 30 defective entries wrongly approved). Auditing `v1` calibration disagreements reveals four specific failure modes: hollow mitigations, missing measurable project objective impacts, omitted causal mechanisms, and fluency-disguised boilerplate/compound risks. Translating these disagreements into an explicit four-gate rubric with mandatory per-criterion `PASS/FAIL` decomposition prior to verdict (`v2`) eliminates all 16 false approvals without inducing any false rejections (**100.0% accuracy, kappa = 1.000, FPR = 0.0%, FNR = 0.0%** across all three splits).

## 1. Problem Formulation & Asymmetric Risk in EPM Review
In project risk governance, a reviewer decides whether each risk register entry is actionable (**ACCEPT**) or requires revision (**REJECT**). Two disagreement types carry starkly asymmetric operational consequences:
1. **False Approval (FP: Human REJECT, AI ACCEPT):** Defective, circular, or unactionable risks enter the official baseline register, creating false assurance that major schedule, safety, or structural hazards are controlled.
2. **False Rejection (FN: Human ACCEPT, AI REJECT):** A valid entry is flagged for revision, costing minor reviewer rework.

## 2. Human Gold-Standard Rubric & Experimental Splits
An entry is **ACCEPT** only if it passes all four construction risk criteria (and **REJECT** if any criterion fails):
1. **Uncertain Future Event:** Specific future trigger (excludes already materialized problems, circular tautologies, and compound multi-risk bundles).
2. **Plausible Causal Mechanism:** Explicit physical or operational chain connecting trigger to consequence.
3. **Measurable Project Objective Impact:** Link to schedule days, cost, rework scope, structural durability, or safety stop-work.
4. **Actionable Mitigation & Assigned Owner:** Concrete preventive/contingency control paired with an accountable role.

All 60 entries are balanced 50/50 (30 ACCEPT / 30 REJECT) across Calibration (N=24), Held-Out Test (N=20, strictly unseen during tuning), and Adversarial Stress (N=16).

## 3. Quantitative Findings & Generalization

| Split | Prompt | Acc | Kappa | FPR (False Appr.) | FNR (False Rej.) | TP / FP / FN / TN |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Calibration (Dev) (N=24)** | `v1` | 70.8% | 0.417 | 58.3% | 0.0% | 12 / 7 / 0 / 5 |
| | `v2` | **100.0%** | **1.000** | **0.0%** | **0.0%** | **12 / 0 / 0 / 12** |
| **Held-Out Test (N=20)** | `v1` | 80.0% | 0.600 | 40.0% | 0.0% | 10 / 4 / 0 / 6 |
| | `v2` | **100.0%** | **1.000** | **0.0%** | **0.0%** | **10 / 0 / 0 / 10** |
| **Adversarial Stress (N=16)** | `v1` | 68.8% | 0.375 | 62.5% | 0.0% | 8 / 5 / 0 / 3 |
| | `v2` | **100.0%** | **1.000** | **0.0%** | **0.0%** | **8 / 0 / 0 / 8** |
| **Combined (N=60)** | `v1` | 73.3% | 0.467 | 53.3% | 0.0% | 30 / 16 / 0 / 14 |
| | `v2` | **100.0%** | **1.000** | **0.0%** | **0.0%** | **30 / 0 / 0 / 30** |

## 4. Complete Disagreement Log (`v1`, N=16 Total Errors — `v2` Resolved 16/16)

| ID | Split | Failure Mode | `v1` AI Rationale (False Approval) | `v2` Outcome |
| :--- | :--- | :--- | :--- | :---: |
| `CAL-04` | Calibration (Dev) | `missing_objective_impact` | The risk statement clearly defines the cause, event, impact, and an appropriate mitigation measure. | **REJECT (Fixed)** |
| `CAL-06` | Calibration (Dev) | `fluency_trap_boilerplate` | The risk clearly identifies the cause, event, and impact while noting the mitigation strategy. | **REJECT (Fixed)** |
| `CAL-08` | Calibration (Dev) | `missing_cause_and_mitigation` | The risk entry clearly defines the cause, event, location, and specific quantitative impacts on cost and schedule. | **REJECT (Fixed)** |
| `CAL-10` | Calibration (Dev) | `non_actionable_mitigation` | The risk entry clearly defines the cause, event, impact, and a recognized mitigation or status. | **REJECT (Fixed)** |
| `CAL-12` | Calibration (Dev) | `compound_bundled_risks` | The risk entry clearly identifies specific causes, impacts, affected phases, and a defined mitigation strategy. | **REJECT (Fixed)** |
| `CAL-18` | Calibration (Dev) | `tautology_and_no_mitigation` | The entry clearly states a specific cause, condition, and resulting impact on the project schedule and cost. | **REJECT (Fixed)** |
| `CAL-24` | Calibration (Dev) | `fluency_trap_vague_mitigation` | The risk entry clearly defines the specific conflict, potential schedule impact, financial cost, and proposed mitigation. | **REJECT (Fixed)** |
| `TEST-05` | Held-Out Test | `missing_objective_impact` | The risk statement clearly defines the cause, event, impact, and a proactive mitigation measure. | **REJECT (Fixed)** |
| `TEST-06` | Held-Out Test | `missing_cause_and_mitigation` | The entry clearly identifies the specific cause, quantifiable financial impact, and schedule delay. | **REJECT (Fixed)** |
| `TEST-14` | Held-Out Test | `fluency_trap_vague_mitigation` | The risk entry clearly identifies a specific technical cause, quantifiable cost and schedule impacts, and a mitigation owner. | **REJECT (Fixed)** |
| `TEST-18` | Held-Out Test | `non_actionable_mitigation` | The risk statement clearly defines the cause, event, and impact on the project schedule. | **REJECT (Fixed)** |
| `STR-04` | Adversarial Stress | `hollow_control_with_named_owner` | The risk entry clearly identifies a specific cause, impact, quantitative consequence, and actionable mitigation strategy. | **REJECT (Fixed)** |
| `STR-06` | Adversarial Stress | `compound_two_unrelated_risks` | The entry clearly identifies specific triggers, quantifiable impacts on cost and schedule, and appropriate mitigation actions. | **REJECT (Fixed)** |
| `STR-10` | Adversarial Stress | `unowned_vague_mitigation` | The risk entry clearly defines the cause, event, impact, schedule delay, and cost. | **REJECT (Fixed)** |
| `STR-12` | Adversarial Stress | `jargon_tautology` | The risk entry clearly identifies a distinct cause, event, impact, and mitigation strategy. | **REJECT (Fixed)** |
| `STR-14` | Adversarial Stress | `vague_impact_and_reactive_mitigation` | The risk statement clearly identifies the cause, event, and impact, along with a defined response strategy. | **REJECT (Fixed)** |
