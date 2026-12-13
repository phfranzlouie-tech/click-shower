"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell, { Field } from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email") ?? "").trim(),
      password: String(f.get("password") ?? ""),
    });
    setBusy(false);
    if (error) return setError("Wrong email or password, or email not confirmed yet.");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthShell
      title="Login"
      subtitle="Welcome back, operator."
      footer={<>No account? <Link href="/register" className="text-neon-soft underline">Register</Link></>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" name="email" type="email" placeholder="you@example.com" />
        <Field label="Password" name="password" type="password" placeholder="Your password" />
        <div className="text-right text-sm">
          <Link href="/forgot-password" className="text-neon-soft underline">Forgot password?</Link>
        </div>
        {error && <p className="text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className="neon-btn w-full disabled:opacity-50">
          {busy ? "Logging in..." : "Login"}
        </button>
      </form>
    </AuthShell>
  );
}
