"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function SuccessInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const sessionId = params.get("session_id");
    if (!sessionId) {
      setError("Missing checkout session.");
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`/api/verify?session_id=${encodeURIComponent(sessionId)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Verification failed");
        if (cancelled) return;
        router.replace(data.onboardingDone ? "/app" : "/app/onboarding");
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Verification failed");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [params, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 text-center">
      {error ? (
        <>
          <h1 className="text-xl font-semibold text-zinc-50">Almost there</h1>
          <p className="mt-2 max-w-md text-sm text-red-400">{error}</p>
          <a
            href="/restore"
            className="mt-6 text-sm text-emerald-400 hover:underline"
          >
            Restore access with your email
          </a>
        </>
      ) : (
        <>
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          <h1 className="mt-4 text-xl font-semibold text-zinc-50">
            Unlocking your meal plan…
          </h1>
          <p className="mt-2 text-sm text-zinc-400">Confirming payment and setting up access.</p>
        </>
      )}
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-950">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      }
    >
      <SuccessInner />
    </Suspense>
  );
}
