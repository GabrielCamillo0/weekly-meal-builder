import { redirect } from "next/navigation";
import { getAccessFromCookies } from "./auth";
import { prisma } from "./db";

export async function requireUser() {
  const access = await getAccessFromCookies();
  if (!access) redirect("/restore");
  const user = await prisma.user.findUnique({ where: { id: access.userId } });
  if (!user) redirect("/restore");
  return user;
}
