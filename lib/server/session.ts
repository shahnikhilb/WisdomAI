import { getServerSession } from "next-auth";
import { authOptions, demoUser } from "@/lib/auth";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (session?.user?.email) {
    return {
      id: session.user.id || session.user.email,
      name: session.user.name || "WisdomAI User",
      email: session.user.email,
      image: session.user.image || ""
    };
  }

  if (process.env.DEMO_MODE !== "false") {
    return demoUser;
  }

  return null;
}
