"use client";

import { useMemo, useState } from "react";
import { leftoverRescue } from "@/lib/engine";
import { Button, Card, Badge } from "@/components/app/ui";
import { Clock, Plus, X } from "lucide-react";

const SUGGESTIONS = [
  "chicken breast",
  "ground beef",
  "eggs",
  "rice",
  "pasta",
  "tortillas",
  "onion",
  "garlic",
  "bell peppers",
  "cheese",
  "beans",
  "salsa",
  "bread",
  "potatoes",
  "spinach",
  "tomatoes",
];

export function LeftoverRescuePanel({
  title = "Leftover Rescue",
  description = "Check what you have — get dinner ideas in under 15 minutes.",
}: {
  title?: string;
  description?: string;
}) {
  const [have, setHave] = useState<string[]>([]);
  const [custom, setCustom] = useState("");

  const results = useMemo(() => leftoverRescue(have, 15), [have]);

  function toggle(item: string) {
    setHave((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  function addCustom() {
    const name = custom.trim().toLowerCase();
    if (!name) return;
    if (!have.includes(name)) setHave((p) => [...p, name]);
    setCustom("");
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-50">{title}</h2>
      <p className="mt-1 text-sm text-zinc-400">{description}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => {
          const on = have.includes(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                on
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                  : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {s}
            </button>
          );
        })}
        {have
          .filter((h) => !SUGGESTIONS.includes(h))
          .map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => toggle(h)}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/40"
            >
              {h}
              <X className="h-3 w-3" />
            </button>
          ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addCustom()}
          placeholder="Add something you have…"
          className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-emerald-500/50"
        />
        <Button type="button" variant="secondary" onClick={addCustom}>
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>

      <div className="mt-6 space-y-3">
        {have.length < 2 ? (
          <p className="text-sm text-zinc-500">
            Select at least 2 ingredients to see suggestions.
          </p>
        ) : results.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No strong matches — try adding a protein or carb.
          </p>
        ) : (
          results.map(({ recipe, uses, need, minutes }) => (
            <div
              key={recipe.id}
              className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-medium text-zinc-100">{recipe.name}</h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                    <Clock className="h-3.5 w-3.5" />
                    {minutes} min
                  </div>
                </div>
                <Badge className="bg-emerald-500/15 text-emerald-400">
                  uses {uses.length}
                </Badge>
              </div>
              <p className="mt-2 text-xs text-zinc-400">
                <span className="text-emerald-400">Have:</span> {uses.join(", ")}
              </p>
              {need.length ? (
                <p className="mt-1 text-xs text-zinc-500">
                  Need: {need.slice(0, 4).join(", ")}
                  {need.length > 4 ? "…" : ""}
                </p>
              ) : null}
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
