import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="neon-card p-6 text-center">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-neon-soft">Logged in</p>
        <h1 className="mt-2 font-display text-3xl text-white glow-text">Welcome, {name}</h1>
        <p className="mt-2 text-slate-300">{user.email}</p>
        <p className="mt-4 text-slate-400">Rooms arrive in Phase 3.</p>
        <form action="/auth/signout" method="post" className="mt-6">
          <button type="submit" className="neon-btn">Logout</button>
        </form>
      </div>
    </main>
  );
}
