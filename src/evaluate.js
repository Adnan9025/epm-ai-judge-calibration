// src/evaluate.js - Run an AI Judge prompt against a JSONL dataset (with per-row checkpointing)
import "dotenv/config";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import { computeMetrics, formatMetricsTable } from "./metrics.js";

const [, , promptArg, datasetArg, outArg] = process.argv;

if (!promptArg || !datasetArg) {
  console.error("Usage: node src/evaluate.js <prompt_file> <dataset_jsonl> [output_json]");
  process.exit(1);
}

if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes("your_gemini")) {
  console.error("ERROR: Set a valid GEMINI_API_KEY in your local .env file first.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";

const systemPrompt = fs.readFileSync(promptArg, "utf8").replace(/^\uFEFF/, "").trim();
const promptHash = crypto.createHash("sha256").update(systemPrompt).digest("hex").slice(0, 12);

const rows = fs
  .readFileSync(datasetArg, "utf8")
  .replace(/^\uFEFF/, "")
  .split(/\r?\n/)
  .filter((l) => l.trim())
  .map((l) => JSON.parse(l));

const promptName = path.basename(promptArg, path.extname(promptArg));
const dataName = path.basename(datasetArg, path.extname(datasetArg));
const outPath = outArg || path.join("results", `${promptName}__${dataName}.json`);

let results = [];
if (fs.existsSync(outPath)) {
  try {
    const prev = JSON.parse(fs.readFileSync(outPath, "utf8"));
    if (prev.promptHash === promptHash && prev.model === model && Array.isArray(prev.results) && prev.results.length < rows.length) {
      results = prev.results;
      console.log(`Resuming from checkpoint: ${results.length}/${rows.length} already completed.`);
    }
  } catch {}
}

const doneIds = new Set(results.map((r) => r.id));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function saveCheckpoint(finalMetrics = null) {
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        promptFile: promptArg,
        promptHash,
        datasetFile: datasetArg,
        model,
        timestamp: new Date().toISOString(),
        metrics: finalMetrics || computeMetrics(results),
        results,
      },
      null,
      2
    ),
    "utf8"
  );
}

async function judgeEntry(entryText) {
  const userPrompt = `Evaluate this construction project risk register entry:\n\n"${entryText}"`;
  let attempt = 0;

  while (attempt < 6) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0,
          responseMimeType: "application/json",
        },
      });
      const parsed = JSON.parse(response.text);
      const verdict = String(parsed.verdict || "").trim().toUpperCase();
      if (verdict !== "ACCEPT" && verdict !== "REJECT") {
        throw new Error(`Invalid verdict in JSON: ${response.text}`);
      }
      return {
        verdict,
        confidence: parsed.confidence || "MEDIUM",
        reason: parsed.reason || "",
        failed_criteria: parsed.failed_criteria || [],
      };
    } catch (err) {
      attempt++;
      const msg = String(err?.message || err);
      const waitMs = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") ? 12000 : 3500;
      console.warn(`  Retry ${attempt}/6 (${msg.slice(0, 75)}) -> waiting ${waitMs / 1000}s...`);
      await sleep(waitMs);
    }
  }
  throw new Error("Max retries exceeded while calling Gemini API.");
}

console.log(`Evaluating ${rows.length} entries with ${path.basename(promptArg)} using ${model}...`);

for (let i = 0; i < rows.length; i++) {
  const row = rows[i];
  if (doneIds.has(row.id)) continue;

  const pred = await judgeEntry(row.entry);
  const match = pred.verdict === row.human_label;
  results.push({
    id: row.id,
    entry: row.entry,
    human_label: row.human_label,
    failure_category: row.failure_category,
    human_reason: row.human_reason,
    ai_verdict: pred.verdict,
    ai_confidence: pred.confidence,
    ai_reason: pred.reason,
    failed_criteria: pred.failed_criteria,
    match,
  });

  saveCheckpoint();

  const tag = match ? "OK  " : pred.verdict === "ACCEPT" ? "FP! " : "FN! ";
  console.log(`[${String(results.length).padStart(2, "0")}/${rows.length}] ${row.id} | Human: ${row.human_label.padEnd(6)} | AI: ${pred.verdict.padEnd(6)} | ${tag}`);

  if (i < rows.length - 1) await sleep(1800);
}

const metrics = computeMetrics(results);
saveCheckpoint(metrics);
console.log(formatMetricsTable(metrics, `${path.basename(promptArg)} on ${path.basename(datasetArg)}`));
console.log(`\nSaved full results to ${outPath}`);