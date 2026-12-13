"use client";

import { useState } from "react";
import Link from "next/link";
import AuthShell, { Field } from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <AuthShell
      title="Forgot password"
      subtitle="We will email you a reset link."
      footer={<Link href="/login" className="text-neon-soft underline">Back to login</Link>}
    >
      {sent ? (
        <p className="text-emerald-300">If that email has an account, a reset link is on its way.</p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Email" name="email" type="email" placeholder="you@example.com" />
          {error && <p className="text-red-400">{error}</p>}
          <button type="submit" className="neon-btn w-full">Send reset link</button>
        </form>
      )}
    </AuthShell>
  );
}
