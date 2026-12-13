"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LeaveButton({ roomId }: { roomId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function leave() {
    if (!window.confirm("Leave this room?")) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.rpc("leave_room", { p_room_id: roomId });
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <button type="button" onClick={leave} disabled={busy} className="neon-btn !border-red-400 !text-red-300 disabled:opacity-50">
      {busy ? "Leaving..." : "Leave room"}
    </button>
  );
}
