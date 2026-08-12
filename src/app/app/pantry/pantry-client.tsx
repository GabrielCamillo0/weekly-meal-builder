"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PANTRY_CATEGORIES } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Button, Card, PageHeader } from "@/components/app/ui";
import { Plus, Trash2 } from "lucide-react";

type Item = { id?: string; name: string; category: string };

export function PantryClient({
  initialItems,
  pantrySavingsEstimate,
}: {
  initialItems: Item[];
  pantrySavingsEstimate: number;
}) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>(initialItems);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(PANTRY_CATEGORIES[0]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const byCategory = useMemo(() => {
    const map = new Map<string, Item[]>();
    for (const cat of PANTRY_CATEGORIES) map.set(cat, []);
    for (const item of items) {
      const cat = map.has(item.category) ? item.category : "Other";
      map.get(cat)!.push(item);
    }
    return [...map.entries()].filter(([, list]) => list.length > 0);
  }, [items]);

  function addItem() {
    const n = name.trim();
    if (!n) return;
    if (items.some((i) => i.name.toLowerCase() === n.toLowerCase())) {
      setMsg("Already in pantry");
      return;
    }
    setItems((prev) => [...prev, { name: n, category }]);
    setName("");
    setMsg("");
  }

  function removeItem(itemName: string) {
    setItems((prev) => prev.filter((i) => i.name !== itemName));
  }

  async function save() {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/pantry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ name: i.name, category: i.category })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setItems(
        (data.items as { id: string; name: string; category: string }[]).map(
          (i) => ({ id: i.id, name: i.name, category: i.category })
        )
      );
      setMsg("Saved");
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Pantry"
        description="Track what you already have to cut the grocery bill."
        actions={
          <Button type="button" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save pantry"}
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-xs text-zinc-500">Items on hand</p>
          <p className="mt-1 text-2xl font-semibold">{items.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-zinc-500">Estimated avoided purchase</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-400">
            {formatCurrency(pantrySavingsEstimate || items.length * 1.5)}
          </p>
        </Card>
      </div>

      <Card className="mb-6">
        <p className="mb-3 text-sm font-medium text-zinc-300">Add item</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addItem()}
            placeholder="e.g. rice"
            className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm outline-none focus:border-emerald-500/50"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm outline-none"
          >
            {PANTRY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <Button type="button" variant="secondary" onClick={addItem}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
        {msg ? <p className="mt-2 text-xs text-zinc-400">{msg}</p> : null}
      </Card>

      <div className="space-y-4">
        {byCategory.length === 0 ? (
          <Card className="py-10 text-center text-sm text-zinc-400">
            Pantry is empty — add staples you already own.
          </Card>
        ) : (
          byCategory.map(([cat, list]) => (
            <Card key={cat}>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
                {cat}
              </h2>
              <ul className="space-y-1">
                {list.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between rounded-xl px-2 py-2 hover:bg-zinc-800/50"
                  >
                    <span className="text-sm text-zinc-100">{item.name}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.name)}
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
