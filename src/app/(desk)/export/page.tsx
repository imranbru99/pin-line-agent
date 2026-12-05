import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.pins");
  return (
    <div className="stack">
      <DeskHeader kicker="Export" title="CSV" />
      <p>Dates and lines, plus the filed week counts. A replaced day appears once.</p>
      <div className="cluster">
        <a className="btn btn-coral" href="/api/pins/export">
          My pins
        </a>
        <a className="btn btn-line" href="/api/counts/export">
          My week counts
        </a>
        {all ? (
          <>
            <a className="btn btn-line" href="/api/pins/export?scope=all">
              Every pin
            </a>
            <a className="btn btn-line" href="/api/counts/export?scope=all">
              Every count
            </a>
            <a className="btn btn-line" href="/api/lines/export">
              Lines
            </a>
          </>
        ) : null}
      </div>
    </div>
  );
}
