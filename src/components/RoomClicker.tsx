"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import EnergyCore from "@/components/EnergyCore";
import { createClient } from "@/lib/supabase/client";

type RoomState = {
  counter: number;
  goal: number;
  peak: number;
  click: number;
  enabled: boolean;
  status: string;
};

type Props = {
  roomId: string;
  roomNumber: string;
  name: string;
  initial: RoomState;
  initialMine: number;
};

const fmt = (n: number) => Math.max(0, n).toLocaleString("en-US");

export default function RoomClicker({ roomId, roomNumber, name, initial, initialMine }: Props) {
  const [supabase] = useState(() => createClient());
  const [room, setRoom] = useState<RoomState>(initial);
  const [mine, setMine] = useState(initialMine);
  const [pending, setPending] = useState(0);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    function merge(r: Record<string, unknown>) {
      setRoom((prev) => ({
        counter: r.counter !== undefined ? Number(r.counter) : prev.counter,
        goal: r.goal !== undefined ? Number(r.goal) : prev.goal,
        peak: r.peak_counter !== undefined ? Number(r.peak_counter) : prev.peak,
        click: r.default_click !== undefined ? Number(r.default_click) : prev.click,
        enabled: r.clicking_enabled !== undefined ? Boolean(r.clicking_enabled) : prev.enabled,
        status: r.status !== undefined ? String(r.status) : prev.status,
      }));
    }

    const channel = supabase
      .channel(`room-${roomId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
        (payload) => merge(payload.new as Record<string, unknown>)
      )
      .subscribe();

    const timer = setInterval(async () => {
      const { data } = await supabase
        .from("rooms")
        .select("counter, goal, peak_counter, default_click, clicking_enabled, status")
        .eq("id", roomId)
        .maybeSingle();
      if (data) merge(data as Record<string, unknown>);
    }, 5000);

    return () => {
      clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [supabase, roomId]);

  function flash(text: string) {
    setMsg(text);
    setTimeout(() => setMsg(""), 2500);
  }

  async function tap() {
    if (!room.enabled || room.status !== "open") return;
    setPending((p) => p + 1);
    const { data, error } = await supabase.rpc("click_room", { p_room_id: roomId });
    setPending((p) => p - 1);
    if (error || !data?.ok) {
      flash(data?.error ?? "Connection problem. Try again.");
      return;
    }
    setRoom((r) => ({
      ...r,
      counter: Math.max(r.counter, Number(data.counter)),
      peak: Math.max(r.peak, Number(data.peak)),
    }));
    setMine(Number(data.mine));
  }

  const shown = room.counter + pending * room.click;
  const mineShown = mine + pending * room.click;
  const remaining = Math.max(0, room.goal - shown);
  const rawPct = room.goal > 0 ? (shown / room.goal) * 100 : 0;
  const pct = Math.min(100, rawPct);
  const reached = shown >= room.goal;
  const closed = room.status !== "open";
  const off = !room.enabled || closed;

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col px-4 pb-10">
      <header className="flex items-center justify-between py-4">
        <div>
          <p className="font-display text-sm uppercase tracking-widest text-white">{name}</p>
          <p className="font-display text-xs tracking-widest text-neon-soft">ROOM {roomNumber}</p>
        </div>
        <Link href="/dashboard" className="neon-btn !px-3 !py-2" aria-label="Exit room">
          <LogOut className="h-4 w-4" /> Exit
        </Link>
      </header>

      <section className="flex flex-1 flex-col items-center text-center">
        <p className="font-display text-xs uppercase tracking-[0.4em] text-slate-300">Click Shower</p>
        <p className="mt-4 font-display text-sm uppercase tracking-[0.3em] text-neon-soft">Charge Output</p>
        <h1
          className="font-display text-6xl font-bold text-white glow-text sm:text-7xl"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {fmt(shown)}
        </h1>
        <p className="mt-2 font-display text-xs text-slate-300 sm:text-sm">
          TARGET: <span className="text-neon-soft">{fmt(room.goal)}</span> | REMAINING:{" "}
          <span className="text-neon-soft">{fmt(remaining)}</span>
        </p>

        {reached && (
          <div className="mt-4 w-full animate-pulse rounded-xl border border-emerald-300 bg-emerald-400/10 px-4 py-3 font-display text-emerald-300">
            GOAL REACHED! Mission complete.
          </div>
        )}

        <div className="my-6 w-full">
          <EnergyCore onTap={tap} disabled={off} popText={`+${fmt(room.click)}`} />
        </div>

        <p className="min-h-[1.5rem] text-sm text-amber-300">
          {msg || (closed ? "This room is closed." : !room.enabled ? "Clicking is turned off." : "")}
        </p>

        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <span className="rounded-full border border-neon/40 bg-navy-800/70 px-4 py-2 text-sm">
            You: <span className="text-yellow-300">{fmt(mineShown)}</span>
          </span>
          <span className="rounded-full border border-neon/40 bg-navy-800/70 px-4 py-2 text-sm">
            Peak: <span className="text-yellow-300">{fmt(Math.max(room.peak, shown))}</span>
          </span>
        </div>

        <div className="mt-5 w-full">
          <div className="mb-1 flex justify-between font-display text-xs text-slate-300">
            <span>PROGRESS</span>
            <span className="text-neon-soft">{pct >= 100 ? "100" : pct.toFixed(2)}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full border border-neon/40 bg-navy-900">
            <div
              className="h-full rounded-full bg-gradient-to-r from-neon-blue to-neon transition-all duration-300"
              style={{ width: `${pct}%`, boxShadow: "0 0 14px rgba(34,211,238,.8)" }}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
