"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { GroceryItem } from "@/lib/types";
import { STORES } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Card, PageHeader } from "@/components/app/ui";
import { CheckCircle2, Circle } from "lucide-react";

export function GroceryClient({
  items,
  checked: initialChecked,
  store: initialStore,
  budget,
}: {
  items: GroceryItem[];
  checked: string[];
  store: string;
  budget: number;
}) {
  const router = useRouter();
  const [checked, setChecked] = useState<string[]>(initialChecked);
  const [store, setStore] = useState(initialStore);
  const [busy, setBusy] = useState(false);

  const buyItems = useMemo(
    () => items.filter((i) => !i.fromPantry),
    [items]
  );

  const byCategory = useMemo(() => {
    const map = new Map<string, GroceryItem[]>();
    for (const item of buyItems) {
      const cat = item.category || "other";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(item);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [buyItems]);

  const cartTotal = buyItems.reduce((s, i) => s + i.estimatedCost, 0);
  const done = buyItems.filter((i) => checked.includes(i.name)).length;

  async function toggle(name: string) {
    const nextChecked = !checked.includes(name);
    setChecked((prev) =>
      nextChecked ? [...prev, name] : prev.filter((n) => n !== name)
    );
    setBusy(true);
    try {
      await fetch("/api/week/grocery-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, checked: nextChecked }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function changeStore(next: string) {
    setStore(next);
    await fetch("/api/week/grocery-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", checked: false, store: next }),
    });
    router.refresh();
  }

  if (!buyItems.length) {
    return (
      <div>
        <PageHeader title="Grocery" description="Shopping list for this week." />
        <Card className="py-10 text-center text-sm text-zinc-400">
          No grocery list yet. Build a week first.
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Grocery"
        description="Shopping mode — check things off as you go."
        actions={
          <select
            value={store}
            onChange={(e) => changeStore(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none"
          >
            {STORES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs text-zinc-500">Progress</p>
          <p className="mt-1 text-xl font-semibold">
            {done}/{buyItems.length}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{
                width: `${buyItems.length ? (done / buyItems.length) * 100 : 0}%`,
              }}
            />
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-zinc-500">Estimated cart</p>
          <p className="mt-1 text-xl font-semibold text-emerald-400">
            {formatCurrency(cartTotal)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-zinc-500">Vs budget</p>
          <p
            className={`mt-1 text-xl font-semibold ${
              cartTotal <= budget ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            {formatCurrency(budget - cartTotal)}
            <span className="ml-1 text-xs font-normal text-zinc-500">
              {cartTotal <= budget ? "under" : "over"}
            </span>
          </p>
        </Card>
      </div>

      <div className="space-y-6">
        {byCategory.map(([category, list]) => (
          <Card key={category}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
              {category}
            </h2>
            <ul className="space-y-1">
              {list.map((item) => {
                const on = checked.includes(item.name);
                return (
                  <li key={item.name}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggle(item.name)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-zinc-800/60"
                    >
                      {on ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 shrink-0 text-zinc-600" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm ${
                            on ? "text-zinc-500 line-through" : "text-zinc-100"
                          }`}
                        >
                          {item.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {item.quantity} {item.unit}
                          {item.usedInMeals.length
                            ? ` · ${item.usedInMeals.join(", ")}`
                            : ""}
                        </p>
                      </div>
                      <span className="text-sm text-zinc-400">
                        {formatCurrency(item.estimatedCost)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
