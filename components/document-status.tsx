import { CheckCircle2, Clock, Loader2, ShieldAlert, XCircle } from "lucide-react";
import { statusLabels } from "@/lib/constants";
import type { DocumentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DocumentStatusPill({ status }: { status: DocumentStatus | string }) {
  const Icon = status === "ready" ? CheckCircle2 : status === "quarantined" ? ShieldAlert : status === "failed" ? XCircle : status === "uploaded" ? Clock : Loader2;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
        status === "ready" && "bg-sage/12 text-sage",
        status === "quarantined" && "bg-red-100 text-red-800",
        status === "failed" && "bg-red-100 text-red-700",
        status !== "ready" && status !== "failed" && status !== "quarantined" && "bg-saffron/15 text-ink"
      )}
    >
      <Icon size={14} className={status === "extracting" || status === "normalizing" || status === "indexing" ? "animate-spin" : ""} />
      {statusLabels[status] ?? status}
    </span>
  );
}
