export type ObdTransport = "ble" | "bluetooth_spp" | "wifi_tcp";
export type AdapterFamily = "obdlink_stn" | "elm327_compatible" | "vendor_sdk";
export type GatewaySessionState =
  | "created"
  | "pairing"
  | "connected_read_only"
  | "streaming"
  | "paused"
  | "ended"
  | "rejected";

export interface WirelessAdapterDescriptor {
  adapterId: string;
  displayName: string;
  family: AdapterFamily;
  transport: ObdTransport;
  firmwareVersion?: string;
  supportedProtocols: string[];
  capabilities: {
    genericObdRead: boolean;
    manufacturerEnhancedRead: boolean;
    rawCanRead: boolean;
    dtcClear: boolean;
    actuatorControl: boolean;
    codingOrProgramming: boolean;
  };
}

export interface VehicleEdgeGateway {
  gatewayId: string;
  accountId: string;
  caseId: string;
  deviceId: string;
  adapter: WirelessAdapterDescriptor;
  state: GatewaySessionState;
  consentGrantedAt: string;
  connectedAt?: string;
  lastHeartbeatAt?: string;
}

export interface ObdSample {
  sampleId: string;
  sessionId: string;
  capturedAt: string;
  source: "vehicle_obd";
  protocol: string;
  ecuAddress?: string;
  pidOrService: string;
  rawPayload: string;
  decodedName?: string;
  decodedValue?: number | string | boolean;
  unit?: string;
  decoderVersion?: string;
}

export interface ReadOnlyScanRequest {
  requestId: string;
  caseId: string;
  requestedSignals: string[];
  maxDurationSeconds: number;
  maxSampleRateHz: number;
}

export interface GatewayPolicyDecision {
  allowed: boolean;
  reason: string;
}

export function authorizeReadOnlyRequest(
  gateway: VehicleEdgeGateway,
  request: ReadOnlyScanRequest,
): GatewayPolicyDecision {
  if (gateway.state !== "connected_read_only" && gateway.state !== "streaming") {
    return { allowed: false, reason: "Gateway is not in an authenticated read-only state" };
  }
  if (!gateway.adapter.capabilities.genericObdRead) {
    return { allowed: false, reason: "Adapter does not declare generic OBD read capability" };
  }
  if (request.maxDurationSeconds <= 0 || request.maxDurationSeconds > 900) {
    return { allowed: false, reason: "Requested capture duration is outside the MVP policy" };
  }
  if (request.maxSampleRateHz <= 0 || request.maxSampleRateHz > 20) {
    return { allowed: false, reason: "Requested sample rate is outside the MVP policy" };
  }
  return { allowed: true, reason: "Read-only request accepted" };
}
