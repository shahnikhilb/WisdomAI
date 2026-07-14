import { NextResponse } from "next/server";
import { deleteDocument, getDocument } from "@/lib/server/storage";
import { getCurrentUser } from "@/lib/server/session";
import { getPostHogClient } from "@/lib/posthog-server";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const document = await getDocument(user.id, params.id);
  if (!document) return NextResponse.json({ error: "Document not found." }, { status: 404 });
  return NextResponse.json({ document });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const deleted = await deleteDocument(user.id, params.id);

  if (deleted) {
    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: user.id,
      event: "document_delete_completed",
      properties: { document_id: params.id },
    });
    await posthog.flush();
  }

  return NextResponse.json({ deleted });
}
