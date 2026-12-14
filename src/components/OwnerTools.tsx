"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = { roomId: string; goal: number; click: number; enabled: boolean };

const toNum = (v: string) => Number(v.replace(/,/g, "").trim());

export default function OwnerTools({ roomId, goal, click, enabled }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [goalText, setGoalText] = useState(goal.toLocaleString("en-US"));
  const [clickText, setClickText] = useState(String(click));
  const [on, setOn] = useState(enabled);
  const [pw, setPw] = useState<string | null | undefined>(undefined);
  const [newPw, setNewPw] = useState("");
  const [note, setNote] = useState("");

  async function save() {
    const g = toNum(goalText);
    const c = toNum(clickText);
    if (!Number.isInteger(g) || !Number.isInteger(c)) return setNote("Use whole numbers.");
    const supabase = createClient();
    const { data, error } = await supabase.rpc("update_room_settings", {
      p_room_id: roomId,
      p_goal: g,
      p_click: c,
      p_enabled: on,
    });
    if (error || !data?.ok) return setNote(data?.error ?? "Could not save.");
    setNote("Saved.");
    router.refresh();
  }

  async function showPw() {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("get_room_password", { p_room_id: roomId });
    if (error || !data?.ok) return setNote(data?.error ?? "Could not load the password.");
    setPw(data.password ?? null);
  }

  async function changePw() {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("set_room_password", {
      p_room_id: roomId,
      p_new: newPw,
    });
    if (error || !data?.ok) return setNote(data?.error ?? "Could not change the password.");
    setPw(newPw);
    setNewPw("");
    setNote("Password updated.");
  }

  return (
    <div className="mt-8">
      <button type="button" onClick={() => setOpen(!open)} className="neon-btn w-full">
        {open ? "Hide owner panel" : "Owner panel"}
      </button>

      {open && (
        <div className="neon-card mt-3 space-y-4 p-4 text-left">
          <div>
            <p className="font-display text-xs uppercase tracking-widest text-neon-soft">Room password</p>
            {pw === undefined ? (
              <button type="button" onClick={showPw} className="neon-btn mt-2">Show password</button>
            ) : pw === null ? (
              <p className="mt-2 text-slate-300">Not saved yet. Set a new password below to see it here later.</p>
            ) : (
              <p className="mt-2 break-all font-display text-xl text-white">{pw}</p>
            )}
            <input
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="New password (4+ characters)"
              className="neon-input mt-3"
            />
            <button type="button" onClick={changePw} className="neon-btn mt-2">Set new password</button>
          </div>

          <div className="space-y-3 border-t border-neon/20 pt-4">
            <p className="font-display text-xs uppercase tracking-widest text-neon-soft">Settings</p>
            <label className="block">
              <span className="text-sm text-slate-300">Target goal</span>
              <input
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
                inputMode="numeric"
                className="neon-input mt-1"
              />
            </label>
            <label className="block">
              <span className="text-sm text-slate-300">Default click amount</span>
              <input
                value={clickText}
                onChange={(e) => setClickText(e.target.value)}
                inputMode="numeric"
                className="neon-input mt-1"
              />
            </label>
            <label className="flex items-center gap-3 text-slate-200">
              <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="h-5 w-5" />
              Normal clicking enabled
            </label>
            <button type="button" onClick={save} className="neon-btn w-full">Save settings</button>
          </div>

          {note && <p className="text-center text-sm text-amber-300">{note}</p>}
        </div>
      )}
    </div>
  );
}
