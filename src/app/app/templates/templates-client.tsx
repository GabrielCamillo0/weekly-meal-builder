"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getTemplates } from "@/lib/engine";
import type { BuildWeekInput } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Button, Card, PageHeader } from "@/components/app/ui";
import { LayoutTemplate, Loader2 } from "lucide-react";

const TEMPLATES = getTemplates();

export function TemplatesClient({
  defaults,
}: {
  defaults: {
    people: number;
    dinners: number;
    budget: number;
    maxCookMinutes: number;
    pantry: string[];
  };
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function apply(templateId: string, partial: Partial<BuildWeekInput>) {
    setLoadingId(templateId);
    setError("");
    try {
      const body: BuildWeekInput = {
        people: partial.people ?? defaults.people,
        dinners: partial.dinners ?? defaults.dinners,
        budget: partial.budget ?? defaults.budget,
        maxCookMinutes: partial.maxCookMinutes ?? defaults.maxCookMinutes,
        weekType: partial.weekType ?? "normal",
        mode: partial.mode ?? "budget_first",
        pantry: defaults.pantry,
        avoid: partial.avoid ?? [],
        leftoverNight: partial.leftoverNight ?? true,
      };

      const res = await fetch("/api/week/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to apply template");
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
        title="Templates"
        description="One-tap week setups for common situations."
      />
      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((t) => (
          <Card key={t.id} className="flex flex-col">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <LayoutTemplate className="h-4 w-4" />
            </div>
            <h2 className="font-semibold text-zinc-50">{t.name}</h2>
            <p className="mt-1 flex-1 text-sm text-zinc-400">{t.description}</p>
            <p className="mt-3 text-xs text-zinc-500">
              {t.input.people ?? defaults.people} people ·{" "}
              {t.input.dinners ?? defaults.dinners} dinners ·{" "}
              {formatCurrency(t.input.budget ?? defaults.budget)}
            </p>
            <Button
              type="button"
              className="mt-4 w-full"
              disabled={loadingId !== null}
              onClick={() => apply(t.id, t.input)}
            >
              {loadingId === t.id ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building…
                </>
              ) : (
                "Apply template"
              )}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
