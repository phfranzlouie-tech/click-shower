"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell, { Field } from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

const toNum = (v: FormDataEntryValue | null) => Number(String(v ?? "").replace(/,/g, "").trim());

function NumField({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm uppercase tracking-wider text-neon-soft">{label}</span>
      <input name={name} defaultValue={defaultValue} inputMode="numeric" className="neon-input" />
    </label>
  );
}

export default function NewRoomPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const initial = toNum(f.get("initial"));
    const goal = toNum(f.get("goal"));
    const click = toNum(f.get("click"));
    if (![initial, goal, click].every(Number.isInteger)) return setError("Numbers must be whole numbers.");
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data, error } = await supabase.rpc("create_room", {
      p_name: String(f.get("name") ?? ""),
      p_description: String(f.get("description") ?? ""),
      p_password: String(f.get("password") ?? ""),
      p_visibility: String(f.get("visibility") ?? "private"),
      p_initial: initial,
      p_goal: goal,
      p_click: click,
    });
    setBusy(false);
    if (error) return setError("Something went wrong. Please try again.");
    if (!data?.ok) return setError(data?.error ?? "Could not create the room.");
    router.push(`/rooms/${data.room_id}`);
    router.refresh();
  }

  return (
    <AuthShell
      title="Create room"
      subtitle="Set up your own clicker room."
      footer={<Link href="/dashboard" className="text-neon-soft underline">Back to dashboard</Link>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Room name" name="name" placeholder="My Clicker Room" />
        <Field label="Description (optional)" name="description" />
        <Field label="Room password" name="password" type="password" placeholder="4 or more characters" />
        <label className="block">
          <span className="mb-1 block text-sm uppercase tracking-wider text-neon-soft">Visibility</span>
          <select name="visibility" defaultValue="private" className="neon-input">
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
        </label>
        <NumField label="Initial counter" name="initial" defaultValue="0" />
        <NumField label="Target goal" name="goal" defaultValue="5,000,000" />
        <NumField label="Default click amount" name="click" defaultValue="1" />
        {error && <p className="text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className="neon-btn w-full disabled:opacity-50">
          {busy ? "Creating..." : "Create room"}
        </button>
      </form>
    </AuthShell>
  );
}
