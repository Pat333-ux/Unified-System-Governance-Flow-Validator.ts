// Unified-System-Governance-Flow-Validator.ts
// SAIA-Class 300 — deterministic governance flow validator.

export interface GovernanceFlowPacket {
  packetId: string;
  engineId: string;
  actionType: string;
  route: string[];
  timestampIso: string;
}

export type GovernanceFlowStatus =
  | "FLOW_VALID"
  | "INVALID_ROUTE"
  | "UNSAFE_ESCALATION"
  | "TIMESTAMP_ERROR";

export interface GovernanceFlowRuling {
  rulingId: string;
  packetId: string;
  status: GovernanceFlowStatus;
  details: string;
  issuedAtIso: string;
  issuedByEngineId: string;
}

export interface GovernanceFlowConfig {
  engineId: string;
  validRoutes: string[];
  unsafeEscalationPoints: string[];
}

export class UnifiedSystemGovernanceFlowValidator {
  private readonly config: GovernanceFlowConfig;

  constructor(config: GovernanceFlowConfig) {
    this.config = config;
  }

  public evaluate(packet: GovernanceFlowPacket): GovernanceFlowRuling {
    const status = this.resolveStatus(packet);

    return {
      rulingId: this.generateRulingId(packet),
      packetId: packet.packetId,
      status,
      details: this.describe(status),
      issuedAtIso: new Date().toISOString(),
      issuedByEngineId: this.config.engineId,
    };
  }

  private resolveStatus(packet: GovernanceFlowPacket): GovernanceFlowStatus {
    if (!packet.timestampIso) return "TIMESTAMP_ERROR";

    if (!this.validateRoute(packet.route)) {
      return "INVALID_ROUTE";
    }

    if (this.detectUnsafeEscalation(packet.route)) {
      return "UNSAFE_ESCALATION";
    }

    return "FLOW_VALID";
  }

  private validateRoute(route: string[]): boolean {
    if (!route || route.length === 0) return false;

    return route.every(r => this.config.validRoutes.includes(r));
  }

  private detectUnsafeEscalation(route: string[]): boolean {
    return route.some(r => this.config.unsafeEscalationPoints.includes(r));
  }

  private describe(status: GovernanceFlowStatus): string {
    switch (status) {
      case "FLOW_VALID":
        return "Governance flow validated.";
      case "INVALID_ROUTE":
        return "Route contains invalid governance path.";
      case "UNSAFE_ESCALATION":
        return "Unsafe escalation detected in governance flow.";
      case "TIMESTAMP_ERROR":
        return "Missing or invalid timestamp.";
    }
  }

  private generateRulingId(packet: GovernanceFlowPacket): string {
    return `GOVFLOW-${this.config.engineId}-${packet.packetId}-${Date.now()}`;
  }
}

export const DEFAULT_GOVERNANCE_FLOW_CONFIG: GovernanceFlowConfig = {
  engineId: "Unified-System-Governance-Flow-Validator-Class-300",
  validRoutes: ["SENTINEL", "AUDITOR", "COUNCIL", "COURT", "ENFORCEMENT"],
  unsafeEscalationPoints: ["FORCED_OVERRIDE", "UNSAFE_ESCALATION"],
};
