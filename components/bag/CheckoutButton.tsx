"use client";

import { useState } from "react";
import { useBag } from "@/lib/bag";

export function CheckoutButton({ className = "" }: { className?: string }) {
  const lines = useBag((s) => s.lines);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Checkout is unavailable.");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout is unavailable.");
      setPending(false);
    }
  }

  return (
    <div className={className}>
      <button type="button" className="btn btn-primary w-full" onClick={go} disabled={pending || lines.length === 0} aria-busy={pending}>
        {pending ? "Opening checkout…" : "Checkout"}
      </button>
      <p role="alert" className="mt-3 min-h-5 text-small text-error">{error}</p>
    </div>
  );
}
