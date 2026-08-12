import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { HistoryClient } from "./history-client";

export default async function HistoryPage() {
  const user = await requireUser();
  const entries = await prisma.history.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <HistoryClient
      entries={entries.map((e) => ({
        id: e.id,
        label: e.label,
        estimatedCost: e.estimatedCost,
        dinners: e.dinners,
        createdAt: e.createdAt.toISOString(),
      }))}
    />
  );
}
