"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/app/ui";
import { Gauge, Zap } from "lucide-react";

export function WeekActions() {
  const router = useRouter();
  const [loading, setLoading] = useState<"cheaper" | "faster" | null>(null);

  async function run(kind: "cheaper" | "faster") {
    setLoading(kind);
    try {
      const res = await fetch(`/api/week/${kind}`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed");
      }
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        disabled={loading !== null}
        onClick={() => run("cheaper")}
      >
        <Gauge className="h-4 w-4" />
        {loading === "cheaper" ? "Optimizing…" : "Make It Cheaper"}
      </Button>
      <Button
        type="button"
        variant="secondary"
        disabled={loading !== null}
        onClick={() => run("faster")}
      >
        <Zap className="h-4 w-4" />
        {loading === "faster" ? "Optimizing…" : "Make It Faster"}
      </Button>
    </>
  );
}
