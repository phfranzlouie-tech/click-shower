import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type RoomInfo = { id: string; room_number: string; name: string; status: string };
type Row = { role: string; rooms: RoomInfo | null };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();
  const name =
    profile?.username ??
    (user.user_metadata?.username as string | undefined) ??
    "operator";

  const { data } = await supabase
    .from("room_members")
    .select("role, rooms(id, room_number, name, status)")
    .eq("user_id", user.id)
    .order("joined_at", { ascending: false });
  const rows = ((data ?? []) as unknown as Row[]).filter((r) => r.rooms);
  const owned = rows.filter((r) => r.role === "owner");
  const joined = rows.filter((r) => r.role !== "owner");

  const list = (items: Row[], empty: string) =>
    items.length === 0 ? (
      <p className="text-slate-400">{empty}</p>
    ) : (
      <ul className="space-y-2">
        {items.map((r) => (
          <li key={r.rooms!.id}>
            <Link
              href={`/rooms/${r.rooms!.id}`}
              className="flex items-center justify-between rounded-xl border border-neon/30 bg-navy-900/60 px-4 py-3 hover:border-neon"
            >
              <span className="text-white">{r.rooms!.name}</span>
              <span className="text-sm text-neon-soft">
                #{r.rooms!.room_number} · {r.role}
                {r.rooms!.status === "closed" ? " · closed" : ""}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="neon-card p-6">
        <p className="text-center font-display text-xs uppercase tracking-[0.3em] text-neon-soft">Logged in</p>
        <h1 className="mt-2 text-center font-display text-3xl text-white glow-text">Welcome, {name}</h1>
        <p className="mt-1 text-center text-slate-300">{user.email}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/rooms/new" className="neon-btn">Create room</Link>
          <Link href="/rooms/join" className="neon-btn">Join room</Link>
        </div>

        <h2 className="mt-8 mb-2 font-display text-sm uppercase tracking-widest text-white">My rooms</h2>
        {list(owned, "You have not created a room yet.")}

        <h2 className="mt-6 mb-2 font-display text-sm uppercase tracking-widest text-white">Joined rooms</h2>
        {list(joined, "You have not joined any rooms yet.")}

        <form action="/auth/signout" method="post" className="mt-8 text-center">
          <button type="submit" className="neon-btn">Logout</button>
        </form>
      </div>
    </main>
  );
}
