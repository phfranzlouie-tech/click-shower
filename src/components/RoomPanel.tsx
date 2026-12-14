"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Btn = { id: string; name: string; amount: number; created_by: string };
type Props = {
  roomId: string;
  role: string;
  userId: string;
  goal: number;
  click: number;
  enabled: boolean;
};

const toNum = (v: string) => Number(v.replace(/,/g, "").trim());
const fmt = (n: number) => Math.abs(n).toLocaleString("en-US");

export default function RoomPanel({ roomId, role, userId, goal, click, enabled }: Props) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const isOwner = role === "owner";

  const [buttons, setButtons] = useState<Btn[]>([]);
  const [note, setNote] = useState("");

  const [showSettings, setShowSettings] = useState(false);
  const [goalText, setGoalText] = useState(goal.toLocaleString("en-US"));
  const [clickText, setClickText] = useState(String(click));
  const [on, setOn] = useState(enabled);

  const [showAdd, setShowAdd] = useState(false);
  const [bName, setBName] = useState("");
  const [bDeduct, setBDeduct] = useState(false);
  const [bAmount, setBAmount] = useState("");

  const [pw, setPw] = useState<string | null | undefined>(undefined);
  const [newPw, setNewPw] = useState("");
  const [showPwBox, setShowPwBox] = useState(false);

  const [confirmText, setConfirmText] = useState("");

  function flash(t: string) {
    setNote(t);
    setTimeout(() => setNote(""), 3000);
  }

  const loadButtons = useCallback(async () => {
    const { data } = await supabase
      .from("room_buttons")
      .select("id, name, amount, created_by")
      .eq("room_id", roomId)
      .order("created_at", { ascending: true });
    if (data) setButtons(data.map((b) => ({ ...b, amount: Number(b.amount) })));
  }, [supabase, roomId]);

  useEffect(() => {
    loadButtons();
    const t = setInterval(loadButtons, 5000);
    return () => clearInterval(t);
  }, [loadButtons]);

  async function press(id: string) {
    const { data, error } = await supabase.rpc("press_button", { p_button_id: id });
    if (error || !data?.ok) flash(data?.error ?? "Connection problem. Try again.");
  }

  async function saveSettings() {
    const g = toNum(goalText);
    const c = toNum(clickText);
    if (!Number.isInteger(g) || !Number.isInteger(c)) return flash("Use whole numbers.");
    const { data, error } = await supabase.rpc("update_room_settings", {
      p_room_id: roomId, p_goal: g, p_click: c, p_enabled: on,
    });
    if (error || !data?.ok) return flash(data?.error ?? "Could not save.");
    flash("Settings saved.");
  }

  async function addButton() {
    const amt = toNum(bAmount);
    if (!Number.isInteger(amt)) return flash("Amount must be a whole number.");
    const { data, error } = await supabase.rpc("add_room_button", {
      p_room_id: roomId, p_name: bName, p_deduct: bDeduct, p_amount: amt,
    });
    if (error || !data?.ok) return flash(data?.error ?? "Could not add the button.");
    setBName(""); setBAmount(""); setBDeduct(false); setShowAdd(false);
    flash("Button added.");
    loadButtons();
  }

  async function removeButton(id: string) {
    const { data, error } = await supabase.rpc("delete_room_button", { p_button_id: id });
    if (error || !data?.ok) return flash(data?.error ?? "Could not delete.");
    loadButtons();
  }

  async function showPassword() {
    const { data, error } = await supabase.rpc("get_room_password", { p_room_id: roomId });
    if (error || !data?.ok) return flash(data?.error ?? "Could not load the password.");
    setPw(data.password ?? null);
  }

  async function changePassword() {
    const { data, error } = await supabase.rpc("set_room_password", { p_room_id: roomId, p_new: newPw });
    if (error || !data?.ok) return flash(data?.error ?? "Could not change the password.");
    setPw(newPw); setNewPw("");
    flash("Password updated.");
  }

  async function deleteRoom() {
    const { data, error } = await supabase.rpc("delete_room", { p_room_id: roomId });
    if (error || !data?.ok) return flash(data?.error ?? "Could not delete the room.");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-6">
      <div className="neon-card space-y-5 p-4 text-left">
        <div>
          <p className="font-display text-xs uppercase tracking-widest text-neon-soft">
            {isOwner ? "Owner panel" : "Member panel"}
          </p>
          {buttons.length === 0 ? (
            <p className="mt-2 text-slate-400">No custom buttons yet. Open Settings and tap Add.</p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3">
              {buttons.map((b) => {
                const neg = b.amount < 0;
                const canDelete = isOwner || b.created_by === userId;
                return (
                  <div key={b.id} className="relative">
                    <button
                      type="button"
                      onClick={() => press(b.id)}
                      className={`w-full rounded-xl border px-3 py-3 font-display text-sm uppercase tracking-wider transition active:scale-95 ${
                        neg
                          ? "border-red-400 bg-red-400/10 text-red-300"
                          : "border-emerald-300 bg-emerald-400/10 text-emerald-300"
                      }`}
                    >
                      <span className="block truncate">{b.name}</span>
                      <span className="block text-xs opacity-80">
                        {neg ? "-" : "+"}{fmt(b.amount)}
                      </span>
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => removeButton(b.id)}
                        aria-label={`Delete ${b.name}`}
                        className="absolute -right-2 -top-2 rounded-full border border-slate-500 bg-navy-900 p-1 text-slate-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {isOwner && (
          <div className="border-t border-neon/20 pt-4">
            <button type="button" onClick={() => setShowPwBox(!showPwBox)} className="neon-btn w-full">
              {showPwBox ? "Hide room password" : "Room password"}
            </button>
            {showPwBox && (
              <div className="mt-3">
                {pw === undefined ? (
                  <button type="button" onClick={showPassword} className="neon-btn">Show password</button>
                ) : pw === null ? (
                  <p className="text-slate-300">Not saved yet. Set a new password below to see it here later.</p>
                ) : (
                  <p className="break-all font-display text-xl text-white">{pw}</p>
                )}
                <input
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="New password (4+ characters)"
                  className="neon-input mt-3"
                />
                <button type="button" onClick={changePassword} className="neon-btn mt-2">Set new password</button>
              </div>
            )}
          </div>
        )}

        <div className="border-t border-neon/20 pt-4">
          <button type="button" onClick={() => setShowSettings(!showSettings)} className="neon-btn w-full">
            {showSettings ? "Hide settings" : "Settings"}
          </button>
          {showSettings && (
            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="text-sm text-slate-300">Target goal</span>
                <input value={goalText} onChange={(e) => setGoalText(e.target.value)} inputMode="numeric" className="neon-input mt-1" />
              </label>
              <label className="block">
                <span className="text-sm text-slate-300">Default click amount</span>
                <input value={clickText} onChange={(e) => setClickText(e.target.value)} inputMode="numeric" className="neon-input mt-1" />
              </label>
              <label className="flex items-center gap-3 text-slate-200">
                <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="h-5 w-5" />
                Normal clicking enabled
              </label>
              <button type="button" onClick={saveSettings} className="neon-btn w-full">Save settings</button>

              <button type="button" onClick={() => setShowAdd(!showAdd)} className="neon-btn w-full">
                <Plus className="h-4 w-4" /> Add button
              </button>
              {showAdd && (
                <div className="space-y-3 rounded-xl border border-neon/30 p-3">
                  <input value={bName} onChange={(e) => setBName(e.target.value)} placeholder="Name (example: Rose)" maxLength={20} className="neon-input" />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setBDeduct(false)} className={`flex-1 rounded-xl border px-3 py-2 ${!bDeduct ? "border-emerald-300 bg-emerald-400/20 text-emerald-200" : "border-slate-600 text-slate-400"}`}>
                      Addition
                    </button>
                    <button type="button" onClick={() => setBDeduct(true)} className={`flex-1 rounded-xl border px-3 py-2 ${bDeduct ? "border-red-400 bg-red-400/20 text-red-200" : "border-slate-600 text-slate-400"}`}>
                      Deduction
                    </button>
                  </div>
                  <input value={bAmount} onChange={(e) => setBAmount(e.target.value)} placeholder="Amount (example: 1000)" inputMode="numeric" className="neon-input" />
                  <button type="button" onClick={addButton} className="neon-btn w-full">Save button</button>
                </div>
              )}
            </div>
          )}
        </div>

        {isOwner && (
          <div className="border-t border-red-400/30 pt-4">
            <p className="font-display text-xs uppercase tracking-widest text-red-300">Danger zone</p>
            <p className="mt-1 text-sm text-slate-400">
              Deleting the room removes all its data for good. Type DELETE to confirm.
            </p>
            <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="DELETE" className="neon-input mt-2" />
            <button
              type="button"
              onClick={deleteRoom}
              disabled={confirmText !== "DELETE"}
              className="neon-btn mt-2 w-full !border-red-400 !text-red-300 disabled:opacity-40"
            >
              Delete room
            </button>
          </div>
        )}

        {note && <p className="text-center text-sm text-amber-300">{note}</p>}
      </div>
    </div>
  );
    }
