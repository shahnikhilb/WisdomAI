"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { BookOpen, LogIn } from "lucide-react";
import { Button } from "@/components/button";
import posthog from "posthog-js";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="glass w-full max-w-md rounded-xl p-8 text-center shadow-glow">
        <Link href="/" className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-lg bg-ink text-white">
          <BookOpen size={26} />
        </Link>
        <h1 className="text-3xl font-black">Sign in to create your private wisdom library.</h1>
        <p className="mt-3 text-ink/65">Use Google for the full hackathon flow, or open the demo dashboard when local credentials are not configured.</p>
        <div className="mt-8 grid gap-3">
          <Button onClick={() => { posthog.capture("sign_in_clicked", { method: "google" }); signIn("google", { callbackUrl: "/dashboard" }); }}>
            <LogIn size={18} /> Sign in with Google
          </Button>
          <button onClick={() => { posthog.capture("demo_started"); signIn("demo", { callbackUrl: "/dashboard" }); }} className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink/12 bg-white/75 px-5 py-3 text-sm font-bold text-ink transition hover:bg-white">
            Continue in demo mode
          </button>
        </div>
      </div>
    </main>
  );
}
