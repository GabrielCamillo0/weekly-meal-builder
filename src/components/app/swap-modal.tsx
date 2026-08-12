"use client";

import { useState } from "react";
import type { SwapPreference } from "@/lib/types";
import { Button } from "@/components/app/ui";
import { X } from "lucide-react";

const OPTIONS: { id: SwapPreference; label: string; hint: string }[] = [
  {
    id: "similar_ingredients",
    label: "Similar ingredients",
    hint: "Reuse what's already on your list",
  },
  {
    id: "similar_price",
    label: "Similar price",
    hint: "Keep the budget roughly the same",
  },
  {
    id: "similar_time",
    label: "Similar time",
    hint: "Same cook-time ballpark",
  },
  {
    id: "surprise",
    label: "Surprise me",
    hint: "Anything different that fits",
  },
];

export function SwapModal({
  day,
  mealName,
  open,
  onClose,
  onSwap,
}: {
  day: string;
  mealName: string;
  open: boolean;
  onClose: () => void;
  onSwap: (preference: SwapPreference) => Promise<void>;
}) {
  const [loading, setLoading] = useState<SwapPreference | null>(null);

  if (!open) return null;

  async function handle(pref: SwapPreference) {
    setLoading(pref);
    try {
      await onSwap(pref);
      onClose();
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-zinc-50">Swap {day}</h2>
            <p className="mt-1 text-sm text-zinc-400">Replace {mealName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {OPTIONS.map((opt) => (
            <Button
              key={opt.id}
              type="button"
              variant="secondary"
              className="w-full flex-col items-start h-auto py-3"
              disabled={loading !== null}
              onClick={() => handle(opt.id)}
            >
              <span className="font-medium">
                {loading === opt.id ? "Swapping…" : opt.label}
              </span>
              <span className="text-xs font-normal text-zinc-400">{opt.hint}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
