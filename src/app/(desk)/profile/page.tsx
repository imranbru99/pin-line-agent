import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { ProfileForm } from "@/components/forms";
import { readQuery } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  return (
    <div className="stack">
      <DeskHeader kicker="Account" title="Profile" />
      <Flash query={query} />
      <ProfileForm initial={{ name: user.name, email: user.email, phone: user.phone, address: user.address }} />
    </div>
  );
}
