import Link from "next/link";
import { BookOpen, CreditCard, Home, Library, MessageCircle, ShieldCheck, UploadCloud } from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/upload", label: "Upload", icon: UploadCloud },
  { href: "/library", label: "Library", icon: Library },
  { href: "/ask", label: "Ask Wisdom", icon: MessageCircle },
  { href: "/security", label: "Security", icon: ShieldCheck },
  { href: "/pricing", label: "Pricing", icon: CreditCard }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen">
      <aside className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/90 px-3 py-2 backdrop-blur lg:inset-x-auto lg:bottom-auto lg:left-0 lg:top-0 lg:h-screen lg:w-72 lg:border-r lg:border-t-0 lg:px-5 lg:py-7">
        <Link href="/" className="mb-8 hidden items-center gap-3 lg:flex">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-ink text-white">
            <BookOpen size={22} />
          </span>
          <span>
            <span className="block text-lg font-bold">WisdomAI</span>
            <span className="text-xs text-ink/55">Private wisdom library</span>
          </span>
        </Link>
        <nav className="grid grid-cols-6 gap-2 lg:grid-cols-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-ink/70 transition hover:bg-saffron/15 hover:text-ink lg:flex-row lg:justify-start lg:gap-3 lg:text-sm"
            >
              <item.icon size={19} />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className="pb-24 lg:ml-72 lg:pb-0">{children}</section>
    </main>
  );
}
