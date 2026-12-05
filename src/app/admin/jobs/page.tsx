import type { Metadata } from "next";
import Link from "next/link";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { isoDate, todayStamp } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatStamp, readQuery } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";
import { enqueueCount, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await readQuery(searchParams);
  const [jobs, people, brand] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    getSettings(),
  ]);
  return (
    <div className="stack">
      <DeskHeader kicker="Jobs" title="PIN_COUNT" />
      <Flash query={query} />
      <p>
        pinEnabled is {brand.pinEnabled ? "on" : "off"}. The button and <code>npm run jobs</code> use the same runner.
        When the flag is off, the job fails and files nothing.
      </p>
      {can(actor, "jobs.process") ? (
        <div className="grid-2">
          <form action={processJobs} className="paper">
            <h2>Run the queue</h2>
            <button className="btn btn-pin" type="submit">
              Run due jobs
            </button>
          </form>
          <form action={enqueueCount} className="paper">
            <h2>Queue a week</h2>
            <label className="field">
              <span>Member</span>
              <select name="userId" required>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Any day in the week</span>
              <input name="day" type="date" defaultValue={isoDate(todayStamp())} required />
            </label>
            <button className="btn btn-coral" type="submit">
              Queue PIN_COUNT
            </button>
          </form>
        </div>
      ) : null}
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>Result</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{formatStamp(job.createdAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.result || job.lastError}</td>
                <td>{job.createdBy?.name || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
