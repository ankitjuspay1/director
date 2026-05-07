/**
 * Post-pipeline quality gates via `NeuroLink.generate({enableEvaluation: true})`.
 *
 * Returns the 4-dimension EvaluationData (relevance, accuracy, completeness,
 * overall) plus alert severity and reasoning, persisted to JSON for CI gates.
 * Domain-specific scoring is configured via the `evaluationDomain` field.
 */
import fs from 'fs/promises';
import path from 'path';
import type { NeuroLink } from '@juspay/neurolink';

export interface QualityGateInput {
  /** Original script / prompt that drove the pipeline */
  script: string;
  /** Generated narration / transcript / on-screen content */
  response: string;
  /** Optional retrieved context (for RAG runs) */
  context?: string[];
}

export interface QualityGateConfig {
  /** Minimum overall score required to pass (0..1). Defaults to 0.7. */
  threshold?: number;
  /** Domain hint (e.g. 'video-script', 'product-narrative'). */
  evaluationDomain?: string;
  /** Where to write the JSON report. Defaults to OUTPUT_DIR/quality-gates.json. */
  outputPath?: string;
}

export interface QualityGateReport {
  passed: boolean;
  threshold: number;
  evaluation: {
    relevance: number;
    accuracy: number;
    completeness: number;
    overall: number;
    isOffTopic: boolean;
    alertSeverity: 'low' | 'medium' | 'high' | 'none';
    reasoning: string;
    suggestedImprovements?: string;
  };
}

export async function runQualityGates(
  nl: NeuroLink,
  input: QualityGateInput,
  config: QualityGateConfig = {},
): Promise<QualityGateReport> {
  const threshold = config.threshold ?? 0.7;
  const result = await nl.generate({
    input: {
      text: `Script:\n${input.script}\n\nResponse:\n${input.response}${
        input.context?.length ? `\n\nContext:\n${input.context.join('\n---\n')}` : ''
      }`,
    },
    enableEvaluation: true,
    evaluationDomain: config.evaluationDomain ?? 'video-script-quality',
  });

  const ev = result.evaluation;
  if (!ev) throw new Error('NeuroLink returned no evaluation block');

  const report: QualityGateReport = {
    passed: ev.overall >= threshold,
    threshold,
    evaluation: {
      relevance: ev.relevance,
      accuracy: ev.accuracy,
      completeness: ev.completeness,
      overall: ev.overall,
      isOffTopic: ev.isOffTopic,
      alertSeverity: ev.alertSeverity,
      reasoning: ev.reasoning,
      suggestedImprovements: ev.suggestedImprovements,
    },
  };

  const outPath = config.outputPath ?? path.join('output', 'quality-gates.json');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(report, null, 2));
  return report;
}
