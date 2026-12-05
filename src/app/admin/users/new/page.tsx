import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New person" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const userRole = roles.find((role) => role.name === "USER");
  if (!userRole) return <p>The member role is missing.</p>;
  return (
    <div className="stack">
      <DeskHeader kicker="People" title="Add a person" />
      <UserForm roles={roles} canEditRole={isAdmin(actor)} userRoleId={userRole.id} />
    </div>
  );
}
