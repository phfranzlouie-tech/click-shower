"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell, { Field } from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

export default function JoinRoomPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data, error } = await supabase.rpc("join_room", {
      p_room_number: String(f.get("number") ?? ""),
      p_password: String(f.get("password") ?? ""),
    });
    setBusy(false);
    if (error) return setError("Something went wrong. Please try again.");
    if (!data?.ok) return setError(data?.error ?? "Could not join the room.");
    router.push(`/rooms/${data.room_id}`);
    router.refresh();
  }

  return (
    <AuthShell
      title="Join room"
      subtitle="Enter the room number and password."
      footer={<Link href="/dashboard" className="text-neon-soft underline">Back to dashboard</Link>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Room number" name="number" placeholder="123456" />
        <Field label="Password" name="password" type="password" placeholder="Room password" />
        {error && <p className="text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className="neon-btn w-full disabled:opacity-50">
          {busy ? "Joining..." : "Join room"}
        </button>
      </form>
    </AuthShell>
  );
}
