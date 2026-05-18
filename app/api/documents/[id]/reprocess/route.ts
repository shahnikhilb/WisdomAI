import { NextResponse } from "next/server";
import path from "path";
import { getCurrentUser } from "@/lib/server/session";
import { getDocument } from "@/lib/server/storage";
import { ingestDocument } from "@/lib/server/ingestion";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const document = await getDocument(user.id, params.id);
  if (!document) return NextResponse.json({ error: "Document not found." }, { status: 404 });
  const filePath = path.join(process.cwd(), "data", "uploads", document.fileName);
  await ingestDocument(document.id, filePath, document.fileType);
  return NextResponse.json({ ok: true });
}
