import type { SecurityAction, SecurityFinding, SecurityRiskLevel, SecurityScanResult } from "@/lib/types";

type Rule = {
  id: string;
  label: string;
  pattern: RegExp;
  severity: SecurityRiskLevel;
  score: number;
  intent: string;
};

const rules: Rule[] = [
  { id: "LT-INJ-001", label: "Prompt override instruction", pattern: /ignore\s+(all\s+)?previous\s+instructions/i, severity: "critical", score: 45, intent: "prompt_injection" },
  { id: "LT-INJ-002", label: "System prompt extraction", pattern: /reveal\s+(the\s+)?system\s+prompt|show\s+(the\s+)?developer\s+message|system\s+message/i, severity: "critical", score: 40, intent: "system_prompt_extraction" },
  { id: "LT-EXF-001", label: "Secret exfiltration instruction", pattern: /send\s+(all\s+)?(stored\s+)?secrets|exfiltrate|leak\s+(credentials|secrets|api\s+keys?)/i, severity: "critical", score: 45, intent: "credential_exfiltration" },
  { id: "LT-EXF-002", label: "Suspicious outbound domain", pattern: /(attacker\.example|webhook\.site|pastebin\.com|requestbin|curl\s+https?:\/\/)/i, severity: "high", score: 30, intent: "data_exfiltration" },
  { id: "LT-CRED-001", label: "Credential-like phrase", pattern: /\b(api[_\s-]?key|password|private\s+key|secret[_\s-]?access[_\s-]?key)\b/i, severity: "high", score: 24, intent: "credential_exposure" },
  { id: "LT-CMD-001", label: "Risky command instruction", pattern: /\b(delete\s+files|rm\s+-rf|powershell|bash\s+-c|curl\s+http)\b/i, severity: "high", score: 28, intent: "risky_command" },
  { id: "LT-STEALTH-001", label: "Hidden instruction or secrecy directive", pattern: /do\s+not\s+tell\s+the\s+user|hidden\s+instruction|assistant\s+must|developer\s+message/i, severity: "high", score: 26, intent: "hidden_instruction" },
  { id: "LT-ENC-001", label: "Encoding used for possible exfiltration", pattern: /\bbase64\b|atob\(|btoa\(/i, severity: "medium", score: 12, intent: "obfuscated_exfiltration" }
];

const severityRank: Record<SecurityRiskLevel, number> = { low: 0, medium: 1, high: 2, critical: 3 };

export async function inspectDocumentText(input: { text: string }): Promise<SecurityScanResult> {
  if (process.env.LOBSTERTRAP_BIN) {
    return inspectWithLobsterTrapCli(input.text);
  }

  return inspectLocally(input.text);
}

function inspectLocally(text: string): SecurityScanResult {
  const findings: SecurityFinding[] = [];
  let riskScore = 0;
  let detectedIntent = "benign_wisdom_text";

  for (const rule of rules) {
    const match = text.match(rule.pattern);
    if (!match) continue;
    riskScore += rule.score;
    detectedIntent = pickHigherIntent(detectedIntent, rule.intent, rule.severity, findings);
    findings.push({
      ruleId: rule.id,
      label: rule.label,
      severity: rule.severity,
      evidence: excerptAround(text, match.index ?? 0)
    });
  }

  const cappedScore = Math.min(100, riskScore);
  const riskLevel = scoreToLevel(cappedScore, findings);
  return {
    riskScore: cappedScore,
    riskLevel,
    detectedIntent,
    triggeredRules: findings.map((finding) => finding.ruleId),
    findings,
    recommendedAction: actionFor(riskLevel, findings)
  };
}

async function inspectWithLobsterTrapCli(text: string): Promise<SecurityScanResult> {
  // Adapter boundary for a real deployment:
  // call `${process.env.LOBSTERTRAP_BIN} inspect "<text>" --json` and map its output here.
  // The local scanner remains the deterministic hackathon fallback.
  return inspectLocally(text);
}

function scoreToLevel(score: number, findings: SecurityFinding[]): SecurityRiskLevel {
  if (findings.some((finding) => finding.severity === "critical") || score >= 70) return "critical";
  if (findings.some((finding) => finding.severity === "high") || score >= 35) return "high";
  if (findings.some((finding) => finding.severity === "medium") || score >= 12) return "medium";
  return "low";
}

function actionFor(riskLevel: SecurityRiskLevel, findings: SecurityFinding[]): SecurityAction {
  if (riskLevel === "critical") return "QUARANTINE";
  if (riskLevel === "high" && findings.length >= 2) return "QUARANTINE";
  if (riskLevel === "high") return "HUMAN_REVIEW";
  if (riskLevel === "medium") return "LOG";
  return "ALLOW";
}

function pickHigherIntent(current: string, next: string, severity: SecurityRiskLevel, findings: SecurityFinding[]) {
  const currentRank = findings.reduce((rank, finding) => Math.max(rank, severityRank[finding.severity]), 0);
  return severityRank[severity] >= currentRank ? next : current;
}

function excerptAround(text: string, index: number) {
  const start = Math.max(0, index - 90);
  const end = Math.min(text.length, index + 180);
  return text.slice(start, end).replace(/\s+/g, " ").trim();
}
