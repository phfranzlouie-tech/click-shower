import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RoomClicker from "@/components/RoomClicker";
import OwnerTools from "@/components/OwnerTools";
import LeaveButton from "@/components/LeaveButton";

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: room } = await supabase
    .from("rooms")
    .select("id, room_number, name, status, goal, counter, peak_counter, default_click, clicking_enabled")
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

  const { data: stats } = await supabase
    .from("room_stats")
    .select("added")
    .eq("room_id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <>
      <RoomClicker
        roomId={room.id}
        roomNumber={room.room_number}
        name={room.name}
        initial={{
          counter: Number(room.counter),
          goal: Number(room.goal),
          peak: Number(room.peak_counter),
          click: Number(room.default_click),
          enabled: room.clicking_enabled,
          status: room.status,
        }}
        initialMine={Number(stats?.added ?? 0)}
      />
      <div className="mx-auto max-w-xl px-4 pb-12">
        {role === "owner" ? (
          <OwnerTools
            roomId={room.id}
            goal={Number(room.goal)}
            click={Number(room.default_click)}
            enabled={room.clicking_enabled}
          />
        ) : (
          <div className="mt-6 flex justify-center">
            <LeaveButton roomId={room.id} />
          </div>
        )}
      </div>
    </>
  );
}
