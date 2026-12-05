import test from "node:test";
import assert from "node:assert/strict";
import { assessCaseReadiness, type RemoteDiagnosticCase } from "../src/automotive/remoteDiagnosticCase.js";

const baseCase: RemoteDiagnosticCase = {
  id: "case-001",
  createdAt: new Date(0).toISOString(),
  status: "intake",
  vehicle: { year: 2011, make: "BMW", model: "335i" },
  complaint: { customerWords: "Intermittent no-start" },
  evidence: [],
  hypotheses: [],
  tests: [],
  unknowns: [],
  safetyFlags: [],
};

test("requires objective evidence before analysis", () => {
  const result = assessCaseReadiness(baseCase);
  assert.equal(result.status, "needs_evidence");
  assert.ok(result.missing.includes("At least one evidence item"));
});

test("accepts a case containing measured evidence", () => {
  const result = assessCaseReadiness({
    ...baseCase,
    evidence: [{
      id: "e-1",
      source: "technician multimeter",
      evidenceClass: "measured",
      description: "Battery measured 12.1 V key off",
    }],
  });
  assert.equal(result.status, "analysis_ready");
  assert.deepEqual(result.missing, []);
});
