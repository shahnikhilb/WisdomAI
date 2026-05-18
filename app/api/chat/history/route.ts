import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { listMessages } from "@/lib/server/storage";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  return NextResponse.json({ messages: await listMessages(user.id, searchParams.get("documentId") || undefined) });
}
