import { headers } from "next/headers";
import { DeskShell } from "@/components/shells";
import { currentWeek } from "@/lib/count";
import { requireUser } from "@/server/session";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const path = (await headers()).get("x-pathname") || "";
  const week = await currentWeek(user.id);
  return (
    <DeskShell user={user} path={path} filed={week.filed}>
      {children}
    </DeskShell>
  );
}
