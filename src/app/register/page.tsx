"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell, { Field } from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const username = String(f.get("username") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    const confirm = String(f.get("confirm") ?? "");

    if (!/^[A-Za-z0-9_]{3,20}$/.test(username))
      return setMsg({ ok: false, text: "Username: 3-20 letters, numbers or underscores." });
    if (password.length < 8)
      return setMsg({ ok: false, text: "Password must be at least 8 characters." });
    if (password !== confirm)
      return setMsg({ ok: false, text: "Passwords do not match." });

    setBusy(true);
    setMsg(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setBusy(false);
    if (error) {
      const taken = /database error/i.test(error.message);
      return setMsg({ ok: false, text: taken ? "That username is already taken." : error.message });
    }
    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setMsg({ ok: true, text: "Check your email to confirm your account, then log in." });
    }
  }

  return (
    <AuthShell
      title="Register"
      subtitle="Create your account to start a room."
      footer={<>Already registered? <Link href="/login" className="text-neon-soft underline">Login</Link></>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Username" name="username" placeholder="Pick a username" />
        <Field label="Email" name="email" type="email" placeholder="you@example.com" />
        <Field label="Password" name="password" type="password" placeholder="At least 8 characters" />
        <Field label="Confirm password" name="confirm" type="password" placeholder="Repeat password" />
        {msg && <p className={msg.ok ? "text-emerald-300" : "text-red-400"}>{msg.text}</p>}
        <button type="submit" disabled={busy} className="neon-btn w-full disabled:opacity-50">
          {busy ? "Creating..." : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}
