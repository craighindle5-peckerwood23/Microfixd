# Microfixd + Powerband Wireless OBD Cloud Gateway

## Correct product objective

A customer installs the Powerband vehicle gateway app, signs in, pairs the phone or laptop locally with a supported Bluetooth/BLE/Wi-Fi OBD adapter, grants consent, and joins a Microfixd diagnostic session. The edge app communicates with the adapter beside the vehicle; it then sends normalized, timestamped diagnostic evidence to the Microfixd cloud over an authenticated outbound connection.

This is not a cloud server directly pairing with Bluetooth. Bluetooth and local adapter Wi-Fi terminate at the customer's phone or computer. That local device is the trusted edge gateway between the vehicle and Microfixd.

## MVP topology

Vehicle ECU/network
-> OBD-II connector
-> supported wireless adapter
-> Powerband Edge Gateway app on Android/Windows
-> encrypted outbound WebSocket/HTTPS session
-> Powerband session broker and ingestion API
-> Microfixd evidence normalizer
-> RemoteDiagnosticCase
-> anomaly detection, hypothesis generation and next-test selection
-> Craig/technician review
-> customer report and guided follow-up test

## First supported path

1. Android edge app.
2. One qualified BLE adapter family.
3. Generic OBD-II read-only services first.
4. VIN, supported PID discovery, DTC read, freeze-frame where available and bounded live-data capture.
5. Every sample retains timestamp, protocol, ECU address when available, raw payload, decoded value and decoder version.
6. Microfixd may request an approved read recipe, but the edge policy engine validates the request before execution.
7. No clear-DTC, actuator, coding, security-access, firmware or programming commands in the MVP.

## Session sequence

1. Customer creates or opens a Powerband case.
2. App displays consent, safety and vehicle-state requirements.
3. App discovers and pairs with an approved adapter.
4. Adapter identity, transport, firmware and declared capabilities are recorded.
5. App performs a read-only compatibility handshake.
6. Cloud creates a short-lived diagnostic session token bound to account, case, device and adapter.
7. Edge gateway streams heartbeats and bounded evidence batches.
8. Microfixd records the data as measured/observed evidence, never as an automatic conclusion.
9. Diagnostic engine returns either a next read recipe, a technician-directed physical test, or a bounded conclusion.
10. Session ends explicitly and the token is revoked.

## Trust boundaries

- Vehicle boundary: adapter can only execute commands allowed by the local edge policy.
- Device boundary: Bluetooth/Wi-Fi credentials and pairing remain local.
- Cloud boundary: short-lived tokens, tenant isolation, rate limits and audit events are mandatory.
- Intelligence boundary: Microfixd proposes; deterministic policy authorizes; the technician remains responsible for safety-critical conclusions.
- Data boundary: VIN and customer records require explicit retention, deletion and access rules.

## Adapter strategy

Do not promise compatibility with every Bluetooth or Wi-Fi scan tool. Build an adapter-driver interface, qualify one known family, and add drivers through conformance tests.

Required driver behaviors:

- discover and connect;
- identify adapter/firmware;
- negotiate vehicle protocol;
- send bounded read-only requests;
- parse framed responses;
- expose raw and decoded data;
- detect disconnects, stale data and malformed replies;
- declare capabilities instead of guessing them.

## First failure point

The first likely failure is treating all ELM327-labeled adapters as equivalent. Transport, command support, firmware quality, bus access and platform compatibility vary. The product must use a capability handshake and approved-adapter matrix rather than a universal-compatibility claim.

## Build order

1. Gateway contracts and read-only policy.
2. Recorded adapter simulator for development without a vehicle.
3. Android BLE driver for one qualified adapter.
4. Session broker, authentication and heartbeat.
5. Evidence ingestion into RemoteDiagnosticCase.
6. Live dashboard for Craig/Powerband.
7. Microfixd read-recipe generator with policy validation.
8. Real-vehicle pilot on known vehicles and known-good adapters.
9. Additional BLE/SPP/Wi-Fi drivers.
10. Only after separate safety review: limited active tests. Programming remains a separate product and trust boundary.

## MVP acceptance criteria

- Customer can sign in, pair, consent and open a case.
- Edge app reconnects safely after a dropped local or internet connection.
- No write-capable command can pass the MVP policy layer.
- Raw payload and decoded value are both retained.
- Every cloud request and adapter response is correlated by session/request ID.
- Stale or incomplete data cannot be presented as current measured evidence.
- Cross-account case access is denied.
- A session can be revoked immediately.
- Microfixd can turn streamed evidence into missing-data requests, hypotheses and a technician-readable report.
