"use client";

import { useState } from "react";

// Phase 1: visual only. Real shared clicking arrives in Phase 4.
export default function EnergyCore({ label = "REACTOR CORE" }: { label?: string }) {
  const [ripples, setRipples] = useState<number[]>([]);

  function handleClick() {
    const id = Date.now() + Math.random();
    setRipples((r) => [...r, id]);
    setTimeout(() => setRipples((r) => r.filter((x) => x !== id)), 700);
  }

  return (
    <div className="relative mx-auto aspect-square w-[min(80vw,340px)]">
      <div className="absolute inset-0 animate-spinSlow rounded-full border border-dashed border-neon/40" />
      <div className="absolute inset-3 animate-spinRev rounded-full border border-neon-blue/40" />
      <button
        type="button"
        onClick={handleClick}
        aria-label="Energy core"
        className="absolute inset-7 flex animate-pulseCore select-none items-center justify-center overflow-hidden rounded-full border-2 border-neon bg-[radial-gradient(circle,#1d4ed8_0%,#0a1535_70%)] transition active:scale-95"
      >
        {ripples.map((id) => (
          <span key={id} className="absolute inset-0 animate-ripple rounded-full border-4 border-neon-soft" />
        ))}
        <span className="font-display text-xs uppercase tracking-[0.35em] text-neon-soft">
          {label}
        </span>
      </button>
    </div>
  );
}
