import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader, Stat } from "@/components/bits";
import { weekEnd, weekStartOf, todayStamp } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";
import { processJobs } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminHomePage() {
  const user = await requireDesk();
  const start = weekStartOf(todayStamp());
  const [brand, people, lines, pins, filed, pending] = await Promise.all([
    getSettings(),
    prisma.user.count(),
    prisma.line.count(),
    prisma.pin.count({ where: { pinnedOn: { gte: start, lt: weekEnd(start) } } }),
    prisma.weekPinCount.findMany({ where: { weekStart: start }, include: { user: true } }),
    prisma.job.count({ where: { status: "pending" } }),
  ]);
  return (
    <div className="stack">
      <DeskHeader kicker="Admin" title={brand.companyName} />
      <div className="grid-3">
        <Stat label="People" value={people} />
        <Stat label="Lines" value={lines} hint="House sentences" />
        <Stat label="Pins this week" value={pins} hint="Rows, one per day" />
        <Stat label="pinEnabled" value={brand.pinEnabled ? "On" : "Off"} />
        <Stat label="Pending jobs" value={pending} />
        <Stat label="Filed rows" value={filed.length} hint="Members with a file this week" />
      </div>
      <div className="table-wrap paper">
        <table className="data">
          <thead>
            <tr>
              <th>Member</th>
              <th>Filed days</th>
            </tr>
          </thead>
          <tbody>
            {filed.map((row) => (
              <tr key={row.id}>
                <td>{row.user.name}</td>
                <td>{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filed.length === 0 ? <p>No week file yet.</p> : null}
      </div>
      {can(user, "jobs.process") ? (
        <form action={processJobs}>
          <button className="btn btn-pin" type="submit">
            Run due jobs
          </button>
        </form>
      ) : null}
      <p>
        <Link href="/admin/jobs">Open the job queue</Link>
      </p>
    </div>
  );
}
