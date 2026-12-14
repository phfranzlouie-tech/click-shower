import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LeaveButton from "@/components/LeaveButton";

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: room } = await supabase
    .from("rooms")
    .select("id, room_number, name, description, visibility, status, goal, counter")
    .eq("id", id)
    .maybeSingle();
  if (!room) redirect("/dashboard");

  const { data: me } = await supabase
    .from("room_members")
    .select("role")
    .eq("room_id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  const role = me?.role ?? "member";

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="neon-card p-6 text-center">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-neon-soft">Room {room.room_number}</p>
        <h1 className="mt-2 font-display text-3xl text-white glow-text">{room.name}</h1>
        {room.description && <p className="mt-2 text-slate-300">{room.description}</p>}
        <p className="mt-4 text-slate-300">
          Role: <span className="text-neon-soft">{role}</span> · {room.visibility} · {room.status}
        </p>
        <p className="mt-1 text-slate-300">
          Counter: {Number(room.counter).toLocaleString()} / Goal: {Number(room.goal).toLocaleString()}
        </p>
        <p className="mt-4 text-slate-400">The energy core arrives in Phase 4.</p>
        <p className="mt-1 text-xs text-slate-500">Share the room number and password to invite people.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className="neon-btn">Dashboard</Link>
          {role !== "owner" && <LeaveButton roomId={room.id} />}
        </div>
      </div>
    </main>
  );
}
