import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Admin CSV" };

export default async function AdminExportPage() {
  await requirePermission("export.pins");
  return (
    <div className="stack">
      <DeskHeader kicker="Export" title="Install CSV" />
      <div className="cluster">
        <a className="btn btn-coral" href="/api/pins/export?scope=all">
          Every pin
        </a>
        <a className="btn btn-line" href="/api/counts/export?scope=all">
          Every week count
        </a>
        <a className="btn btn-line" href="/api/lines/export">
          Lines
        </a>
      </div>
    </div>
  );
}
