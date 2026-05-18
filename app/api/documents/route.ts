import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { listDocuments } from "@/lib/server/storage";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ documents: await listDocuments(user.id) });
}
