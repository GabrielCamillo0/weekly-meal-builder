"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { WEEK_TYPES, PANTRY_CATEGORIES, STORES } from "@/lib/types";
import { Button, Card } from "@/components/app/ui";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

const COMMON_PANTRY: { name: string; category: (typeof PANTRY_CATEGORIES)[number] }[] = [
  { name: "rice", category: "Grains" },
  { name: "pasta", category: "Pasta" },
  { name: "tortillas", category: "Grains" },
  { name: "bread", category: "Grains" },
  { name: "oats", category: "Grains" },
  { name: "chicken breast", category: "Protein" },
  { name: "ground beef", category: "Protein" },
  { name: "eggs", category: "Protein" },
  { name: "beans", category: "Cans" },
  { name: "tuna", category: "Cans" },
  { name: "onion", category: "Vegetables" },
  { name: "garlic", category: "Vegetables" },
  { name: "bell peppers", category: "Vegetables" },
  { name: "carrots", category: "Vegetables" },
  { name: "potatoes", category: "Vegetables" },
  { name: "spinach", category: "Vegetables" },
  { name: "canned tomatoes", category: "Cans" },
  { name: "broth", category: "Cans" },
  { name: "salsa", category: "Sauces" },
  { name: "soy sauce", category: "Sauces" },
  { name: "hot sauce", category: "Sauces" },
  { name: "olive oil", category: "Other" },
  { name: "cumin", category: "Spices" },
  { name: "chili powder", category: "Spices" },
  { name: "paprika", category: "Spices" },
  { name: "frozen veggies", category: "Frozen" },
  { name: "frozen chicken", category: "Frozen" },
  { name: "cheese", category: "Other" },
  { name: "butter", category: "Other" },
  { name: "milk", category: "Other" },
];

const STEPS = [
  "People",
  "Dinners",
  "Budget",
  "Cook time",
  "Leftovers",
  "Pantry",
  "Week type",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [householdSize, setHouseholdSize] = useState(4);
  const [dinnersPerWeek, setDinnersPerWeek] = useState(5);
  const [weeklyBudget, setWeeklyBudget] = useState(120);
  const [maxCookMinutes, setMaxCookMinutes] = useState(30);
  const [leftoverNight, setLeftoverNight] = useState(true);
  const [pantry, setPantry] = useState<string[]>([]);
  const [weekType, setWeekType] = useState("normal");
  const [preferredStore, setPreferredStore] = useState("Walmart");

  function togglePantry(name: string) {
    setPantry((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  }

  async function finish() {
    setLoading(true);
    setError("");
    try {
      const pantryItems = pantry.map((name) => {
        const found = COMMON_PANTRY.find((p) => p.name === name);
        return { name, category: found?.category || "Other" };
      });

      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          householdSize,
          weeklyBudget,
          dinnersPerWeek,
          maxCookMinutes,
          weekType,
          preferredStore,
          avoidFoods: [],
          pantry: pantryItems,
          leftoverNight,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      router.push("/app");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl py-4">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
          Setup · Step {step + 1} of {STEPS.length}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-zinc-50">
          {STEPS[step]}
        </h1>
        <div className="mt-4 flex gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i <= step ? "bg-emerald-500" : "bg-zinc-800"
              }`}
            />
          ))}
        </div>
      </div>

      <Card>
        {step === 0 && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">How many people are you feeding?</p>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setHouseholdSize(n)}
                  className={`h-12 w-12 rounded-xl text-sm font-semibold ${
                    householdSize === n
                      ? "bg-emerald-500 text-zinc-950"
                      : "bg-zinc-800 text-zinc-300"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">How many dinners this week?</p>
            <div className="flex flex-wrap gap-2">
              {[3, 4, 5, 6, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDinnersPerWeek(n)}
                  className={`h-12 w-12 rounded-xl text-sm font-semibold ${
                    dinnersPerWeek === n
                      ? "bg-emerald-500 text-zinc-950"
                      : "bg-zinc-800 text-zinc-300"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">Weekly grocery budget for dinners</p>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-semibold text-emerald-400">$</span>
              <input
                type="number"
                min={40}
                max={400}
                value={weeklyBudget}
                onChange={(e) => setWeeklyBudget(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-2xl font-semibold outline-none focus:border-emerald-500/50"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {[75, 100, 120, 150, 200].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setWeeklyBudget(n)}
                  className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300"
                >
                  ${n}
                </button>
              ))}
            </div>
            <label className="block text-sm text-zinc-400">
              Preferred store
              <select
                value={preferredStore}
                onChange={(e) => setPreferredStore(e.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 outline-none"
              >
                {STORES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">Max cook time on a weeknight</p>
            <div className="flex flex-wrap gap-2">
              {[15, 20, 25, 30, 45].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMaxCookMinutes(n)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                    maxCookMinutes === n
                      ? "bg-emerald-500 text-zinc-950"
                      : "bg-zinc-800 text-zinc-300"
                  }`}
                >
                  {n} min
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">
              Include a leftover night to cut cooking and cost?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLeftoverNight(true)}
                className={`rounded-xl p-4 text-left ${
                  leftoverNight
                    ? "bg-emerald-500/15 ring-1 ring-emerald-500/40"
                    : "bg-zinc-800"
                }`}
              >
                <p className="font-medium">Yes</p>
                <p className="mt-1 text-xs text-zinc-400">Smarter & cheaper</p>
              </button>
              <button
                type="button"
                onClick={() => setLeftoverNight(false)}
                className={`rounded-xl p-4 text-left ${
                  !leftoverNight
                    ? "bg-emerald-500/15 ring-1 ring-emerald-500/40"
                    : "bg-zinc-800"
                }`}
              >
                <p className="font-medium">No</p>
                <p className="mt-1 text-xs text-zinc-400">Fresh every night</p>
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">
              What do you already have? ({pantry.length} selected)
            </p>
            {PANTRY_CATEGORIES.map((cat) => {
              const items = COMMON_PANTRY.filter((p) => p.category === cat);
              if (!items.length) return null;
              return (
                <div key={cat}>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {cat}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => {
                      const on = pantry.includes(item.name);
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => togglePantry(item.name)}
                          className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                            on
                              ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-3">
            <p className="text-sm text-zinc-400">What kind of week is it?</p>
            {WEEK_TYPES.map((wt) => (
              <button
                key={wt.id}
                type="button"
                onClick={() => setWeekType(wt.id)}
                className={`w-full rounded-xl p-4 text-left ${
                  weekType === wt.id
                    ? "bg-emerald-500/15 ring-1 ring-emerald-500/40"
                    : "bg-zinc-800"
                }`}
              >
                <p className="font-medium">{wt.label}</p>
                <p className="mt-1 text-xs text-zinc-400">{wt.description}</p>
              </button>
            ))}
          </div>
        )}

        {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}

        <div className="mt-6 flex justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            disabled={step === 0 || loading}
            onClick={() => setStep((s) => s - 1)}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={() => setStep((s) => s + 1)}>
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" onClick={finish} disabled={loading}>
              <Sparkles className="h-4 w-4" />
              {loading ? "Building…" : "Build My Week"}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
