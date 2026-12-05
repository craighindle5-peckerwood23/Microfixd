export type EvidenceClass = "reported" | "observed" | "measured" | "verified";
export type DiagnosticStatus = "intake" | "needs_evidence" | "analysis_ready" | "hypothesis_testing" | "conclusion_ready" | "closed";

export interface EvidenceItem {
  id: string;
  source: string;
  evidenceClass: EvidenceClass;
  description: string;
  capturedAt?: string;
  attachmentRefs?: string[];
}

export interface DiagnosticHypothesis {
  id: string;
  statement: string;
  supportingEvidenceIds: string[];
  contradictingEvidenceIds: string[];
  requiredTestIds: string[];
  status: "open" | "supported" | "weakened" | "eliminated" | "confirmed";
}

export interface DiagnosticTest {
  id: string;
  instruction: string;
  expectedOutcomes: string[];
  safetyNote?: string;
  resultEvidenceIds: string[];
  status: "requested" | "completed" | "not_possible";
}

export interface RemoteDiagnosticCase {
  id: string;
  createdAt: string;
  status: DiagnosticStatus;
  vehicle: {
    vin?: string;
    year?: number;
    make?: string;
    model?: string;
    engine?: string;
    transmission?: string;
    mileage?: number;
    modifications?: string[];
  };
  complaint: {
    customerWords: string;
    onset?: string;
    conditions?: string[];
    priorRepairs?: string[];
  };
  evidence: EvidenceItem[];
  hypotheses: DiagnosticHypothesis[];
  tests: DiagnosticTest[];
  unknowns: string[];
  safetyFlags: string[];
  conclusion?: {
    finding: string;
    confidence: "low" | "moderate" | "high";
    verifiedByEvidenceIds: string[];
    limitations: string[];
    recommendedAction: string;
    validationRequired: string[];
  };
}

export function assessCaseReadiness(caseFile: RemoteDiagnosticCase): {
  status: DiagnosticStatus;
  missing: string[];
} {
  const missing: string[] = [];
  if (!caseFile.vehicle.vin && !(caseFile.vehicle.year && caseFile.vehicle.make && caseFile.vehicle.model)) {
    missing.push("Vehicle identity: VIN or year/make/model");
  }
  if (!caseFile.complaint.customerWords.trim()) missing.push("Customer complaint");
  if (caseFile.evidence.length === 0) missing.push("At least one evidence item");

  const hasObjectiveEvidence = caseFile.evidence.some((item) =>
    ["observed", "measured", "verified"].includes(item.evidenceClass),
  );
  if (!hasObjectiveEvidence) missing.push("Objective observed, measured, or verified evidence");

  return {
    status: missing.length > 0 ? "needs_evidence" : "analysis_ready",
    missing,
  };
}
