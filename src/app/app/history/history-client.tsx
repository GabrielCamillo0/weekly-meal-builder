"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import { Button, Card, PageHeader } from "@/components/app/ui";
import { History, RotateCcw } from "lucide-react";

type Entry = {
  id: string;
  label: string;
  estimatedCost: number;
  dinners: number;
  createdAt: string;
};

export function HistoryClient({ entries }: { entries: Entry[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function repeat(historyId: string) {
    setLoadingId(historyId);
    setError("");
    try {
      const res = await fetch("/api/week/repeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ historyId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to repeat");
      router.push("/app");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="History"
        description="Past weeks you can rebuild in one click."
      />
      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}

      {!entries.length ? (
        <Card className="py-10 text-center text-sm text-zinc-400">
          <History className="mx-auto mb-3 h-6 w-6 text-zinc-600" />
          No history yet — build your first week.
        </Card>
      ) : (
        <ul className="space-y-3">
          {entries.map((entry) => (
            <Card
              key={entry.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-zinc-100">{entry.label}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {new Date(entry.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                  {" · "}
                  {entry.dinners} dinners · {formatCurrency(entry.estimatedCost)}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                disabled={loadingId !== null}
                onClick={() => repeat(entry.id)}
              >
                <RotateCcw className="h-4 w-4" />
                {loadingId === entry.id ? "Repeating…" : "Repeat Week"}
              </Button>
            </Card>
          ))}
        </ul>
      )}
    </div>
  );
}
