import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const styles =
  "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-saffron disabled:cursor-not-allowed disabled:opacity-60";

export function Button({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cn(styles, "bg-ink text-white shadow-glow hover:bg-ink/92", className)} {...props} />;
}

export function SecondaryLink({ className, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <Link className={cn(styles, "border border-ink/12 bg-white/75 text-ink hover:bg-white", className)} {...props} />;
}
