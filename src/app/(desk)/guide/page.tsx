import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { getSettings } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Guide" };

export default async function GuidePage() {
  const user = await requireUser();
  const brand = await getSettings();
  return (
    <article className="stack prose">
      <DeskHeader kicker="Guide" title="How this desk files a week" />
      <p>
        You are signed in as {user.name} ({user.role}). {brand.studioName} has pinEnabled{" "}
        {brand.pinEnabled ? "on" : "off"}.
      </p>
      <h2>Pin</h2>
      <p>
        Choose a published line and a day. If that day already has your pin, the new line replaces it. The day still
        counts as one day. A note is optional and is not scored.
      </p>
      <h2>Count</h2>
      <p>
        Saving a pin queues PIN_COUNT for that Monday week. Run it with the admin button or with npm run jobs. The
        filed number is how many days in the week have a pin. It is at most 7. Last week is a different file.
      </p>
      <h2>Lines</h2>
      <p>
        Admins write lines. Staff may add lines. Members cannot. The sentence is stored as typed. The app does not
        generate a therapy script and does not claim a mental-health result.
      </p>
      <h2>Roles</h2>
      <p>
        Staff cannot edit roles or delete users. Those server actions check for an admin and refuse everyone else,
        including a staff account that somehow holds the permission key.
      </p>
    </article>
  );
}
