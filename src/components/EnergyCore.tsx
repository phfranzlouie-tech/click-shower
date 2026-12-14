"use client";

import { useState } from "react";

type Props = {
  label?: string;
  onTap?: () => void;
  disabled?: boolean;
  popText?: string;
};

export default function EnergyCore({
  label = "REACTOR CORE",
  onTap,
  disabled = false,
  popText,
}: Props) {
  const [ripples, setRipples] = useState<number[]>([]);
  const [pops, setPops] = useState<{ id: number; x: number }[]>([]);

  function handleClick() {
    if (disabled) return;
    const id = Date.now() + Math.random();
    setRipples((r) => [...r, id]);
    setTimeout(() => setRipples((r) => r.filter((x) => x !== id)), 700);
    if (popText) {
      const x = Math.round(Math.random() * 60 - 30);
      setPops((p) => [...p.slice(-6), { id, x }]);
      setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 800);
    }
    onTap?.();
  }

  return (
    <div className="relative mx-auto aspect-square w-[min(80vw,340px)]">
      <div className="absolute inset-0 animate-spinSlow rounded-full border border-dashed border-neon/40" />
      <div className="absolute inset-3 animate-spinRev rounded-full border border-neon-blue/40" />
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        aria-label="Energy core"
        className={`absolute inset-7 flex select-none items-center justify-center overflow-hidden rounded-full border-2 border-neon bg-[radial-gradient(circle,#1d4ed8_0%,#0a1535_70%)] transition active:scale-95 ${
          disabled ? "opacity-40" : "animate-pulseCore"
        }`}
        style={{ touchAction: "manipulation" }}
      >
        {ripples.map((id) => (
          <span key={id} className="absolute inset-0 animate-ripple rounded-full border-4 border-neon-soft" />
        ))}
        <span className="font-display text-xs uppercase tracking-[0.35em] text-neon-soft">
          {label}
        </span>
      </button>
      {pops.map((p) => (
        <span
          key={p.id}
          className="pointer-events-none absolute left-1/2 top-1/3 font-display text-2xl text-neon-soft glow-text"
          style={{
            transform: `translateX(${p.x}px)`,
            animation: "popUp .8s ease-out forwards",
          }}
        >
          {popText}
        </span>
      ))}
      <style>{`@keyframes popUp{0%{opacity:1;margin-top:0}100%{opacity:0;margin-top:-90px}}`}</style>
    </div>
  );
}
