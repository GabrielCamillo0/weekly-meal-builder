"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function CheckoutButton({
  className,
  children = "Get Lifetime Access — $9.99",
  email,
}: {
  className?: string;
  children?: React.ReactNode;
  email?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        // Fallback for local demo when Stripe keys aren't set
        if (data.error?.includes("STRIPE_SECRET_KEY") || data.error?.includes("configured")) {
          const unlock = await fetch("/api/dev-unlock", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email || "demo@weeklymealbuilder.com" }),
          });
          const unlockData = await unlock.json();
          if (unlock.ok) {
            window.location.href = unlockData.onboardingDone ? "/app" : "/app/onboarding";
            return;
          }
        }
        throw new Error(data.error || "Checkout failed");
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className={cn(
          "inline-flex items-center justify-center rounded-xl bg-emerald-500 px-6 py-3 text-base font-semibold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:opacity-60",
          className
        )}
      >
        {loading ? "Redirecting…" : children}
      </button>
      {error && <p className="max-w-sm text-center text-sm text-red-400">{error}</p>}
    </div>
  );
}
