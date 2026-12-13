import Link from "next/link";
import { Zap, Users, ShieldCheck, SlidersHorizontal } from "lucide-react";
import EnergyCore from "@/components/EnergyCore";

const features = [
  { icon: Users, title: "Live rooms", text: "Invite friends with a room number and password." },
  { icon: SlidersHorizontal, title: "Custom buttons", text: "Create your own + and - action buttons." },
  { icon: ShieldCheck, title: "Moderators", text: "Give helpers exactly the powers you choose." },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 pb-10">
      <header className="flex items-center justify-between py-5">
        <span className="flex items-center gap-2 font-display tracking-widest text-neon-soft">
          <Zap className="h-5 w-5" /> CLICK SHOWER
        </span>
        <nav className="flex gap-2">
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm uppercase tracking-wider text-slate-200 hover:text-neon-soft">Login</Link>
          <Link href="/register" className="neon-btn !px-4 !py-2">Register</Link>
        </nav>
      </header>

      <section className="flex flex-col items-center text-center">
        <p className="font-display text-xs uppercase tracking-[0.4em] text-slate-300">Click Shower</p>
        <p className="mt-6 font-display text-sm uppercase tracking-[0.3em] text-neon-soft">Charge Output</p>
        <h1 className="font-display text-6xl font-bold text-white glow-text sm:text-8xl">122,091</h1>
        <p className="mt-2 font-display text-xs text-slate-300 sm:text-sm">
          TARGET: <span className="text-neon-soft">5,000,000</span> | REMAINING: <span className="text-neon-soft">4,877,909</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">Sample numbers for the design preview</p>

        <div className="my-8 w-full"><EnergyCore /></div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/register" className="neon-btn">Create a room</Link>
          <Link href="/login" className="neon-btn !border-neon-blue !text-white">Join a room</Link>
        </div>
      </section>

      <section className="mt-14 grid gap-4 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="neon-card p-5">
            <Icon className="h-6 w-6 text-neon" />
            <h2 className="mt-3 font-display text-sm uppercase tracking-widest text-white">{title}</h2>
            <p className="mt-1 text-slate-300">{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
