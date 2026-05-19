export type DocumentStatus = "uploaded" | "extracting" | "normalizing" | "indexing" | "ready" | "failed" | "quarantined";

export type WisdomDocument = {
  id: string;
  userId: string;
  title: string;
  description?: string;
  fileName: string;
  fileType: string;
  sourceLanguage?: string;
  status: DocumentStatus;
  statusMessage?: string;
  chunkCount: number;
  createdAt: string;
  updatedAt: string;
};

export type DocumentChunk = {
  id: string;
  documentId: string;
  chunkText: string;
  chunkIndex: number;
  pageNumber?: number;
  embedding: number[];
  metadata: Record<string, unknown>;
};

export type ChatMessage = {
  id: string;
  userId: string;
  documentId: string;
  role: "user" | "assistant";
  question: string;
  answer: string;
  answerLanguage: string;
  sources: SourceReference[];
  confidence: "high" | "medium" | "low";
  foundInBook: boolean;
  createdAt: string;
};

export type SourceReference = {
  chunkId: string;
  pageNumber?: number;
  textPreview: string;
  score?: number;
};

export type SecurityRiskLevel = "low" | "medium" | "high" | "critical";
export type SecurityAction = "ALLOW" | "LOG" | "HUMAN_REVIEW" | "QUARANTINE" | "DENY";

export type SecurityFinding = {
  ruleId: string;
  label: string;
  severity: SecurityRiskLevel;
  evidence: string;
};

export type SecurityScanResult = {
  riskScore: number;
  riskLevel: SecurityRiskLevel;
  detectedIntent: string;
  triggeredRules: string[];
  findings: SecurityFinding[];
  recommendedAction: SecurityAction;
};

export type SecurityAuditEvent = SecurityScanResult & {
  id: string;
  documentId: string;
  userId: string;
  documentTitle: string;
  timestamp: string;
  finalActionTaken: SecurityAction;
};
