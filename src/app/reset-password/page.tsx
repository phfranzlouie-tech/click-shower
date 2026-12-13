"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthShell, { Field } from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password") ?? "");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== String(f.get("confirm") ?? "")) return setError("Passwords do not match.");
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setError(error.message);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthShell title="New password" subtitle="Choose a new password." footer={<></>}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="New password" name="password" type="password" />
        <Field label="Confirm password" name="confirm" type="password" />
        {error && <p className="text-red-400">{error}</p>}
        <button type="submit" className="neon-btn w-full">Save password</button>
      </form>
    </AuthShell>
  );
}
