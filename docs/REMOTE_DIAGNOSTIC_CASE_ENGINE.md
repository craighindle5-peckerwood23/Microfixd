# Microfixd Remote Diagnostic Case Engine

## Objective

Allow a vehicle owner or technician to send available information to Microfixd, then convert that unstructured account into a governed, evidence-first diagnostic case. The first release is decision support, not autonomous repair authorization or vehicle control.

## Core object

The primary object is the `RemoteDiagnosticCase`, not a chat message. Every statement is retained as reported information until supported by observation or measurement.

## Pipeline

1. Intake vehicle identity, complaint, operating conditions, history, modifications, scan data, images, recordings and measurements.
2. Normalize every item into typed evidence with source and evidence class.
3. Separate known facts, reported claims, unknowns and contradictions.
4. Generate multiple hypotheses without declaring a fault.
5. Rank the next tests by safety, information gain, cost and reversibility.
6. Receive test results as new evidence.
7. Support, weaken, eliminate or confirm hypotheses.
8. Produce a conclusion only when identified evidence supports it.
9. Require post-repair validation before closing the case.
10. Store the case outcome as auditable experience for future retrieval.

## Evidence classes

- `reported`: supplied statement not independently observed.
- `observed`: direct observation, image, recording or scan output.
- `measured`: instrument reading with units and conditions.
- `verified`: repeated or cross-checked evidence tied to a defined test.

## Required governance path

`Text/Vision/Audio input -> Perception Auditor -> Diagnostics Organ -> Cognition/Inference/Logic -> Reality and Verification controls -> Paragon Dissector -> Response/Report -> Memory and Experience`

No automotive adapter may command a vehicle. OBD2, CAN, ECM, TCM, BCM and other machine interfaces remain read-only or inactive until separately approved, authenticated and validated.

## First usable milestone

Submit one case as JSON, receive:

- normalized complaint and vehicle identity;
- missing-evidence list;
- contradiction list;
- bounded hypothesis set;
- next-test requests;
- confidence-qualified conclusion when justified;
- repair-validation checklist.

## Acceptance criteria

- A reported symptom is never rewritten as a verified fact.
- Missing evidence causes `needs_evidence`, not an invented diagnosis.
- Every conclusion references supporting evidence IDs.
- Contradictory evidence remains visible.
- Safety-critical uncertainty triggers escalation.
- A case cannot close without validation requirements.

## First failure point

The primary failure is false certainty from incomplete or low-quality remote information. The engine therefore treats provenance, evidence class, contradictions and unknowns as first-class data rather than burying them in narrative text.
