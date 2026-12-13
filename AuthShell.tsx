import Link from "next/link";
import { Zap } from "lucide-react";

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="mb-6 flex items-center gap-2 font-display text-lg tracking-widest text-neon-soft">
        <Zap className="h-5 w-5" /> CLICK SHOWER
      </Link>
      <div className="neon-card w-full max-w-md p-6 sm:p-8">
        <h1 className="font-display text-2xl uppercase tracking-widest text-white glow-text">{title}</h1>
        <p className="mt-1 text-slate-300">{subtitle}</p>
        <div className="mt-6 space-y-4">{children}</div>
        <div className="mt-6 text-center text-slate-300">{footer}</div>
      </div>
      <p className="mt-4 text-xs text-slate-500">Layout only. Accounts are connected in Phase 2.</p>
    </main>
  );
}

export function Field({
  label, name, type = "text", placeholder,
}: { label: string; name: string; type?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm uppercase tracking-wider text-neon-soft">{label}</span>
      <input name={name} type={type} placeholder={placeholder} className="neon-input" />
    </label>
  );
}
